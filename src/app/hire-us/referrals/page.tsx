import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, GraduationCap, LockKeyhole, ShieldCheck, UserCheck, Video } from "lucide-react";

const shareFields = [
  ["Name and preferred contact method", "Used by the selected employer to respond about this opportunity."],
  ["Resume or selected skills summary", "Only the document or skill details the student chooses to include."],
  ["Availability and relevant qualifications", "Only details relevant to the selected role and its stated requirements."],
];

const excludedFields = [
  "School-wide student records or class rosters",
  "Private counselor notes or unrelated education records",
  "Personal profile details not selected for this referral",
  "Information for other employers or unrelated opportunities",
];

const consentSteps = [
  ["Review the opportunity", "Confirm the employer, role, location, schedule and any stated eligibility requirements."],
  ["Choose what to share", "See the exact information and files proposed for this one employer and opportunity."],
  ["Give affirmative consent", "The student takes the action to authorize the specific referral. School membership is not consent."],
  ["Guardian step when required", "Where applicable law or the student's age requires it, obtain and verify the appropriate parent or guardian authorization."],
  ["Submit and track", "Only after all required checks, securely deliver the approved information and record the consent version and referral event."],
];

export default function HireUSReferralConsentPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/hire-us/talent" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Talent profile</Link>
        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><UserCheck size={17}/> Hire US · Student-controlled referral</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Your information. Your choice. One opportunity at a time.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A school connection does not give an employer access to your profile. You review the opportunity and the exact information proposed for sharing before a referral can be submitted.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/matching" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore career pathways <ArrowRight size={15}/></Link><Link href="/hire-us/partners/connections/approved" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">View example employer opportunities</Link></div>
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><LockKeyhole className="mt-0.5 shrink-0 text-amber-800" size={18}/><p className="text-xs leading-5 text-amber-900"><strong>Design preview only.</strong> This page does not collect consent, upload files, create referrals or send information to an employer. All sample content is illustrative.</p></div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Illustrative referral</p>
          <h2 className="mt-2 text-2xl font-semibold">Review before you share.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">The live workflow must identify one specific opportunity and one destination employer. It must not reuse a broad, permanent consent for multiple companies.</p>
          <div className="mt-5 rounded-xl border border-slate-200 p-5">
            <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><FileText size={21}/></div><div><h3 className="font-semibold">IT Support Trainee</h3><p className="mt-1 text-sm text-slate-600">Example Technology Employer · fictional example</p><p className="mt-2 text-xs text-slate-500">Location, schedule, pay, eligibility and employer details must be reviewed from the actual published listing before consent.</p></div></div>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div><h3 className="text-sm font-semibold">Information proposed for sharing</h3><ul className="mt-3 space-y-3">{shareFields.map(([title,detail])=><li key={title} className="rounded-xl bg-blue-50 p-3"><p className="flex items-center gap-2 text-sm font-medium text-slate-800"><CheckCircle2 size={15} className="text-blue-700"/>{title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p></li>)}</ul><p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Video size={15}/> Video introduction is optional and must be separately selected.</p></div>
            <div><h3 className="text-sm font-semibold">Not included in this referral</h3><ul className="mt-3 space-y-3">{excludedFields.map(item=><li key={item} className="flex gap-2 rounded-xl bg-slate-50 p-3 text-sm leading-5 text-slate-600"><LockKeyhole size={15} className="mt-0.5 shrink-0 text-slate-400"/>{item}</li>)}</ul></div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="text-lg font-semibold">Consent and referral safeguards</h2></div>
          <div className="mt-5 space-y-4">{consentSteps.map(([title,detail],index)=><div key={title} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">{index+1}</span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p></div></div>)}</div>
          <div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required consent record</p><p className="mt-2 text-sm leading-6 text-slate-600">The live system should record the student, school, destination company, specific opportunity, exact data categories and files approved, consent-text version, timestamp, expiration or withdrawal status, and any required guardian authorization reference.</p></div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><GraduationCap className="text-blue-700" size={20}/><h2 className="font-semibold">School and counselor role</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">A counselor may explain an opportunity, help a student prepare and support the referral process. A counselor cannot consent on the student's behalf merely because the student belongs to the school. Any legally permitted representative process must be separately defined and verified.</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><LockKeyhole className="text-blue-700" size={20}/><h2 className="font-semibold">Withdrawal and access</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">The live product should provide a clear way to withdraw consent where applicable. Withdrawal must stop future sharing and access where legally and technically possible, while explaining that information already lawfully delivered or an application already submitted may need separate handling.</p></article>
        </section>

        <div className="mt-8 flex flex-wrap gap-3"><Link href="/hire-us/partners" className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">School & partner center</Link><Link href="/hire-us/partners/connections/approved" className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Employer opportunities preview</Link></div>
        <p className="mt-6 text-xs leading-5 text-slate-500">No referral or consent workflow is active. Before launch, ULW needs private file storage, age and eligibility checks, guardian-consent rules where required, verified organization and employer access, server-side authorization, Supabase RLS, immutable audit events and clear retention/withdrawal rules.</p>
      </div>
    </main>
  );
}
