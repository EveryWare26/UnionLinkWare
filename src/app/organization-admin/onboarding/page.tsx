import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export default async function OnboardingAdminPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const [{ data: programs, error: programsError }, { data: assignments, error: assignmentsError }] = await Promise.all([
    supabase.from("onboarding_programs").select("id, title, description, active, created_at").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("onboarding_assignments").select("id, user_id, completed_at").eq("organization_id", membership.organization_id),
  ]);
  const setupRequired = Boolean(programsError || assignmentsError);
  const completed = (assignments ?? []).filter((a: any) => a.completed_at).length;
  return <main className="min-h-screen bg-slate-950 px-5 py-9 text-white"><div className="mx-auto max-w-5xl">
    <Link href="/organization-admin" className="text-sm text-sky-400">← Management Center</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-sky-400">People operations</p><h1 className="mt-2 text-3xl font-semibold">Employee Onboarding</h1>
    <p className="mt-3 max-w-2xl text-slate-400">Company training programs, required checklists, and completion tracking. New employees remain in the restricted onboarding experience until required items are complete.</p>
    <div className="mt-7 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Programs</p><p className="mt-2 text-2xl font-semibold">{programs?.length ?? 0}</p></div><div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Assignments</p><p className="mt-2 text-2xl font-semibold">{assignments?.length ?? 0}</p></div><div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Completed</p><p className="mt-2 text-2xl font-semibold">{completed}</p></div></div>
    {setupRequired && <div role="alert" className="mt-7 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">Onboarding database setup is not complete in this environment. The onboarding program and assignment tables must be created with their organization-scoped access policies before this area can be used. No onboarding records have been changed.</div>}
    <h2 className="mt-9 text-lg font-semibold">Training programs</h2><div className="mt-4 space-y-3">{(programs ?? []).map((p: any) => <article key={p.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><div className="flex justify-between gap-3"><h3 className="font-semibold">{p.title}</h3><span className="text-xs text-slate-400">{p.active ? "Active" : "Inactive"}</span></div><p className="mt-2 text-sm text-slate-400">{p.description ?? "No description provided."}</p></article>)}{!programs?.length && <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No onboarding programs have been created yet.</div>}</div>
    <p className="mt-7 text-xs text-slate-500">Program creation, file uploads, checklist editing, and assignment controls are not enabled in this screen yet.</p>
  </div></main>;
}
