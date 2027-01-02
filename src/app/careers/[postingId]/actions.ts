"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 90 * 1024 * 1024;
const resumeTypes = new Set(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);
const videoTypes = new Set(["video/mp4", "video/webm"]);

function extensionFor(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-z0-9]{1,8}$/.test(ext)) throw new Error("The uploaded file name is not valid.");
  return ext;
}

export async function submitCandidateApplication(formData: FormData) {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login");

  const postingId = String(formData.get("posting_id") ?? "");
  const intro = String(formData.get("written_introduction") ?? "").trim();
  const resume = formData.get("resume");
  const video = formData.get("video");
  const shareProfile = formData.get("share_candidate_profile") === "yes";
  if (!shareProfile) throw new Error("Review and consent to share your candidate profile before submitting.");
  if (!postingId) throw new Error("The job posting could not be identified.");
  if (intro.length > 3000) throw new Error("Your introduction must be 3,000 characters or fewer.");
  if (!(resume instanceof File) || resume.size === 0 || resume.size > MAX_RESUME_BYTES || !resumeTypes.has(resume.type)) {
    throw new Error("Upload a PDF, DOC, or DOCX resume no larger than 10 MB.");
  }
  if (video instanceof File && video.size > 0 && (video.size > MAX_VIDEO_BYTES || !videoTypes.has(video.type))) {
    throw new Error("Upload an MP4 or WebM video no larger than 90 MB.");
  }

  const { data: posting, error: postingError } = await supabase.from("candidate_postings")
    .select("id,organization_id,title").eq("id", postingId).eq("active", true).not("published_at", "is", null).maybeSingle();
  if (postingError || !posting) throw new Error("This opportunity is no longer accepting applications.");

  const { data: invite, error: inviteError } = await supabase.from("candidate_portal_invitations")
    .select("id").eq("organization_id", posting.organization_id).eq("accepted_by", user.id)
    .not("accepted_at", "is", null).is("revoked_at", null).limit(1).maybeSingle();
  if (inviteError || !invite) throw new Error("Accept an invitation from this company before applying.");

  const { data: candidateProfile, error: profileError } = await supabase.from("candidate_profiles").select("headline,professional_summary,skills,education_text,grades_text,credentials_text,resume_experience,resume_projects,resume_volunteer,resume_goals,city,region,country,portfolio_url,linkedin_url").eq("user_id",user.id).maybeSingle();
  if (profileError) throw new Error("Unable to load your candidate profile.");
  const candidateProfileSnapshot = candidateProfile ?? {};
  const selectedDocumentIds = [...new Set(formData.getAll("share_document_ids").map((value) => String(value)).filter(Boolean))];
  if (selectedDocumentIds.length > 10) throw new Error("Choose no more than 10 supporting documents.");
  let sharedDocuments: Array<{ title: string; document_type: string; storage_path: string; mime_type: string }> = [];
  if (selectedDocumentIds.length) {
    const { data: docs, error: docsError } = await supabase.from("candidate_profile_documents").select("id,title,document_type,storage_path,mime_type").eq("user_id",user.id).in("id",selectedDocumentIds);
    if (docsError || !docs || docs.length !== selectedDocumentIds.length) throw new Error("One or more selected documents could not be verified as yours.");
    for (const doc of docs) {
      const { data: blob, error: downloadError } = await supabase.storage.from("candidate-profile-private").download(doc.storage_path);
      if (downloadError || !blob) throw new Error("A selected document could not be read securely.");
      const path = user.id + "/" + applicationId + "/supporting-" + randomUUID();
      const { error: uploadError } = await supabase.storage.from("candidate-submissions").upload(path, blob, { contentType: doc.mime_type, upsert: false });
      if (uploadError) {
        await supabase.storage.from("candidate-submissions").remove(sharedDocuments.map((item) => item.storage_path));
        throw new Error("A selected document could not be attached to the application.");
      }
      sharedDocuments.push({ title: doc.title, document_type: doc.document_type, storage_path: path, mime_type: doc.mime_type });
    }
  }

  const applicationId = randomUUID();
  const resumePath = `${user.id}/${applicationId}/resume.${extensionFor(resume)}`;
  const resumeUpload = await supabase.storage.from("candidate-submissions").upload(resumePath, resume, {
    contentType: resume.type, upsert: false,
  });
  if (resumeUpload.error) throw new Error("Your resume could not be uploaded securely.");

  let videoPath: string | null = null;
  if (video instanceof File && video.size > 0) {
    videoPath = `${user.id}/${applicationId}/introduction.${extensionFor(video)}`;
    const videoUpload = await supabase.storage.from("candidate-submissions").upload(videoPath, video, {
      contentType: video.type, upsert: false,
    });
    if (videoUpload.error) {
      await supabase.storage.from("candidate-submissions").remove([resumePath]);
      throw new Error("Your video could not be uploaded securely.");
    }
  }

  const { error: applicationError } = await supabase.from("candidate_applications").insert({
    organization_id: posting.organization_id,
    posting_id: posting.id,
    applicant_user_id: user.id,
    position_title: posting.title,
    written_introduction: intro || null,
    resume_storage_path: resumePath,
    video_storage_path: videoPath,
    candidate_profile_snapshot: candidateProfileSnapshot,
    candidate_profile_shared_documents: sharedDocuments,
  });

  if (applicationError) {
    await supabase.storage.from("candidate-submissions").remove([resumePath, ...(videoPath ? [videoPath] : []), ...sharedDocuments.map((item) => item.storage_path)]);
    throw new Error("Your application could not be submitted. Confirm the candidate application database migration is deployed.");
  }

  revalidatePath("/candidate-portal");
  revalidatePath("/organization-admin/candidates");
  redirect("/candidate-portal");
}
