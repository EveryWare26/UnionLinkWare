import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { assignOnboardingProgram, createOnboardingItem, createOnboardingProgram } from "./actions";

type Program = { id: string; title: string; description: string | null; active: boolean; created_at: string };
type Assignment = { id: string; program_id: string; user_id: string; completed_at: string | null; due_at: string | null };
type Item = { id: string; program_id: string; title: string; item_type: string; required: boolean; position: number };
type Member = { user_id: string; role: string; active: boolean };

export default async function OnboardingAdminPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const [
    { data: programs, error: programsError },
    { data: assignments, error: assignmentsError },
    { data: items, error: itemsError },
    { data: members, error: membersError },
  ] = await Promise.all([
    supabase.from("onboarding_programs").select("id,title,description,active,created_at").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("onboarding_assignments").select("id,program_id,user_id,completed_at,due_at").eq("organization_id", membership.organization_id),
    supabase.from("onboarding_items").select("id,program_id,title,item_type,required,position").eq("organization_id", membership.organization_id).order("position"),
    supabase.from("organization_memberships").select("user_id,role,active").eq("organization_id", membership.organization_id).eq("active", true),
  ]);
  const setupRequired = Boolean(programsError || assignmentsError || itemsError || membersError);
  const programRows = (programs ?? []) as Program[];
  const assignmentRows = (assignments ?? []) as Assignment[];
  const itemRows = (items ?? []) as Item[];
  const memberRows = (members ?? []) as Member[];
  const userIds = [...new Set(memberRows.map((m) => m.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id,full_name,work_email,job_title").in("id", userIds)
    : { data: [] };
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const completed = assignmentRows.filter((a) => a.completed_at).length;
  const requiredItems = programRows.reduce((n, p) => n + itemRows.filter((i) => i.program_id === p.id && i.required).length, 0);

  return <main className="min-h-screen bg-slate-950 px-5 py-9 text-white"><div className="mx-auto max-w-6xl">
    <Link href="/company-overview" className="text-sm text-sky-400">← Company Overview</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-sky-400">People operations</p>
    <h1 className="mt-2 text-3xl font-semibold">Employee Onboarding</h1>
    <p className="mt-3 max-w-2xl text-slate-400">Create training programs, add required and optional requirements, assign employees, and track completion.</p>
    <div className="mt-7 grid gap-4 sm:grid-cols-4">
      {[["Programs",programRows.length],["Assignments",assignmentRows.length],["Completed",completed],["Requirements",requiredItems]].map(([label,value])=><div key={String(label)} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>)}
    </div>
    {setupRequired && <div role="alert" className="mt-7 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">The onboarding database is not fully available in this environment. No records have been changed. Apply the required onboarding database migrations before using these controls.</div>}
    {!setupRequired && <>
      <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Create a training program</h2>
        <form action={createOnboardingProgram} className="mt-4 grid gap-3">
          <input name="title" required maxLength={140} placeholder="Program name, e.g. New Employee Orientation" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white"/>
          <textarea name="description" rows={2} maxLength={1200} placeholder="Describe the training and expected completion." className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white"/>
          <div><button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">Create program</button></div>
        </form>
      </section>
      <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Assign a program to an employee</h2>
        <form action={assignOnboardingProgram} className="mt-4 grid gap-3 md:grid-cols-3">
          <select name="program_id" required className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"><option value="">Choose program</option>{programRows.filter(p=>p.active).map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>
          <select name="user_id" required className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"><option value="">Choose employee</option>{memberRows.filter(m=>m.role!=="owner"&&m.role!=="admin").map(m=>{const p=profileMap.get(m.user_id);return <option key={m.user_id} value={m.user_id}>{p?.full_name||p?.work_email||m.user_id}</option>})}</select>
          <input type="datetime-local" name="due_at" aria-label="Due date" className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"/>
          <div className="md:col-span-3"><button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">Assign program</button></div>
        </form>
      </section>
    </>}
    <section className="mt-8">
      <h2 className="text-lg font-semibold">Training programs and requirements</h2>
      <div className="mt-4 space-y-4">{programRows.map(program=><article key={program.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{program.title}</h3><p className="mt-1 text-sm text-slate-400">{program.description||"No description provided."}</p></div><span className="text-xs text-slate-400">{program.active?"Active":"Inactive"}</span></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-lg bg-slate-950 p-3 text-sm"><span className="text-slate-400">Requirements</span><p className="mt-1 font-semibold">{itemRows.filter(i=>i.program_id===program.id).length}</p></div><div className="rounded-lg bg-slate-950 p-3 text-sm"><span className="text-slate-400">Assigned employees</span><p className="mt-1 font-semibold">{assignmentRows.filter(a=>a.program_id===program.id).length}</p></div><div className="rounded-lg bg-slate-950 p-3 text-sm"><span className="text-slate-400">Completed assignments</span><p className="mt-1 font-semibold">{assignmentRows.filter(a=>a.program_id===program.id&&a.completed_at).length}</p></div></div>
        <div className="mt-4 space-y-2">{itemRows.filter(i=>i.program_id===program.id).map(item=><div key={item.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-slate-800 p-3 text-sm"><span>{item.title}</span><span className="text-xs text-slate-400">{item.required?"Required":"Optional"} · {item.item_type.replaceAll("_"," ")}</span></div>)}</div>
        {!setupRequired && <form action={createOnboardingItem} className="mt-5 grid gap-3 border-t border-slate-800 pt-4 md:grid-cols-2"><input type="hidden" name="program_id" value={program.id}/><input name="title" required maxLength={180} placeholder="Requirement title" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"/><select name="item_type" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"><option value="acknowledgment">Acknowledgment</option><option value="checklist">Checklist</option><option value="document">Document</option><option value="presentation">Presentation</option><option value="training_video">Training video</option></select><textarea name="instructions" rows={2} placeholder="Instructions for the employee" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white"/><label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" name="required" defaultChecked/> Required to complete onboarding</label><div className="md:col-span-2"><button className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold">Add requirement</button></div></form>}
      </article>)}{!programRows.length&&<div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No onboarding programs have been created yet.</div>}</div>
    </section>
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h2 className="text-lg font-semibold">Employee assignment status</h2><div className="mt-4 space-y-2">{assignmentRows.map(a=>{const p=profileMap.get(a.user_id);const program=programRows.find(x=>x.id===a.program_id);return <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 p-3 text-sm"><div><p className="font-medium">{p?.full_name||p?.work_email||"Employee"}</p><p className="text-xs text-slate-400">{program?.title||"Program"}{a.due_at?" · Due "+new Date(a.due_at).toLocaleDateString():""}</p></div><span className={a.completed_at?"text-emerald-300":"text-amber-300"}>{a.completed_at?"Completed":"In progress"}</span></div>})}{!assignmentRows.length&&<p className="text-sm text-slate-400">No employee assignments yet.</p>}</div></section>
    <p className="mt-7 text-xs text-slate-500">Training file upload and manager verification controls are the next onboarding increment. This screen does not grant broader workspace access.</p>
  </div></main>;
}
