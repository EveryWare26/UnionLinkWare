import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, FileText, GraduationCap, LockKeyhole, Save, ShieldCheck, Users } from "lucide-react";

const resourceGroups = [
  {
    title: "Career opportunities",
    description: "Published opportunities intentionally made available to this specific school.",
    items: ["Published job openings", "Apprenticeship opportunities", "Internship opportunities", "Career events and information sessions"],
  },
  {
    title: "Career development resources",
    description: "Company-selected materials for career exploration and preparation.",
    items: ["Career pathway guides", "Role and skills overviews", "Workplace readiness resources", "Employer-selected training information"],
  },
  {
    title: "Employer benefit information",
    description: "Employer-authored information. The employer owns the accuracy, eligibility rules, funding and administration of every benefit.",
    items: ["Employer-sponsored training descriptions", "Certification and license support details", "Education assistance information and official plan links"],
  },
];

const neverShared = [
  "Employee directory or employee private profiles",
  "Payroll, compensation records or financial transactions",
  "Company payment-card details or spending records",
  "Private HR, performance, disciplinary or personnel records",
  "Student profiles, resumes or applications without separate consent",
];

const lifecycle = [
  ["Requested", "School submits a partnership request and proposes a sharing scope."],
  ["Company review", "An authorized company representative confirms the partner and evaluates the request."],
  ["Approved & scoped", "The company approves the relationship and chooses each resource grant independently."],
  ["Active review", "Authorized company personnel can review scope, expiry and access history."],
  ["Revoked or expired", "Future access is blocked; the change is recorded for audit."],
];

export default function PartnershipResourcePermissionsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/hire-us/employers/partnerships" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Partnership inbox</Link>

        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><ShieldCheck size={16}/> Hire US · Connection detail</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Manage one school partnership at a time.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Each school-company relationship has an independent approval, resource scope, responsible contact, review date and revocation history. Changing one connection never changes another.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3"><p className="text-xs text-slate-400">Example partner</p><p className="mt-1 text-sm font-semibold">Example High School</p><p className="mt-1 text-xs text-slate-400">Illustrative record · not a real organization</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3"><p className="text-xs text-slate-400">Connection status</p><p className="mt-1 text-sm font-semibold">Not connected · preview only</p><p className="mt-1 text-xs text-slate-400">No approval or access is currently active</p></div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Connection owner</p><p className="mt-2 text-sm font-semibold">Company partnership administrator</p><p className="mt-1 text-xs text-slate-500">Illustrative role, not an assigned user</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Review cadence</p><p className="mt-2 text-sm font-semibold">Set by the company</p><p className="mt-1 text-xs text-slate-500">Review and expiry dates must be explicit</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Audit history</p><p className="mt-2 text-sm font-semibold">Required for every change</p><p className="mt-1 text-xs text-slate-500">Request, decision, grant, update and revoke</p></article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex items-center gap-2"><GraduationCap className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Resource access scope</h2></div>
          <p className="mt-2 text-sm leading-6 text-slate-600">The selections illustrate granular resource grants. In the live product, each grant will be stored against this exact company-school connection, not as a broad organization-wide permission.</p>
          <div className="mt-6 space-y-5">
            {resourceGroups.map((group) => (
              <section key={group.title} className="rounded-2xl border border-slate-200 p-5">
                <h3 className="font-semibold">{group.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{group.description}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <label key={item} className="flex cursor-not-allowed items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                      <input type="checkbox" disabled className="mt-0.5 h-4 w-4 accent-blue-700"/>
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600">Access begins <input disabled value="After company approval" className="mt-2 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"/></label>
            <label className="text-xs font-medium text-slate-600">Access expires <input disabled value="Company-defined date or ongoing review" className="mt-2 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"/></label>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500"><Save size={16}/> Save resource permissions</button>
            <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-400"><LockKeyhole size={16}/> Revoke connection</button>
            <span className="text-xs text-slate-500">Controls are disabled in this design preview.</span>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><LockKeyhole className="text-blue-700" size={21}/><h2 className="font-semibold">Never included by default</h2></div>
            <ul className="mt-4 space-y-3">{neverShared.map((item)=><li key={item} className="flex gap-2 text-sm leading-6 text-slate-600"><LockKeyhole size={15} className="mt-1 shrink-0 text-slate-400"/>{item}</li>)}</ul>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><Users className="text-blue-700" size={21}/><h2 className="font-semibold">Student information stays separate</h2></div>
            <p className="mt-3 text-sm leading-6 text-slate-600">A school-company connection does not expose student information. A student application or referral requires separate, opportunity-specific consent and only the minimum necessary information is shared with the relevant employer.</p>
            <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required controls before launch</p><ul className="mt-2 space-y-2 text-sm text-slate-600"><li>• Separate student consent record</li><li>• Age-appropriate guardian consent where required</li><li>• Employer and opportunity scope validation</li><li>• Auditable access and revocation</li></ul></div>
          </article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><Clock3 className="text-blue-700" size={21}/><h2 className="font-semibold">Connection lifecycle and audit events</h2></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{lifecycle.map(([title,detail])=><div key={title} className="rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p></div>)}</div>
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4"><CheckCircle2 className="mt-0.5 shrink-0 text-amber-700" size={17}/><p className="text-xs leading-5 text-amber-900">Design preview only. No requests, permissions, dates, approvals, revocations or audit records are saved. Production requires verified organization identities, server-side role checks, relationship-scoped Supabase RLS, atomic grant/revoke workflows and cross-tenant security tests.</p></div>
        </section>

        <div className="mt-8 flex flex-wrap gap-3"><Link href="/hire-us/employers/partnerships" className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Back to partnership inbox</Link><Link href="/hire-us/partners/connections" className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">School connection overview</Link></div>
      </div>
    </main>
  );
}
