import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Flag, MessageSquareText, ShieldAlert, ShieldCheck, Users } from "lucide-react";

const categories = [
  ["Misleading or inaccurate information", "Report a company profile, job detail or employer-advertised benefit that appears false, incomplete or out of date."],
  ["Discriminatory or harassing content", "Report content targeting a person or group with discriminatory language, harassment or threats."],
  ["Vulgar, abusive or offensive content", "Report profanity directed at others, slurs, sexual harassment or abusive material."],
  ["Fraud, impersonation or unsafe conduct", "Report suspected fake employers, scams, impersonation, unsafe requests or attempts to obtain sensitive information."]
];

export default function HireUSCompanyReviewsPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us/benefits" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Employer benefits directory</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><MessageSquareText size={16}/> Hire US · Company feedback</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Share your experience. Help keep company information accountable.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Users should be able to submit honest, experience-based feedback about companies and report content that may be misleading, inaccurate, vulgar, discriminatory, abusive or otherwise inappropriate.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/reviews/submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Write a review or report <ArrowRight size={15}/></Link><Link href="/hire-us" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore Hire US <ArrowRight size={15}/></Link><Link href="/hire-us/benefits" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Employer benefits directory</Link></div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Submit feedback</h2><p className="mt-2 text-sm leading-6 text-slate-600">Use the submission preview to see the planned review and reporting experience. Live submissions are not enabled yet.</p><Link href="/hire-us/reviews/submit" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open review & report form <ArrowRight size={15}/></Link></section>
    <section className="mt-8 grid gap-4 md:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><Users className="text-blue-700" size={22}/><h2 className="mt-3 font-semibold">Company reviews</h2><p className="mt-2 text-sm leading-6 text-slate-600">Share truthful, relevant first-hand experiences about hiring, workplace communication, training, safety, scheduling and whether advertised incentives matched the employer's own terms.</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><Flag className="text-blue-700" size={22}/><h2 className="mt-3 font-semibold">Report a concern</h2><p className="mt-2 text-sm leading-6 text-slate-600">Flag a specific review, company profile, job listing, benefit claim or user interaction for ULW moderation review.</p></article>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <h2 className="text-xl font-semibold">What users can report</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{categories.map(([title,detail])=><article key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Fair reviews and moderation</h2></div>
      <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
        <li>• Reviews should be based on the user's genuine experience, relevant to the company and written without threats, hate speech, discriminatory abuse, personal attacks or private information.</li>
        <li>• Users should distinguish personal opinion from verifiable facts and avoid posting confidential company information or another person's personal data.</li>
        <li>• ULW may hide content while it investigates, remove content that violates platform rules, restrict review privileges, suspend accounts or permanently ban users for serious or repeated misuse.</li>
        <li>• Employers may submit a response or dispute through an appropriate process, but should not be able to suppress good-faith criticism merely because it is unfavorable.</li>
        <li>• Moderation should be documented, consistently applied and include an appeal route where appropriate.</li>
      </ul>
    </section>

    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-center gap-2 text-amber-950"><ShieldAlert size={20}/><h2 className="font-semibold">Account enforcement and legal requests</h2></div>
      <p className="mt-2 text-sm leading-6 text-amber-950/80">Misuse may result in content removal, account suspension or permanent platform bans, depending on severity and applicable policy. ULW may preserve and disclose relevant records when legally required or in response to valid legal process, consistent with applicable law and its privacy policy. A submission is not automatically admissible in court, and ULW does not promise that every submission will be disclosed. Do not submit threats, unlawful material or information you are not authorized to share.</p>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="font-semibold">Reporting and review submissions are not active yet</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">This page defines the planned experience. Live reviews, reporting forms, evidence attachments, moderation queues, appeals, account restrictions, audit logs and legal-request handling must be implemented with authenticated submissions, role-based access, privacy controls, retention rules and tested enforcement before launch.</p>
    </section>
  </div></main>;
}
