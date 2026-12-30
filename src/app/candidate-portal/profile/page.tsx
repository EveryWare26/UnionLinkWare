import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../../lib/supabase/organization-context";
import { saveCandidateProfile } from "./actions";

export default async function CandidateProfilePage() {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login?next=%2Fcandidate-portal%2Fprofile");

  const [{ data: account }, { data: candidate }] = await Promise.all([
    supabase.from("profiles").select("full_name,work_email").eq("id", user.id).maybeSingle(),
    supabase.from("candidate_profiles").select("headline,professional_summary,phone,city,region,country,skills,portfolio_url,linkedin_url").eq("user_id", user.id).maybeSingle(),
  ]);

  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl">
    <Link href="/candidate-portal" className="text-sm text-blue-700">← Candidate Portal</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">UnionLinkWare · Your personal profile</p>
    <h1 className="mt-2 text-3xl font-semibold">Candidate Profile</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">Maintain one profile for your ULW account. It is private to you. A company receives only the details and files you submit with an application.</p>
    <form action={saveCandidateProfile} className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Full name<input value={account?.full_name ?? ""} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">ULW account email<input value={account?.work_email ?? user.email ?? ""} readOnly className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-medium">Professional headline<input name="headline" defaultValue={candidate?.headline ?? ""} maxLength={160} placeholder="Network Engineer | Fiber & DOCSIS" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Professional summary<textarea name="professional_summary" defaultValue={candidate?.professional_summary ?? ""} rows={5} maxLength={5000} placeholder="Introduce your experience, strengths, and career goals." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Skills, separated by commas<input name="skills" defaultValue={(candidate?.skills ?? []).join(", ")} maxLength={3000} placeholder="Fiber optics, DOCSIS, project coordination" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Phone<input name="phone" defaultValue={candidate?.phone ?? ""} maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">City<input name="city" defaultValue={candidate?.city ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">State / Region<input name="region" defaultValue={candidate?.region ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
        <label className="text-sm font-medium">Country<input name="country" defaultValue={candidate?.country ?? ""} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-medium">Portfolio URL<input type="url" name="portfolio_url" defaultValue={candidate?.portfolio_url ?? ""} placeholder="https://" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">LinkedIn URL<input type="url" name="linkedin_url" defaultValue={candidate?.linkedin_url ?? ""} placeholder="https://" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <button className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Save my ULW profile</button>
    </form>
    <p className="mt-5 text-xs text-slate-400">Your candidate profile is not automatically shared with companies. You choose what to submit with each application.</p>
  </div></main>;
}
