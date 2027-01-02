"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

const profileFields = ["headline","professional_summary","phone","city","region","country","education_text","grades_text","credentials_text","resume_experience","resume_projects","resume_volunteer","resume_goals"] as const;
const allowedTypes = new Set(["transcript","grade_report","certificate","certification","resume","other"]);
const allowedMime = new Set(["application/pdf","image/jpeg","image/png","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);

export async function saveCandidateProfile(formData: FormData) {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login?next=%2Fcandidate-portal%2Fprofile");
  const values: Record<string,string|null> = {};
  for (const field of profileFields) {
    const value = String(formData.get(field) ?? "").trim();
    const max = field === "headline" ? 160 : field === "phone" ? 40 : field === "professional_summary" || field === "resume_goals" ? 5000 : field === "education_text" || field === "grades_text" || field === "credentials_text" || field === "resume_projects" || field === "resume_volunteer" ? 12000 : 16000;
    if (value.length > max) throw new Error("One or more profile fields are too long.");
    values[field] = value || null;
  }
  const skills = String(formData.get("skills") ?? "").split(",").map(s=>s.trim()).filter(Boolean).slice(0,50);
  const allowedExpertise = new Set(["Technology & IT","Engineering & skilled trades","Construction & maintenance","Healthcare & wellness","Business & administration","Customer service & hospitality","Sales & marketing","Finance & accounting","Transportation & logistics","Education & childcare","Creative & media","Sports & recreation","Manufacturing & operations","Other / exploring"]);
  const allowedOpportunities = new Set(["Full-time","Part-time","Internship","Apprenticeship","Contract","Temporary","Entry-level","Mentorship / training"]);
  const expertise = formData.getAll("expertise_categories").map(String);
  const opportunities = formData.getAll("opportunity_preferences").map(String);
  if (expertise.length > 14 || expertise.some(value => !allowedExpertise.has(value)) || opportunities.length > 8 || opportunities.some(value => !allowedOpportunities.has(value))) throw new Error("Choose valid talent categories and opportunity preferences.");
  const talentOptIn = formData.get("talent_community_opt_in") === "yes";
  const portfolio = String(formData.get("portfolio_url") ?? "").trim();
  const linkedin = String(formData.get("linkedin_url") ?? "").trim();
  for (const value of [portfolio,linkedin]) if(value && (!/^https:\/\//i.test(value) || value.length>500)) throw new Error("Portfolio and LinkedIn links must be valid HTTPS URLs.");
  const { error } = await supabase.from("candidate_profiles").upsert({user_id:user.id,...values,skills,portfolio_url:portfolio||null,linkedin_url:linkedin||null,talent_community_opt_in:talentOptIn,expertise_categories:expertise,opportunity_preferences:opportunities,talent_community_opted_in_at:talentOptIn?new Date().toISOString():null,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(error) throw new Error("Unable to save your candidate profile. Confirm the Hire US profile migration is deployed.");
  revalidatePath("/candidate-portal"); revalidatePath("/candidate-portal/profile"); revalidatePath("/hire-us/talent");
  redirect("/candidate-portal/profile");
}

export async function uploadCandidateProfileDocument(formData: FormData) {
  const { supabase,user } = await getOrganizationContext();
  if(!user) redirect("/login");
  const title=String(formData.get("title")??"").trim();
  const documentType=String(formData.get("document_type")??"");
  const file=formData.get("document");
  if(!title || title.length>160 || !allowedTypes.has(documentType) || !(file instanceof File) || file.size===0 || file.size>10*1024*1024 || !allowedMime.has(file.type)) throw new Error("Choose a valid document type and a PDF, JPG, PNG, DOC or DOCX file up to 10 MB.");
  const ext=file.name.split(".").pop()?.toLowerCase()??"";
  if(!/^[a-z0-9]{1,8}$/.test(ext)) throw new Error("Invalid file extension.");
  const path=`${user.id}/${randomUUID()}/${randomUUID()}.${ext}`;
  const uploaded=await supabase.storage.from("candidate-profile-private").upload(path,file,{contentType:file.type,upsert:false});
  if(uploaded.error) throw new Error("Private document upload failed.");
  const {error}=await supabase.from("candidate_profile_documents").insert({user_id:user.id,document_type:documentType,title,storage_path:path,mime_type:file.type,file_size_bytes:file.size});
  if(error){await supabase.storage.from("candidate-profile-private").remove([path]);throw new Error("Document metadata could not be saved.");}
  revalidatePath("/candidate-portal/profile");
}

export async function deleteCandidateProfileDocument(formData: FormData) {
  const {supabase,user}=await getOrganizationContext();
  if(!user) redirect("/login");
  const id=String(formData.get("document_id")??"");
  const {data:doc,error}=await supabase.from("candidate_profile_documents").select("id,storage_path").eq("id",id).eq("user_id",user.id).maybeSingle();
  if(error||!doc) throw new Error("Document not found.");
  const removed=await supabase.storage.from("candidate-profile-private").remove([doc.storage_path]);
  if(removed.error) throw new Error("Unable to remove private document.");
  const {error:deleteError}=await supabase.from("candidate_profile_documents").delete().eq("id",id).eq("user_id",user.id);
  if(deleteError) throw new Error("Unable to remove document record.");
  revalidatePath("/candidate-portal/profile");
}
