import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, GraduationCap, Handshake, LockKeyhole, Network, ShieldCheck, Users } from "lucide-react";

const steps = [
  ["School sends a request", "An authorized school representative selects a company, explains the partnership purpose and requests specific information access."],
  ["Company reviews the request", "The company's authorized representative reviews the school identity, requested scope and proposed collaboration."],
  ["Company approves and sets scope", "Approval creates a separate school-company connection. The company chooses which positions, resources and career information are shared."],
  ["School supports student choice", "School staff help interested students explore opportunities. A student's personal information is shared only with appropriate, opportunity-specific consent."],
];

const sharedExamples = [
  ["Available positions", "Published openings, role requirements, location, schedule and employer-provided pay details.", "briefcase"],
  ["Career pathways", "Apprenticeships, internships, entry-level routes, training and advancement information.", "path"],
  ["Approved resources", "Company-selected career guides, event details, workplace introductions and designated learning materials.", "resources"],
];

const safeguards = [
  "Each school-company relationship is approved independently.",
  "A school sees only information the connected company explicitly shares.",
  "A connection never grants access to employee records, private HR files, payroll, company cards or confidential resources.",
  "Student profiles and applications remain private by default; school affiliation is not consent.",
  "Either organization can end a connection. Revocation blocks future access to shared connection resources.",
  "All requests, approvals, scope changes and revocations must be organization-scoped and auditable.",
];

export default function HireUSConnectionsPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us/partners" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> School & community partners</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><Network size={16}/> Hire US · Partnership network</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Connect schools with more local employers.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A school can build relationships with multiple companies, and a company can partner with multiple schools. Each relationship has its own approval, shared information and access controls.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/15 bg-white/5 p-4"><GraduationCap className="text-blue-300" size={22}/><p className="mt-3 text-sm font-semibold">Schools & counselors</p><p className="mt-1 text-xs leading-5 text-slate-300">Free, limited community access to approved company information.</p></div>
        <div className="rounded-2xl border border-white/15 bg-white/5 p-4"><Building2 className="text-blue-300" size={22}/><p className="mt-3 text-sm font-semibold">Companies</p><p className="mt-1 text-xs leading-5 text-slate-300">Choose which schools to connect with and what information each can see.</p></div>
      </div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">How connections work</p>
      <h2 className="mt-2 text-2xl font-semibold">A clear approval process.</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{steps.map(([title,detail],i)=><article key={title} className="rounded-2xl bg-slate-50 p-5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-sm font-semibold text-blue-800">{i+1}</span><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-8">
      <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Company-controlled sharing</p><h2 className="mt-2 text-2xl font-semibold">What a company may choose to share.</h2><p className="mt-2 text-sm leading-6 text-slate-600">These are examples of connection-scoped information. A company decides what is available to each school; approval does not automatically expose every resource.</p></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">{sharedExamples.map(([title,detail])=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><CheckCircle2 className="text-blue-700" size={21}/><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><Users className="text-blue-700" size={21}/><h2 className="text-lg font-semibold">A network, not a one-to-one arrangement</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">For example, one school could connect with several employers across technology, healthcare, construction and logistics. Each employer could separately connect with several schools. Every pair has its own approval and permissions; no connection inherits another organization's access.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-blue-800">School network</p><p className="mt-2 text-sm font-semibold text-slate-800">School A · School B · School C</p><p className="mt-1 text-xs text-slate-600">Free community access</p></div>
        <div className="flex justify-center"><Handshake className="text-blue-700" size={26}/></div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Employer network</p><p className="mt-2 text-sm font-semibold text-slate-800">Company 1 · Company 2 · Company 3</p><p className="mt-1 text-xs text-slate-600">Each company controls its own approvals</p></div>
      </div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="text-lg font-semibold">Privacy and access boundaries</h2></div>
      <ul className="mt-4 space-y-3">{safeguards.map(item=><li key={item} className="flex gap-3 text-sm leading-6 text-slate-600"><CheckCircle2 className="mt-0.5 shrink-0 text-blue-700" size={17}/><span>{item}</span></li>)}</ul>
      <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4"><LockKeyhole className="mt-0.5 shrink-0 text-slate-500" size={18}/><p className="text-xs leading-5 text-slate-500">This page documents the intended workflow. Connection requests, approvals, scoped resource sharing, notifications and student referrals are not active yet. They require verified organization identities, server-side authorization, Supabase RLS, consent records and audit logging before launch.</p></div>
    </section>

    <div className="mt-8 flex flex-wrap gap-3"><Link href="/hire-us/partners/toolkit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">School presentation toolkit <ArrowRight size={15}/></Link><Link href="/hire-us/employers" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Employer center <ArrowRight size={15}/></Link></div>
  </div></main>;
}
