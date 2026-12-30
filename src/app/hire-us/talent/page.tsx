import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, GraduationCap, LockKeyhole, Sparkles, Video } from "lucide-react";

const sections = [
  ["Skills & strengths", "Show practical skills, projects, certifications, volunteer work and what you are good at."],
  ["Interests & goals", "Tell employers what fields interest you and what kind of opportunity you want to explore."],
  ["Work readiness", "Highlight availability, preferred schedule, transportation considerations and training interests."],
  ["Your introduction", "Prepare a resume and optional short video introduction to help employers get to know you."]
];

export default function HireUsTalentPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-4xl">
    <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
    <div className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-9"><div className="text-xs font-semibold uppercase tracking-widest text-blue-300">Hire US · Talent pathway</div><h1 className="mt-3 text-3xl font-semibold">Your skills can take you places.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Build a profile that shows who you are, what you can do and where you want to go. You do not need a four-year degree to have talent, ambition or a future.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/careers" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore current openings <ArrowRight size={16}/></Link><Link href="/hire-us/referrals" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Student referral & consent <ArrowRight size={16}/></Link></div></div>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold">Your Hire US talent profile</h2><p className="mt-2 text-sm leading-6 text-slate-600">The planned profile is reusable across participating employers. You control what you submit, and your private details are shared only with authorized hiring teams when you apply or consent to a referral.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{sections.map(([title,detail])=><article key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p></article>)}</div></section>
    <section className="mt-6 grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><GraduationCap className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold">No degree required</h3><p className="mt-1 text-xs leading-5 text-slate-500">Show skills and potential, not just education.</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><Video className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold">Resume + video</h3><p className="mt-1 text-xs leading-5 text-slate-500">Optional introduction video alongside your resume.</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><LockKeyhole className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold">Private by default</h3><p className="mt-1 text-xs leading-5 text-slate-500">No public exposure of contact or application details.</p></div>
    </section>
    <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 font-semibold text-amber-950"><BadgeCheck size={18}/> Profile creation is not enabled yet</div><p className="mt-2 text-sm leading-6 text-amber-900/80">This is the design foundation. Profile submission, resume/video upload, referrals and employer matching will be activated only after private storage, consent, age safeguards and applicant access controls are implemented.</p></section>
  </div></main>;
}