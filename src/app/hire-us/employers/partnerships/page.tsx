import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Clock3, GraduationCap, LockKeyhole, ShieldCheck, XCircle } from "lucide-react";

const exampleRequests = [
  {
    school: "Example High School",
    contact: "School career counselor",
    received: "Illustrative request · not a real submission",
    purpose: "Introduce graduating students to entry-level roles, apprenticeships and workplace tours.",
    requested: ["Published job opportunities", "Apprenticeship and training information", "Career event announcements"],
  },
  {
    school: "Example Community College",
    contact: "Workforce pathways coordinator",
    received: "Illustrative request · not a real submission",
    purpose: "Share internship pathways and employer-led career development resources.",
    requested: ["Internship opportunities", "Employer-selected career resources"],
  },
];

const reviewChecklist = [
  "Confirm the school or partner identity and authorized representative.",
  "Review the partnership purpose and whether it aligns with your workforce goals.",
  "Choose exactly which published opportunities and resources this partner may access.",
  "Set any limits, expiration date and responsible company contact.",
  "Approve or decline the request; record the decision and reason.",
];

export default function EmployerPartnershipInboxPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/hire-us/employers" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Employer center</Link>
        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><Building2 size={16}/> Hire US · Company partnerships</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Your company controls every school connection.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Review partnership requests from schools and community organizations. Approve each relationship separately and decide which company information is shared with that partner. The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">—</p><p className="mt-1 text-xs text-slate-300">Pending requests</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">—</p><p className="mt-1 text-xs text-slate-300">Active connections</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">—</p><p className="mt-1 text-xs text-slate-300">Shared resources</p></div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Request review</p><h2 className="mt-2 text-2xl font-semibold">Partnership inbox</h2><p className="mt-2 text-sm leading-6 text-slate-600">The examples below show the intended review layout only. They are not actual schools, requests or company records.</p></div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Preview only</span>
          </div>
          <div className="mt-5 space-y-4">
            {exampleRequests.map((request) => (
              <article key={request.school} className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><GraduationCap size={21}/></div><div><h3 className="font-semibold">{request.school}</h3><p className="mt-1 text-xs text-slate-500">{request.contact}</p></div></div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800"><Clock3 size={13}/> Example pending</div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-700">{request.purpose}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Requested sharing scope</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">{request.requested.map((item)=><li key={item} className="flex items-center gap-2 text-sm text-slate-600"><CheckCircle2 size={15} className="text-blue-700"/>{item}</li>)}</ul>
                <p className="mt-4 text-xs text-slate-400">{request.received}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-500"><CheckCircle2 size={14}/> Approve & set scope</button>
                  <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400"><XCircle size={14}/> Decline</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="font-semibold">Company review checklist</h2></div>
            <ul className="mt-4 space-y-3">{reviewChecklist.map((item)=><li key={item} className="flex gap-2 text-sm leading-6 text-slate-600"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-700"/>{item}</li>)}</ul>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><LockKeyhole className="text-blue-700" size={21}/><h2 className="font-semibold">What approval does not grant</h2></div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>• Access to employee directories, HR records, payroll, company cards or private company documents.</li>
              <li>• Access to student profiles or applications without separate, opportunity-specific consent.</li>
              <li>• Permission to view resources not selected for that specific school connection.</li>
              <li>• Access to another school's connection or permissions.</li>
            </ul>
          </article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Connection lifecycle</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">A company may approve, decline, change the shared resource scope, set an expiration or revoke a connection. Each action must be performed by an authorized company representative, enforced server-side, and written to an organization-scoped audit trail.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Link href="/hire-us/employers/partnerships/resources" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Resource permissions preview <ArrowRight size={15}/></Link><Link href="/hire-us/partners/connections" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">View connection model <ArrowRight size={15}/></Link><Link href="/hire-us/partners" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">School partner center</Link></div>
        </section>
        <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">This is a static product preview. The inbox, counters, request records, approval and decline controls, notifications, resource grants and audit events are not connected to a database and do not perform actions. They must remain disabled until organization verification, role authorization, Supabase RLS, transactional workflows and security tests are implemented.</p>
      </div>
    </main>
  );
}
