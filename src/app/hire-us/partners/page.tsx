import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenCheck, BriefcaseBusiness, Handshake, HeartHandshake, LockKeyhole, ShieldCheck, Users } from "lucide-react";

const stages = [
  ["Explore interests", "Help each student identify strengths, interests and work environments they want to explore."],
  ["Prepare for work", "Support resumes, interview practice, workplace expectations and practical readiness."],
  ["Make a consent-based referral", "Share only the information the student has agreed to provide with an approved employer."],
  ["Support the transition", "Help coordinate interviews, first-day preparation, mentoring and follow-up support."]
];

const safeguards = [
  ["Student choice", "Participation is voluntary. Students can review, correct or withdraw a referral before it is shared."],
  ["Appropriate consent", "Obtain required student and, where applicable, parent or guardian consent before sharing personal information."],
  ["Minimum necessary information", "Share only the details needed for a specific opportunity; never expose student lists publicly."],
  ["Trusted employers", "Refer students only to employers who have completed the platform's verification and youth-safety review."]
];

export default function HireUSPartnersPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><Handshake size={15}/> Hire US · School & community partners</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Help young people see what comes next.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A coordinated pathway for schools, counselors, workforce programs and trusted community organizations to help graduating students connect with meaningful local work, apprenticeships and career support.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/education" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Student & parent center <ArrowRight size={15}/></Link><Link href="/hire-us/talent" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">View talent pathway <ArrowRight size={15}/></Link><Link href="/hire-us/employers" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Employer standards</Link></div>
    </section>

    <section className="mt-8">
      <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">A supported transition</p><h2 className="mt-2 text-2xl font-semibold">From graduation to a first opportunity.</h2><p className="mt-2 text-sm leading-6 text-slate-600">College is one valuable route, but not the only route. Hire US helps partners connect students to direct employment, paid training, apprenticeships, certifications and mentors.</p></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{stages.map(([title,detail],i)=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">{i+1}</div><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">School presentation resources</p><h2 className="mt-2 text-2xl font-semibold">Bring Hire US to your school.</h2><p className="mt-2 text-sm leading-6 text-slate-600">Open the school toolkit for a presentation outline, student handout, family overview and rollout checklist.</p></div><Link href="/hire-us/partners/connections" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">School & company connections <ArrowRight size={15}/></Link><Link href="/hire-us/partners/connections/approved" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">View shared employer opportunities <ArrowRight size={15}/></Link><Link href="/hire-us/partners/toolkit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Open school toolkit <ArrowRight size={15}/></Link><Link href="/hire-us/referrals" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Student referral & consent <ArrowRight size={15}/></Link></div>
    </section>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Bring Hire US to your school</p>
      <h2 className="mt-2 text-2xl font-semibold">A clear presentation for students and families.</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">Participating schools should be able to introduce Hire US during career days, senior meetings, advisory periods, parent nights and graduation-transition events. The school toolkit will include a presentation, family overview, student sign-up guidance, discussion prompts and a follow-up checklist.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-semibold">Student session</h3><p className="mt-1 text-sm leading-5 text-slate-600">Explore first jobs, trades, apprenticeships, career interests, skills and education options without pressure to choose one path immediately.</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-semibold">Parent & guardian session</h3><p className="mt-1 text-sm leading-5 text-slate-600">Explain safety, privacy, family participation, employer education benefits, consent and ways to support a young person's plan.</p></div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">School presentation scheduling, downloadable materials, family registration and student enrollment are design requirements; they are not active workflows yet.</p>
    </section>
    <section className="mt-8 grid gap-4 md:grid-cols-3">
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpenCheck className="text-blue-700" size={22}/><h3 className="mt-3 font-semibold">Schools & counselors</h3><p className="mt-2 text-sm leading-6 text-slate-600">Support career exploration, readiness planning and student-selected referrals.</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><HeartHandshake className="text-blue-700" size={22}/><h3 className="mt-3 font-semibold">Community organizations</h3><p className="mt-2 text-sm leading-6 text-slate-600">Provide mentoring, coaching, transportation guidance and trusted adult support.</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><BriefcaseBusiness className="text-blue-700" size={22}/><h3 className="mt-3 font-semibold">Workforce partners</h3><p className="mt-2 text-sm leading-6 text-slate-600">Connect participants to training, credentials, apprenticeships and local employers.</p></article>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="text-lg font-semibold">Student protection and referral safeguards</h2></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{safeguards.map(([title,detail])=><div key={title}><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p></div>)}</div>
      <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4"><LockKeyhole className="mt-0.5 shrink-0 text-slate-500" size={18}/><p className="text-xs leading-5 text-slate-500">Partner access, student referrals, consent records and communications are not active yet. Before launch, ULW must implement verified partner identities, scoped permissions, consent capture, audit history, retention rules and applicable protections for minors.</p></div>
    </section>

    <section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6"><div className="flex items-center gap-2 text-blue-800"><Users size={20}/><h2 className="font-semibold">A community network that works together</h2></div><p className="mt-2 text-sm leading-6 text-blue-900/80">Schools help young people prepare. Community partners help them stay supported. Employers open doors. Hire US brings those efforts together around each participant's goals.</p></section>
  </div></main>;
}
