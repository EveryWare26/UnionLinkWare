import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { submitCandidateApplication } from "./actions";

type Props = { params: Promise<{ postingId: string }> };
export default async function CareerPostingPage({ params }: Props) {
 const {postingId}=await params; const {supabase,user}=await getOrganizationContext();
 const {data:posting}=await supabase.from("candidate_postings").select("id,organization_id,title,description,department,location,employment_type,published_at").eq("id",postingId).eq("active",true).not("published_at","is",null).maybeSingle();
 if(!posting) notFound();
 const {data:organization}=await supabase.from("organizations").select("name").eq("id",posting.organization_id).maybeSingle();
 let invited=false,alreadyApplied=false,candidateName="",profileReady=false,profileDocuments:any[]=[];
 if(user){
  const [{data:invitation},{data:existing},{data:profile},{data:account}]=await Promise.all([
   supabase.from("candidate_portal_invitations").select("id").eq("organization_id",posting.organization_id).eq("accepted_by",user.id).not("accepted_at","is",null).is("revoked_at",null).limit(1).maybeSingle(),
   supabase.from("candidate_applications").select("id").eq("posting_id",posting.id).eq("applicant_user_id",user.id).maybeSingle(),
   supabase.from("candidate_profiles").select("headline,professional_summary,skills,education_text,grades_text,credentials_text,resume_experience,resume_projects,resume_volunteer,resume_goals").eq("user_id",user.id).maybeSingle(),
   supabase.from("profiles").select("full_name").eq("id",user.id).maybeSingle()
  ]);
  invited=Boolean(invitation); alreadyApplied=Boolean(existing); candidateName=account?.full_name??"";
  profileReady=Boolean(profile && [profile.headline,profile.professional_summary,profile.education_text,profile.resume_experience,profile.resume_projects,profile.resume_volunteer,profile.resume_goals].some(Boolean));
  const {data:docs}=await supabase.from("candidate_profile_documents").select("id,title,document_type,file_size_bytes").eq("user_id",user.id).order("created_at",{ascending:false});
  profileDocuments=docs??[];
 }
 return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl">
  <Link href={user?"/candidate-portal":"/careers"} className="text-sm text-blue-700">← Back</Link>
  <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">{organization?.name??"UnionLinkWare employer"}</p><h1 className="mt-3 text-3xl font-semibold">{posting.title}</h1><p className="mt-3 text-sm text-slate-500">{[posting.department,posting.location,posting.employment_type].filter(Boolean).join(" · ")}</p><div className="mt-7 whitespace-pre-wrap text-sm leading-7 text-slate-700">{posting.description||"Contact the hiring organization for more information about this position."}</div></article>
  <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-semibold">Apply through UnionLinkWare</h2><p className="mt-2 text-sm leading-6 text-slate-600">You choose whether to share your reusable candidate profile with this company's authorized hiring team.</p>
   {!user?<div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">Sign in or create your free ULW account. <Link className="font-semibold text-blue-700" href={`/login?next=${encodeURIComponent(`/careers/${posting.id}`)}`}>Sign in</Link></div>
   :!invited?<div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">A participating employee at this company must invite you before you can apply. Ask the company contact to send an invitation to {user.email}.</div>
   :alreadyApplied?<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Your application has already been submitted for this opportunity.</p>
   :<form action={submitCandidateApplication} encType="multipart/form-data" className="mt-5 space-y-4">
    <input type="hidden" name="posting_id" value={posting.id}/>
    <label className="block text-sm font-medium">Applicant name<input value={candidateName} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal"/></label>
    <label className="block text-sm font-medium">Short introduction (optional)<textarea name="written_introduction" rows={3} maxLength={3000} placeholder="Tell the hiring team why this opportunity interests you." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
    <div className="rounded-xl border border-slate-200 p-4"><p className="text-sm font-semibold">Your ULW candidate profile</p><p className="mt-1 text-xs text-slate-600">{profileReady?"Your saved profile is ready to attach to this application.":"Build your profile to include education, grades, credentials and resume details."}</p><Link href="/candidate-portal/profile" className="mt-2 inline-block text-sm font-semibold text-blue-700">Review or edit profile →</Link>
     <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" name="share_candidate_profile" value="yes" required className="mt-1"/><span>I reviewed my candidate profile and consent to share the profile information shown in my ULW profile with this company's authorized hiring team for this application.</span></label>
     {profileDocuments.length>0&&<div className="mt-4"><p className="text-sm font-semibold">Choose private documents to share with this application (optional)</p><p className="mt-1 text-xs text-slate-500">Only the documents you select will be copied to this application and made available to this company.</p><div className="mt-2 space-y-2">{profileDocuments.map((doc:any)=><label key={doc.id} className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm"><input type="checkbox" name="share_document_ids" value={doc.id} className="mt-1"/><span>{doc.title}<span className="block text-xs text-slate-500">{doc.document_type.replaceAll("_"," ")} · {(doc.file_size_bytes/1024/1024).toFixed(1)} MB</span></span></label>)}</div></div>}
    </div>
    <label className="block text-sm font-medium">Resume file (PDF, DOC, DOCX · maximum 10 MB)<input type="file" name="resume" required accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="mt-2 block w-full text-sm"/></label>
    <label className="block text-sm font-medium">Video introduction (optional)<input type="file" name="video" accept="video/mp4,video/webm,.mp4,.webm" className="mt-2 block w-full text-sm"/><span className="mt-1 block text-xs font-normal text-slate-500">MP4 or WebM · Maximum 90 MB</span></label>
    <button className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Review and submit application</button>
   </form>}
  </section>
 </div></main>;
}
