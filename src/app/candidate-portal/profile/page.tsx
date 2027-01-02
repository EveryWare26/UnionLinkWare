import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { saveCandidateProfile, uploadCandidateProfileDocument, deleteCandidateProfileDocument } from "./actions";

export default async function CandidateProfilePage() {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login?next=%2Fcandidate-portal%2Fprofile");
  const [{ data: account }, { data: candidate }, { data: documents }] = await Promise.all([
    supabase.from("profiles").select("full_name,work_email").eq("id", user.id).maybeSingle(),
    supabase.from("candidate_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("candidate_profile_documents").select("id,document_type,title,storage_path,mime_type,file_size_bytes,created_at").eq("user_id",user.id).order("created_at",{ascending:false}),
  ]);
  const signedDocuments = await Promise.all((documents ?? []).map(async (doc) => {
    const { data } = await supabase.storage.from("candidate-profile-private").createSignedUrl(doc.storage_path,300);
    return { ...doc, url: data?.signedUrl ?? null };
  }));
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/candidate-portal" className="text-sm text-blue-700">← Candidate Portal</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">UnionLinkWare · Hire US</p>
    <h1 className="mt-2 text-3xl font-semibold">Build your candidate profile</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">Create your resume while you are still in school. Your profile and academic documents remain private until you choose what to share with a company for a specific opportunity.</p>
    <form action={saveCandidateProfile} className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Profile & career summary</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Full name<input value={account?.full_name ?? ""} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">ULW account email<input value={account?.work_email ?? user.email ?? ""} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-medium">Professional headline<input name="headline" defaultValue={candidate?.headline ?? ""} maxLength={160} placeholder="Aspiring IT professional | Student" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Professional summary<textarea name="professional_summary" defaultValue={candidate?.professional_summary ?? ""} rows={4} maxLength={5000} placeholder="Introduce your strengths, interests and career goals." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Skills, separated by commas<input name="skills" defaultValue={(candidate?.skills ?? []).join(", ")} maxLength={3000} placeholder="Teamwork, coding, customer service, electrical basics" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <h2 className="border-t border-slate-100 pt-5 text-lg font-semibold">Education & academic achievements</h2>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="is_current_student" value="yes" defaultChecked={candidate?.is_current_student ?? false} className="mt-1"/><span>I am currently enrolled in school or an education/training program.</span></label>
      <label className="block text-sm font-medium">School, grade level, courses and expected graduation<textarea name="education_text" defaultValue={candidate?.education_text ?? ""} rows={3} maxLength={12000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="School name, grade, relevant courses, expected graduation."/></label>
      <label className="block text-sm font-medium">Grades, GPA and academic achievements<textarea name="grades_text" defaultValue={candidate?.grades_text ?? ""} rows={3} maxLength={12000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Add grades or achievements you choose to include. Upload official records below if needed."/></label>
      <h2 className="border-t border-slate-100 pt-5 text-lg font-semibold">Resume builder</h2>
      <label className="block text-sm font-medium">Work, internships and experience<textarea name="resume_experience" defaultValue={candidate?.resume_experience ?? ""} rows={4} maxLength={16000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Role, organization, dates, responsibilities and accomplishments."/></label>
      <label className="block text-sm font-medium">Projects, activities and achievements<textarea name="resume_projects" defaultValue={candidate?.resume_projects ?? ""} rows={3} maxLength={12000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Volunteer work and community involvement<textarea name="resume_volunteer" defaultValue={candidate?.resume_volunteer ?? ""} rows={3} maxLength={12000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Certifications, certificates and training<textarea name="credentials_text" defaultValue={candidate?.credentials_text ?? ""} rows={3} maxLength={12000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Credential, issuing organization and date earned."/></label>
      <label className="block text-sm font-medium">Career interests and goals<textarea name="resume_goals" defaultValue={candidate?.resume_goals ?? ""} rows={3} maxLength={5000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <h2 className="border-t border-slate-100 pt-5 text-lg font-semibold">ULW Talent Community</h2>
      <p className="text-sm leading-6 text-slate-600">Joining is free. Turn on discovery only when you want participating employers to find your profile. You can turn it off at any time.</p>
      <label className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm"><input type="checkbox" name="talent_community_opt_in" value="yes" defaultChecked={candidate?.talent_community_opt_in ?? false} className="mt-1"/><span><strong>Opt in to the ULW Talent Community</strong><span className="mt-1 block text-blue-900/80">Allow authorized talent-acquisition teams at participating companies to discover the profile details I choose to share and contact me with interview invitations.</span></span></label>
      <fieldset className="space-y-3"><legend className="text-sm font-semibold">Areas of expertise (select all that apply)</legend><div className="grid gap-2 sm:grid-cols-2">{["Technology & IT","Engineering & skilled trades","Construction & maintenance","Healthcare & wellness","Business & administration","Customer service & hospitality","Sales & marketing","Finance & accounting","Transportation & logistics","Education & childcare","Creative & media","Sports & recreation","Manufacturing & operations","Other / exploring"].map((category)=><label key={category} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" name="expertise_categories" value={category} defaultChecked={(candidate?.expertise_categories ?? []).includes(category)}/>{category}</label>)}</div></fieldset>
      <fieldset className="space-y-3"><legend className="text-sm font-semibold">Opportunities I would consider</legend><div className="flex flex-wrap gap-3">{["Full-time","Part-time","Internship","Apprenticeship","Contract","Temporary","Entry-level","Mentorship / training"].map((kind)=><label key={kind} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" name="opportunity_preferences" value={kind} defaultChecked={(candidate?.opportunity_preferences ?? []).includes(kind)}/>{kind}</label>)}</div></fieldset>
      <h2 className="border-t border-slate-100 pt-5 text-lg font-semibold">Contact & links</h2>
      <label className="block text-sm font-medium">Phone<input name="phone" defaultValue={candidate?.phone ?? ""} maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">City<input name="city" defaultValue={candidate?.city ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">State / Region<input name="region" defaultValue={candidate?.region ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">Country<input name="country" defaultValue={candidate?.country ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-medium">Portfolio URL<input type="url" name="portfolio_url" defaultValue={candidate?.portfolio_url ?? ""} placeholder="https://" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">LinkedIn URL<input type="url" name="linkedin_url" defaultValue={candidate?.linkedin_url ?? ""} placeholder="https://" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <button className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Save my ULW candidate profile</button>
    </form>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Grades, transcripts & certificates</h2>
      <p className="mt-2 text-sm text-slate-600">Upload PDF, JPG or PNG documents up to 10 MB. Files are private to your account and are not automatically sent to employers.</p>
      <form action={uploadCandidateProfileDocument} encType="multipart/form-data" className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">Document title<input name="title" required maxLength={160} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="First Aid Certificate"/></label>
        <label className="text-sm font-medium">Document type<select name="document_type" className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"><option value="transcript">Transcript</option><option value="grade_report">Grade report</option><option value="certificate">Certificate</option><option value="certification">Professional certification</option><option value="resume">Resume</option><option value="other">Other</option></select></label>
        <label className="text-sm font-medium sm:col-span-2">Choose file<input type="file" name="document" required accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="mt-2 block w-full text-sm"/></label>
        <button className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white sm:col-span-2">Upload private document</button>
      </form>
      <div className="mt-5 space-y-2">{signedDocuments.map((doc)=><div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div><p className="text-sm font-semibold">{doc.title}</p><p className="text-xs text-slate-500">{doc.document_type.replaceAll("_"," ")} · {(doc.file_size_bytes/1024/1024).toFixed(1)} MB</p></div><div className="flex gap-3 text-sm font-semibold">{doc.url && <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-700">View</a>}<form action={deleteCandidateProfileDocument}><input type="hidden" name="document_id" value={doc.id}/><button className="text-rose-700">Delete</button></form></div></div>)}{!signedDocuments.length && <p className="text-sm text-slate-500">No documents uploaded yet.</p>}</div>
    </section>
    <p className="mt-5 text-xs text-slate-400">Your profile remains private. Review and approve the specific information and documents before submitting an application.</p>
  </div></main>;
}
