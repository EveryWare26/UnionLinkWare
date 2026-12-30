import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft, Archive, CheckCircle2, Clock3, FileClock, FilePlus2,
  GitBranch, LockKeyhole, ShieldCheck, Stamp, Upload
} from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

const steps = [
  { title: "Create a draft", detail: "Start a new document record, assign an owner and select its library category.", icon: FilePlus2 },
  { title: "Create a version", detail: "Each revision receives its own version number and retained source file; published versions are never overwritten.", icon: GitBranch },
  { title: "Submit for review", detail: "Record the reviewer, decision, review notes and decision timestamp for that exact version.", icon: Clock3 },
  { title: "Publish or archive", detail: "Authorized publishers release an approved version. Superseded versions remain retained and auditable.", icon: Stamp },
];

const states = [
  ["Draft", "Editable by authorized document owners"],
  ["In review", "Locked for review; reviewer decision required"],
  ["Approved", "Review decision recorded; awaiting publication"],
  ["Published", "Visible only to the authorized audience"],
  ["Superseded", "A newer version is published; prior version retained"],
  ["Archived", "Retained for records; no longer offered as current content"],
];

export default async function DocumentVersioningPage() {
  const { user, membership, requiresSelection } = await getOrganizationContext();

  if (!user) redirect("/login");
  if (!membership || requiresSelection) redirect("/");
  if (!["owner", "admin"].includes(membership.role)) redirect("/company-resources/documents");

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-6 md:px-10">
        <div className="mx-auto max-w-5xl">
          <Link href="/company-resources/documents" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={17}/> Document Management Center</Link>
          <div className="mt-7 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><GitBranch size={24}/></div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">Owner & administrator workspace</div>
              <h1 className="text-2xl font-semibold text-slate-950">Versioning & Publishing</h1>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">A controlled release process for company policies, procedures, training materials and employee resources.</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-950"><ShieldCheck size={18}/> Authorized workspace</div>
          <p className="mt-2 text-sm leading-6 text-blue-950/80">Your current organization role is <strong className="capitalize">{membership.role}</strong>. This route is restricted to owner and admin memberships. Review, publication and file access must also be enforced by server-side services and database policies before this workflow is activated.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-semibold text-slate-950">Document release workflow</h2><p className="mt-1 text-sm text-slate-600">The planned path from initial draft to controlled publication.</p></div>
            <button type="button" disabled title="Secure file storage and version records are not configured" className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500"><Upload size={16}/> Add document</button>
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
          <div className="flex items-center gap-2"><FileClock size={19} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Document status definitions</h2></div>
          <div className="mt-4 divide-y divide-slate-100">
            {states.map(([state,detail])=>(
              <div key={state} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-semibold text-slate-800">{state}</span>
                <span className="text-xs text-slate-500 sm:text-right">{detail}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Publication controls</h2></div>
            <ul className="mt-4 space-y-3 text-sm leading-5 text-slate-600">
              <li>• Require an authorized reviewer before publication.</li>
              <li>• Keep the reviewer separate from the document author where policy requires it.</li>
              <li>• Capture approval notes and timestamps against the exact version.</li>
              <li>• Select audience and acknowledgment requirements before release.</li>
              <li>• Record who published, when, and which version was released.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2"><Archive size={18} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Version retention safeguards</h2></div>
            <ul className="mt-4 space-y-3 text-sm leading-5 text-slate-600">
              <li>• Never overwrite a published file in place.</li>
              <li>• Preserve prior versions and their approval history.</li>
              <li>• Link acknowledgments to the version employees actually received.</li>
              <li>• Supersede older versions without deleting audit history.</li>
              <li>• Restrict archive and restore actions to authorized roles.</li>
            </ul>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-amber-950"><LockKeyhole size={18}/> Publishing is not active</div>
          <p className="mt-2 text-sm leading-6 text-amber-900/80">This page documents the workflow only. There are no live document records, uploaded files, version histories, approvals or publication actions. Activation requires private organization-scoped storage, immutable version records, server-side role checks, audit logging, retention rules and security testing. No database writes are performed by this page.</p>
        </section>
      </div>
    </main>
  );
}
