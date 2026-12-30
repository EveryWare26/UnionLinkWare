import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText, GraduationCap, LockKeyhole, Save, ShieldCheck, Users } from "lucide-react";

const resourceGroups = [
  {
    title: "Career opportunities",
    description: "Public-facing opportunities intended for connected school partners.",
    items: ["Published job openings", "Apprenticeship opportunities", "Internship opportunities", "Career events and information sessions"],
  },
  {
    title: "Career development resources",
    description: "Materials the company elects to share with this school.",
    items: ["Career pathway guides", "Role and skills overviews", "Workplace readiness resources", "Employer-selected training information"],
  },
  {
    title: "Employer benefit information",
    description: "Employer-authored information for discovery; the employer remains responsible for its accuracy and terms.",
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

export default function PartnershipResourcePermissionsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/hire-us/employers/partnerships" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Partnership inbox</Link>

        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><ShieldCheck size={16}/> Hire US · Connection permissions</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Choose what each school can access.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Every school-company relationship has its own resource permissions. A company can share selected information with one school without automatically sharing it with other partners.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3"><p className="text-xs text-slate-400">Example partner</p><p className="mt-1 text-sm font-semibold">Example High School</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3"><p className="text-xs text-slate-400">Connection status</p><p className="mt-1 text-sm font-semibold">Illustrative · not connected</p></div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex items-center gap-2"><GraduationCap className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Resource access preview</h2></div>
          <p className="mt-2 text-sm leading-6 text-slate-600">The selections below illustrate the intended permission categories. They are not saved, and no school currently receives access through this page.</p>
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
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500"><Save size={16}/> Save resource permissions</button>
            <span className="text-xs text-slate-500">Disabled until secure connection workflows are implemented.</span>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><LockKeyhole className="text-blue-700" size={21}/><h2 className="font-semibold">Never included by default</h2></div>
            <ul className="mt-4 space-y-3">{neverShared.map((item)=><li key={item} className="flex gap-2 text-sm leading-6 text-slate-600"><LockKeyhole size={15} className="mt-1 shrink-0 text-slate-400"/>{item}</li>)}</ul>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2"><Users className="text-blue-700" size={21}/><h2 className="font-semibold">Student information stays separate</h2></div>
            <p className="mt-3 text-sm leading-6 text-slate-600">A school-company connection does not expose student information. If a student chooses to apply or accept a referral, ULW must collect the appropriate opportunity-specific consent and share only the minimum necessary information with the relevant employer.</p>
            <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required controls before launch</p><ul className="mt-2 space-y-2 text-sm text-slate-600"><li>• Separate student consent record</li><li>• Age-appropriate guardian consent where required</li><li>• Employer and opportunity scope validation</li><li>• Auditable access and revocation</li></ul></div>
          </article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><FileText className="text-blue-700" size={21}/><h2 className="font-semibold">Permission lifecycle</h2></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold">Grant</p><p className="mt-1 text-xs leading-5 text-slate-600">Authorized company representative selects the exact resources for this school.</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold">Review</p><p className="mt-1 text-xs leading-5 text-slate-600">Company can review and update access as its partnership changes.</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold">Revoke</p><p className="mt-1 text-xs leading-5 text-slate-600">Revocation removes future access and creates an audit event.</p></div>
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4"><CheckCircle2 className="mt-0.5 shrink-0 text-amber-700" size={17}/><p className="text-xs leading-5 text-amber-900">Design preview only. The resource catalog, checkboxes, save control, access enforcement and audit records are not connected to Supabase. Production implementation requires verified organization identities, server-side role checks, relationship-scoped RLS, atomic grant/revoke workflows and cross-tenant security tests.</p></div>
        </section>
      </div>
    </main>
  );
}
