import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { createCandidatePosting } from "./actions";

export default async function CandidateAdminPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin", "manager", "employer"].includes(membership.role)) redirect("/");
  const { data: postings } = await supabase.from("candidate_postings")
    .select("id,title,description,department,location,employment_type,active,published_at,created_at")
    .eq("organization_id", membership.organization_id).order("created_at", { ascending: false });
  const { data: applications } = await supabase.from("candidate_applications")
    .select("id,posting_id,status,created_at").eq("organization_id", membership.organization_id);
  return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-900"><div className="mx-auto max-w-5xl">
    <Link href="/organization-admin" className="text-sm text-blue-700">← Management Center</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">Talent acquisition</p>
    <h1 className="mt-2 text-3xl font-semibold">Candidate Center</h1>
    <p className="mt-3 text-slate-600">Create opportunities and manage your candidate pipeline. Resume and video review will be available only to authorized hiring personnel.</p>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Publish a job opportunity</h2>
      <form action={createCandidatePosting} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Position title<input name="title" required className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Network Engineer"/></label>
        <label className="text-sm font-medium">Department<input name="department" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Network Operations"/></label>
        <label className="text-sm font-medium">Location<input name="location" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Denver, CO / Remote"/></label>
        <label className="text-sm font-medium">Employment type<select name="employment_type" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"><option value="">Choose type</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Apprenticeship</option></select></label>
        <label className="text-sm font-medium sm:col-span-2">Description<textarea name="description" rows={4} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Describe the role, responsibilities, and qualifications."/></label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="publish" defaultChecked/> Publish this opportunity immediately</label>
        <div className="sm:col-span-2"><button className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">Create opportunity</button></div>
      </form>
    </section>
    <div className="mt-8 flex items-center justify-between"><h2 className="text-lg font-semibold">Openings</h2><span className="text-sm text-slate-500">{applications?.length ?? 0} applications</span></div>
    <div className="mt-4 space-y-3">{(postings ?? []).map((p: any) => <article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{p.title}</h3><span className="text-xs text-slate-500">{p.published_at ? "Published" : "Draft"} · {p.active ? "Active" : "Inactive"}</span></div><p className="mt-2 text-sm text-slate-600">{p.description ?? "No description."}</p><p className="mt-3 text-xs text-slate-500">{[p.department,p.location,p.employment_type].filter(Boolean).join(" · ")}</p></article>)}{!postings?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No candidate opportunities have been created.</div>}</div>
    <p className="mt-7 text-xs text-slate-400">Private resume/video uploads and applicant status workflows are being built next. Do not collect candidate documents through public links or unprotected storage.</p>
  </div></main>;
}
