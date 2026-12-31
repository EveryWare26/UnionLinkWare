import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, CheckCircle2, Compass, GraduationCap, LockKeyhole, MapPin, ShieldCheck, Star, UserRound } from "lucide-react";

const opportunities = [
  { title: "IT Support Trainee", employer: "Example Technology Employer", type: "Entry-level role", location: "Aurora · illustrative location", detail: "An example starting point for someone interested in technology and troubleshooting." },
  { title: "Electrical Apprenticeship Information Session", employer: "Example Skilled Trades Employer", type: "Apprenticeship pathway", location: "Example training center", detail: "Explore the trade, safety expectations and apprenticeship entry requirements." },
  { title: "Warehouse Operations Internship", employer: "Example Logistics Employer", type: "Internship", location: "Example local area", detail: "Learn inventory, teamwork and day-to-day logistics operations." },
];

const checklist = [
  ["Explore interests and career pathways", "Review fields that interest you and learn what different jobs involve."],
  ["Prepare your talent profile", "Add skills, projects, goals and availability when profile tools become available."],
  ["Review opportunities carefully", "Check pay, schedule, location, age requirements and employer-provided details."],
  ["Choose whether to apply or request a referral", "You decide what to share with a specific employer for a specific opportunity."],
];

export default function StudentOpportunityDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><GraduationCap size={17}/> Hire US · Student & family workspace</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Your next step starts with exploring what is possible.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Explore local career paths, learn about employers and prepare for opportunities. You stay in control of your profile and what information is shared.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/matching" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore career pathways <ArrowRight size={15}/></Link><Link href="/hire-us/talent" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Talent profile</Link></div>
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><LockKeyhole className="mt-0.5 shrink-0 text-amber-800" size={18}/><p className="text-xs leading-5 text-amber-900"><strong>Design preview only.</strong> Sample opportunities and progress items are illustrative. This page does not access a student's records, save progress, submit applications or track real referrals.</p></div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><UserRound className="text-blue-700" size={20}/><p className="mt-3 text-sm font-semibold">Your profile</p><p className="mt-1 text-xs leading-5 text-slate-500">Private talent profile and skills overview.</p><span className="mt-3 inline-block rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">Not active</span></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><BriefcaseBusiness className="text-blue-700" size={20}/><p className="mt-3 text-sm font-semibold">Saved opportunities</p><p className="mt-1 text-xs leading-5 text-slate-500">Keep track of roles you want to explore.</p><span className="mt-3 inline-block rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">Not active</span></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><CalendarDays className="text-blue-700" size={20}/><p className="mt-3 text-sm font-semibold">Events & interviews</p><p className="mt-1 text-xs leading-5 text-slate-500">See employer events and application milestones.</p><span className="mt-3 inline-block rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">Not active</span></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpen className="text-blue-700" size={20}/><p className="mt-3 text-sm font-semibold">Learning & benefits</p><p className="mt-1 text-xs leading-5 text-slate-500">Discover employer-described training and education support.</p><span className="mt-3 inline-block rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">Directory preview</span></article>
        </section>

        <section className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Explore opportunities</p><h2 className="mt-2 text-2xl font-semibold">Examples of local career starts</h2><p className="mt-2 text-sm text-slate-600">Real listings will appear here only when published by employers and made available to the student.</p></div><Link href="/careers" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Browse published openings <ArrowRight size={15}/></Link></div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">{opportunities.map((item)=><article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between gap-2"><span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">{item.type}</span><Star size={16} className="text-slate-300"/></div><h3 className="mt-4 font-semibold">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.employer}</p><p className="mt-3 text-sm leading-6 text-slate-600">{item.detail}</p><p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13}/>{item.location}</p><p className="mt-4 text-xs text-slate-400">Fictional example · not an active vacancy</p></article>)}</div>
        </section>

        <section className="mt-9 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><CheckCircle2 className="text-blue-700" size={20}/><h2 className="font-semibold">Your career exploration checklist</h2></div><div className="mt-5 space-y-4">{checklist.map(([title,detail],i)=><div key={title} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">{i+1}</span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p></div></div>)}</div></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={20}/><h2 className="font-semibold">Privacy and control</h2></div><ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600"><li>• Your profile is private by default.</li><li>• A school-company connection does not expose your student records.</li><li>• You review exactly what is shared for each opportunity.</li><li>• Guardian authorization is included where required.</li><li>• AI suggestions support exploration; employers make their own hiring decisions.</li></ul><Link href="/hire-us/referrals" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Review referral consent safeguards <ArrowRight size={15}/></Link></article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><Compass className="text-blue-700" size={20}/><h2 className="font-semibold">For parents, guardians and counselors</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Explore career pathways together, review employer-published opportunity details and discuss training options. Students retain control over participation and personal information, subject to applicable age and guardian-consent requirements.</p><div className="mt-4 flex flex-wrap gap-3"><Link href="/hire-us/education" className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Student & family education center</Link><Link href="/hire-us/benefits" className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Employer learning benefits</Link></div></section>
        <p className="mt-6 text-xs leading-5 text-slate-500">ULW is an opportunity discovery and connection platform. Employers are responsible for their own listings, hiring decisions, compensation, training and benefit terms. ULW does not provide, fund, administer or guarantee employer benefits.</p>
      </div>
    </main>
  );
}
