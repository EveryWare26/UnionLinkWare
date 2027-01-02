import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export default async function CommunityImpactPage(){
 const {supabase,user,membership}=await getOrganizationContext();
 if(!user) redirect("/login");
 if(!membership || !["owner","admin","manager","employer"].includes(membership.role)) redirect("/");
 const {data:impact,error}=await supabase.from("organization_community_impact").select("organization_id,organization_name,local_students_hired,local_employees_supported").eq("organization_id",membership.organization_id).maybeSingle();
 const {data:org}=await supabase.from("organizations").select("city,region").eq("id",membership.organization_id).maybeSingle();
 const students=impact?.local_students_hired??0, employees=impact?.local_employees_supported??0;
 const total=students+employees;
 const ready=Boolean(org?.city?.trim() && org?.region?.trim());
 return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-900"><div className="mx-auto max-w-4xl">
  <Link href="/organization-admin" className="text-sm text-blue-700">← Management Center</Link>
  <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Hire US · Community impact</p>
  <h1 className="mt-2 text-3xl font-semibold">Community Impact</h1>
  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Track local hiring and the people your organization supports. Counts are calculated from ULW hiring and active employee records, not manually entered estimates.</p>
  {error?<div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Community impact data is not currently available. An administrator should confirm the community impact migration and organization data access.</div>:<>
   <section className="mt-7 grid gap-4 sm:grid-cols-2">
    <article className="rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm font-medium text-slate-500">Local candidates hired</p><p className="mt-3 text-4xl font-semibold tabular-nums">{students}</p><p className="mt-2 text-xs text-slate-500">Unique applicants marked hired, matched to the company city and region.</p></article>
    <article className="rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm font-medium text-slate-500">Local employees supported</p><p className="mt-3 text-4xl font-semibold tabular-nums">{employees}</p><p className="mt-2 text-xs text-slate-500">Unique active employee memberships with a matching work-location entry.</p></article>
   </section>
   <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Community activity meter</h2><p className="mt-1 text-xs text-slate-500">Current verified local people represented in ULW records</p></div><p className="text-3xl font-semibold tabular-nums">{total}</p></div><div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-700" style={{width:total===0?"0%":`${Math.min(100,total/(total+10)*100)}%`}}/></div><p className="mt-3 text-xs leading-5 text-slate-500">This is a count-based activity indicator, not a comparative company ranking or a claim of community-wide impact. No score is assigned where records are unavailable.</p></section>
   {!ready&&<p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Add the organization’s city and region to its company profile to enable local matching.</p>}
  </>}
  <p className="mt-6 text-xs leading-5 text-slate-500">Privacy: individual candidate and employee records are not displayed here. Local matching currently uses the company city and region. It does not independently verify school enrollment, student status, retention duration, or wider community benefit; the candidate-hired metric is therefore not labeled as student hires.</p>
 </div></main>;
}
