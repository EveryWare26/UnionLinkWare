import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { createCandidatePosting, hireCandidate, updateCandidateApplicationStatus } from "./actions";
import { createCandidatePortalInvitation, revokeCandidatePortalInvitation } from "../../candidate-invitations/actions";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";

const statuses = ["submitted", "under_review", "interview", "offer", "hired", "declined"];

export default async function CandidateAdminPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin", "manager", "employer"].includes(membership.role)) redirect("/");

  const [{ data: postings, error: postingsError }, { data: applications, error: applicationsError }, { data: onboardingPrograms, error: programsError }] = await Promise.all([
    supabase.from("candidate_postings")
      .select("id,title,description,department,location,employment_type,active,published_at,created_at")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("candidate_applications")
      .select("id,posting_id,applicant_user_id,position_title,written_introduction,resume_storage_path,video_storage_path,candidate_profile_snapshot,candidate_profile_shared_documents,status,created_at,reviewed_at")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("onboarding_programs").select("id,title").eq("organization_id", membership.organization_id).eq("active", true).order("created_at", { ascending: false }),
  ]);

  const admin = createSupabaseAdminClient();
  const { data: invitations, error: invitationsError } = await admin
    .from("candidate_portal_invitations")
    .select("id,invited_email,created_at,expires_at,accepted_at,revoked_at")
    .eq("organization_id", membership.organization_id)
    .order("created_at", { ascending: false })
    .limit(100);

  const applicantIds = [...new Set((applications ?? []).map((application) => application.applicant_user_id))];
  const { data: profiles } = applicantIds.length
    ? await supabase.from("profiles").select("id,full_name").in("id", applicantIds)
    : { data: [] };
  const profileNames = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name || "ULW applicant"]));
  const postingNames = new Map((postings ?? []).map((posting) => [posting.id, posting.title]));
  // Signed links are generated only after the authenticated user's RLS-protected
  // application query succeeds. Links expire after five minutes; raw storage paths
  // are never rendered into the page.
  const applicationFiles = await Promise.all((applications ?? []).map(async (application) => {
    const [resumeResult, videoResult] = await Promise.all([
      application.resume_storage_path
        ? supabase.storage.from("candidate-submissions").createSignedUrl(application.resume_storage_path, 300)
        : Promise.resolve({ data: null }),
      application.video_storage_path
        ? supabase.storage.from("candidate-submissions").createSignedUrl(application.video_storage_path, 300)
        : Promise.resolve({ data: null }),
    ]);
    const selectedDocuments = Array.isArray(application.candidate_profile_shared_documents) ? application.candidate_profile_shared_documents : [];
    const documentLinks = await Promise.all(selectedDocuments.map(async (doc: any) => {
      if (!doc?.storage_path || typeof doc.title !== "string") return null;
      const { data } = await supabase.storage.from("candidate-submissions").createSignedUrl(doc.storage_path, 300);
      return data?.signedUrl ? { title: doc.title, url: data.signedUrl } : null;
    }));
    return {
      id: application.id,
      resumeUrl: resumeResult.data?.signedUrl ?? null,
      videoUrl: videoResult.data?.signedUrl ?? null,
      documentLinks: documentLinks.filter(Boolean),
    };
  }));
  const applicationFileLinks = new Map(applicationFiles.map((file) => [file.id, file]));

  return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-900"><div className="mx-auto max-w-5xl">
    <Link href="/organization-admin" className="text-sm text-blue-700">← Management Center</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">Talent acquisition</p>
    <h1 className="mt-2 text-3xl font-semibold">Candidate Center</h1>
    <p className="mt-3 text-slate-600">Publish opportunities and manage your organization’s applicant pipeline.</p>

    {(postingsError || applicationsError) && <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Candidate records could not be loaded. Confirm that the candidate portal migrations and your organization access are available, then refresh this page.</p>}

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Invite a candidate to your company portal</h2>
      <p className="mt-1 text-sm text-slate-500">Any active employee, manager, or administrator can invite a candidate by email. The candidate must create a personal ULW account or sign in with the invited email before access is granted.</p>
      <form action={createCandidatePortalInvitation} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm font-medium">Candidate email address
          <input type="email" name="email" required maxLength={320} placeholder="candidate@example.com" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/>
        </label>
        <div className="sm:self-end"><button className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">Send candidate invitation</button></div>
      </form>
      <p className="mt-3 text-xs text-slate-400">Invitation links expire after seven days. Candidate access does not create an employee account or grant company employee permissions.</p>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Candidate invitation history</h2>
        <span className="text-xs text-slate-500">Latest 100 invitations</span>
      </div>
      {invitationsError ? <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Invitation history could not be loaded. Refresh or contact an administrator.</p> : <div className="mt-4 space-y-3">
        {(invitations ?? []).map((invitation) => {
          const expired = !invitation.accepted_at && !invitation.revoked_at && new Date(invitation.expires_at).getTime() <= Date.now();
          const status = invitation.revoked_at ? "Revoked" : invitation.accepted_at ? "Accepted" : expired ? "Expired" : "Pending";
          return <article key={invitation.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="break-all text-sm font-semibold">{invitation.invited_email}</p>
              <p className="mt-1 text-xs text-slate-500">Invited {new Date(invitation.created_at).toLocaleDateString()} · Expires {new Date(invitation.expires_at).toLocaleDateString()}</p>
              <p className="mt-1 text-xs font-medium text-slate-600">Status: {status}</p>
            </div>
            {!invitation.revoked_at && !expired && <form action={revokeCandidatePortalInvitation}>
              <input type="hidden" name="invitation_id" value={invitation.id}/>
              <button className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Revoke access</button>
            </form>}
          </article>;
        })}
        {!invitations?.length && <p className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">No invitations have been sent by this organization.</p>}
      </div>}
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Publish a job opportunity</h2>
      <form action={createCandidatePosting} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Position title<input name="title" required maxLength={160} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Network Engineer"/></label>
        <label className="text-sm font-medium">Department<input name="department" maxLength={120} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Network Operations"/></label>
        <label className="text-sm font-medium">Location<input name="location" maxLength={160} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Denver, CO / Remote"/></label>
        <label className="text-sm font-medium">Employment type<select name="employment_type" className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"><option value="">Choose type</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Apprenticeship</option></select></label>
        <label className="text-sm font-medium sm:col-span-2">Description<textarea name="description" rows={4} maxLength={8000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Describe the role, responsibilities, and qualifications."/></label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="publish" defaultChecked/> Publish this opportunity immediately</label>
        <div className="sm:col-span-2"><button disabled={Boolean(postingsError)} className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Create opportunity</button></div>
      </form>
    </section>

    <div className="mt-8 flex items-center justify-between"><h2 className="text-lg font-semibold">Openings</h2><span className="text-sm text-slate-500">{applications?.length ?? 0} applications</span></div>
    <div className="mt-4 space-y-3">{(postings ?? []).map((posting) => <article key={posting.id} className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{posting.title}</h3><span className="text-xs text-slate-500">{posting.published_at ? "Published" : "Draft"} · {posting.active ? "Active" : "Inactive"}</span></div>
      <p className="mt-2 text-sm text-slate-600">{posting.description ?? "No description."}</p>
      <p className="mt-3 text-xs text-slate-500">{[posting.department,posting.location,posting.employment_type].filter(Boolean).join(" · ")}</p>
      {posting.published_at && <p className="mt-3 text-sm"><Link href="/careers" className="font-medium text-blue-700">View public careers board →</Link></p>}
    </article>)}{!postings?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No candidate opportunities have been created.</div>}</div>

    <section className="mt-9">
      <h2 className="text-lg font-semibold">Applicant pipeline</h2>
      <p className="mt-1 text-sm text-slate-500">Update candidate status as the hiring process progresses.</p>
      <div className="mt-4 space-y-3">
        {(applications ?? []).map((application) => <article key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{profileNames.get(application.applicant_user_id) ?? "ULW applicant"}</h3><p className="mt-1 text-sm text-slate-600">{postingNames.get(application.posting_id) ?? application.position_title}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{application.status.replaceAll("_", " ")}</span></div>
          {application.written_introduction && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{application.written_introduction}</p>}
          {application.candidate_profile_snapshot && <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4"><summary className="cursor-pointer text-sm font-semibold">Candidate profile shared with this application</summary><div className="mt-3 space-y-3 text-sm"><p className="font-semibold">{application.candidate_profile_snapshot.headline ?? "Candidate profile"}</p>{application.candidate_profile_snapshot.professional_summary && <p className="whitespace-pre-wrap text-slate-700">{application.candidate_profile_snapshot.professional_summary}</p>}{application.candidate_profile_snapshot.education_text && <div><p className="font-semibold">Education</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.education_text}</p></div>}{application.candidate_profile_snapshot.grades_text && <div><p className="font-semibold">Grades & achievements</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.grades_text}</p></div>}{application.candidate_profile_snapshot.credentials_text && <div><p className="font-semibold">Credentials</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.credentials_text}</p></div>}{application.candidate_profile_snapshot.resume_experience && <div><p className="font-semibold">Experience</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.resume_experience}</p></div>}{application.candidate_profile_snapshot.resume_projects && <div><p className="font-semibold">Projects</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.resume_projects}</p></div>}{application.candidate_profile_snapshot.resume_volunteer && <div><p className="font-semibold">Volunteer work</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.resume_volunteer}</p></div>}{application.candidate_profile_snapshot.resume_goals && <div><p className="font-semibold">Career goals</p><p className="whitespace-pre-wrap text-slate-600">{application.candidate_profile_snapshot.resume_goals}</p></div>}{Array.isArray(application.candidate_profile_snapshot.skills) && application.candidate_profile_snapshot.skills.length>0 && <p><span className="font-semibold">Skills: </span>{application.candidate_profile_snapshot.skills.join(", ")}</p>}</div></details>}
          {(applicationFileLinks.get(application.id)?.documentLinks?.length ?? 0)>0 && <div className="mt-3 text-sm"><p className="font-semibold">Student-selected documents</p>{applicationFileLinks.get(application.id)?.documentLinks.map((doc:any,index:number)=><p key={index} className="mt-1 text-blue-700"><a href={doc.url} target="_blank" rel="noopener noreferrer">{doc.title} ↗</a></p>)}</div>}
          <p className="mt-3 text-xs text-slate-400">Received {new Date(application.created_at).toLocaleDateString()}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
            {applicationFileLinks.get(application.id)?.resumeUrl && <a href={applicationFileLinks.get(application.id)?.resumeUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="text-blue-700">View resume ↗</a>}
            {applicationFileLinks.get(application.id)?.videoUrl && <a href={applicationFileLinks.get(application.id)?.videoUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="text-blue-700">View video cover letter ↗</a>}
            {!applicationFileLinks.get(application.id)?.resumeUrl && !applicationFileLinks.get(application.id)?.videoUrl && <span className="text-slate-400">Application files are not currently available.</span>}
          </div>
          {application.status !== "hired" && <form action={updateCandidateApplicationStatus} className="mt-4 flex flex-wrap items-end gap-3"><input type="hidden" name="application_id" value={application.id}/><label className="text-xs font-medium text-slate-600">Application status<select name="status" defaultValue={application.status} className="mt-1 block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label><button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Save status</button></form>}
          {application.status !== "hired" && <form action={hireCandidate} className="mt-3 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-3"><input type="hidden" name="application_id" value={application.id}/><label className="text-xs font-medium text-slate-600">Required onboarding program<select name="program_id" required className="mt-1 block min-w-56 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"><option value="">Choose program</option>{(onboardingPrograms ?? []).map((program) => <option key={program.id} value={program.id}>{program.title}</option>)}</select></label><button disabled={Boolean(programsError) || !onboardingPrograms?.length} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Hire & assign onboarding</button></form>}
          {application.status === "hired" && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Hired · Employee onboarding assigned</p>}
          {application.reviewed_at && <p className="mt-2 text-xs text-slate-400">Last reviewed {new Date(application.reviewed_at).toLocaleDateString()}</p>}
        </article>)}
        {!applications?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No applications have been received yet.</div>}
      </div>
    </section>
    <p className="mt-7 text-xs text-slate-400">Resume and video links are short-lived and are available only to authorized hiring-team members for applications belonging to this organization.</p>
  </div></main>;
}
