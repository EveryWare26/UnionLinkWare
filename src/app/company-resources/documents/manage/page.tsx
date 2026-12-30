import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft, BellRing, CalendarClock, CheckCircle2, ClipboardList,
  FileCheck2, LockKeyhole, ShieldCheck, Users
} from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

const managerRoles = ["owner", "admin", "manager"];

const steps = [
  { title: "Choose a published version", detail: "Assignments must point to an immutable document version, not a file that can silently change.", icon: FileCheck2 },
  { title: "Define the audience", detail: "Target authorized organization roles, departments or selected employees.", icon: Users },
  { title: "Set a due date", detail: "Choose a reasonable completion deadline and reminder schedule.", icon: CalendarClock },
  { title: "Monitor completion", detail: "Review pending and completed acknowledgments within your management scope.", icon: ClipboardList },
];

export default async function DocumentAssignmentManagementPage() {
  const { user, membership, requiresSelection } = await getOrganizationContext();

  if (!user) redirect("/login");
  if (!membership || requiresSelection) redirect("/");
  if (!managerRoles.includes(membership.role)) redirect("/company-resources/documents");

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-6 md:px-10">
        <div className="mx-auto max-w-5xl">
          <Link href="/company-resources/documents" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700">
            <ArrowLeft size={17}/> Document Management Center
          </Link>
          <div className="mt-7 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><ClipboardList size={24}/></div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">Management workspace</div>
              <h1 className="text-2xl font-semibold text-slate-950">Assignment & Review Center</h1>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Prepare required policy reading, target the correct audience and monitor acknowledgment progress.</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-950"><ShieldCheck size={18}/> Management access</div>
          <p className="mt-2 text-sm leading-6 text-blue-950/80">Your current organization role is <strong className="capitalize">{membership.role}</strong>. This page is restricted in its server-rendered route to owner, admin and manager memberships. Final assignment and review actions will also require database-side authorization.</p>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="text-sm text-slate-500">Active assignments</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Not connected to live records</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="text-sm text-slate-500">Awaiting acknowledgment</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Not connected to live records</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="text-sm text-slate-500">Overdue</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Not connected to live records</p></div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-950">Create an acknowledgment assignment</h2>
              <p className="mt-1 text-sm text-slate-600">The assignment workflow is designed; creation is not enabled.</p>
            </div>
            <button type="button" disabled title="Document publishing and assignment storage are not configured" className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500"><BellRing size={16}/> New assignment</button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {steps.map(({title,detail,icon:Icon},index)=>(
              <article key={title} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-700"><Icon size={18}/></div><span className="text-xs font-semibold text-slate-400">STEP 0{index+1}</span></div>
                <h3 className="mt-3 text-sm font-semibold text-slate-950">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="font-semibold text-slate-950">Review queue</h2>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <ClipboardList className="mx-auto text-slate-400" size={25}/>
            <p className="mt-3 text-sm font-semibold text-slate-700">No live review records are loaded</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Pending, completed and overdue states will appear here after the secured assignment service is implemented.</p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-amber-950"><LockKeyhole size={18}/> Actions are intentionally disabled</div>
          <p className="mt-2 text-sm leading-6 text-amber-900/80">No assignments can be created, changed or marked complete here. Before activation, ULW needs organization-scoped assignment tables, immutable document-version references, role and department checks, audit events, and tests proving that managers cannot view or alter records outside their authorized scope.</p>
        </section>
      </div>
    </main>
  );
}
