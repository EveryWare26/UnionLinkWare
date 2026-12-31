import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Flag, MessageSquareText, ShieldAlert, ShieldCheck, Scale, UserX } from "lucide-react";

const reviewRules = [
  ["Be truthful and specific", "Describe your own experience with the company. Separate facts from opinions and avoid claims you cannot reasonably support."],
  ["Keep it professional", "No vulgar, threatening, harassing, discriminatory, hateful, sexually explicit or otherwise abusive content."],
  ["Protect private information", "Do not publish personal phone numbers, home addresses, private messages, student records, confidential company information or another person's identifying details."],
  ["No manipulation", "Do not post fake reviews, impersonate others, coordinate review attacks, offer incentives for dishonest reviews or use reviews to threaten a company or individual."],
  ["Stay relevant", "Reviews should concern the workplace, hiring process, job conditions, safety, training or the employer's advertised opportunities and benefits."]
];

const reportTypes = [
  "Misleading or materially inaccurate company information",
  "Vulgar, hateful, discriminatory or offensive content",
  "Threats, harassment, bullying or personal attacks",
  "Private, confidential or identifying information",
  "Fake, manipulated, spam or impersonated review",
  "Other suspected violation of ULW community standards"
];

export default function HireUSCompanyReviewsPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><MessageSquareText size={16}/> Hire US · Company reviews & safety</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Real experiences. Respectful feedback. Safer opportunities.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Users will be able to share honest experiences about companies and report content that appears misleading, inaccurate, abusive, discriminatory or offensive.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/benefits" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Employer benefits directory <ArrowRight size={15}/></Link><Link href="/hire-us/employers" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Employer center</Link></div>
    </section>

    <section className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 md:p-6"><div className="flex items-center gap-2 text-blue-950"><Building2 size={21}/><h2 className="font-semibold">Who is responsible for company listings?</h2></div><p className="mt-2 text-sm leading-6 text-blue-950/80">The employer's authorized HR department is responsible for reviewing, approving, correcting and maintaining its own company profile, job listings and hiring-incentive details before publication. ULW does not pre-approve the truth or business accuracy of each employer listing. ULW's role is to operate the platform, enforce its community standards and respond to reports of policy-violating content.</p></section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"><div className="flex items-center gap-2"><MessageSquareText className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Company reviews</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Reviews should help candidates and families understand workplace experiences—not serve as a place for retaliation, personal disputes or unverified accusations. Users should describe relevant first-hand experiences and avoid disclosing confidential or personal information.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{reviewRules.map(([title,detail])=><article key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p></article>)}</div><p className="mt-4 text-xs leading-5 text-slate-500">Review submission, company response, identity protections and publication controls must be connected to authenticated accounts and moderation safeguards before reviews go live.</p></section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"><div className="flex items-center gap-2"><Flag className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Report a company listing or user review</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Users should be able to report a specific review, comment, company profile or hiring-incentive claim. Reports should capture the content link, selected reason, optional explanation and supporting evidence. Reports must be private and must not be displayed publicly.</p><ul className="mt-4 grid gap-2 sm:grid-cols-2">{reportTypes.map(item=><li key={item} className="rounded-xl bg-slate-50 p-3 text-sm leading-5 text-slate-700">{item}</li>)}</ul><p className="mt-4 text-sm leading-6 text-slate-600">ULW moderators may hide or remove content that violates platform rules, restrict posting privileges, suspend accounts or permanently ban repeat or serious offenders. Enforcement should be proportionate, documented and subject to an appeal process where appropriate. A report is a signal for review, not automatic proof that an allegation is true.</p></section>

    <section className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5"><div className="flex items-center gap-2 text-red-950"><UserX size={20}/><h2 className="font-semibold">Misuse can result in account restrictions or a ban</h2></div><p className="mt-2 text-sm leading-6 text-red-950/80">Users who submit threats, harassment, discriminatory abuse, knowingly false or manipulated content, impersonation, private information or other serious violations may lose access to review and reporting features, have content removed, be suspended or be permanently banned under the ULW Terms and Community Standards. Serious threats or suspected unlawful activity may be escalated through appropriate channels.</p></section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"><div className="flex items-center gap-2"><Scale className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Records, investigations and legal process</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">ULW may preserve relevant submissions, reports, account activity and moderation records when reasonably necessary to investigate abuse, enforce platform rules, protect users, resolve disputes or comply with legal obligations. Information may be disclosed to law enforcement, regulators or other parties when required by applicable law or valid legal process, or when otherwise legally permitted. ULW cannot promise that every submission will be used in court or that a particular report will result in legal action. The final retention and disclosure rules must be set out in ULW's Privacy Policy and Terms and reviewed by qualified legal counsel.</p></section>

    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 text-amber-950"><ShieldAlert size={20}/><h2 className="font-semibold">Moderation workflow is a design foundation</h2></div><p className="mt-2 text-sm leading-6 text-amber-950/80">Live reviews, report intake, evidence uploads, moderation queues, content removal, account sanctions, appeals and legal holds are not active yet. They require secure database policies, role-restricted moderator tools, audit trails, privacy and retention controls, and tested escalation procedures.</p></section>
    <div className="mt-8 flex items-center gap-2 text-sm text-slate-600"><ShieldCheck size={18} className="text-blue-700"/> The goal is candid feedback without allowing abuse to undermine student and community safety.</div>
  </div></main>;
}
