import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, CalendarCheck, GraduationCap, Handshake, Lightbulb, ShieldCheck, Target, TrendingUp } from "lucide-react";

const benefits = [
  ["Paid apprenticeships", "Earn wages while learning a trade or occupation through structured, supervised training."],
  ["Certifications & licenses", "Support for industry credentials, exam fees, required materials and continuing education."],
  ["Employer-offered education assistance", "Explore employers that independently offer support for eligible college, technical-school or career education programs."]
];

const development = [
  ["Discover strengths", "Identify interests, practical skills, values, preferred work settings and goals."],
  ["Build a career plan", "Set near-term milestones and compare employment, trades, certificates, apprenticeships or college."],
  ["Prepare to compete", "Develop a resume, practice interviews, build a portfolio and learn professional communication."],
  ["Grow on the job", "Track training, credentials, feedback, mentorship and advancement opportunities."]
];

export default function HireUSEducationPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><GraduationCap size={16}/> Hire US · Student & family center</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Build a career now. Keep learning for what comes next.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Students and parents can explore employers that invest in education, compare work-and-learn pathways and build a practical career-development plan. College can be part of the journey now, later or alongside work.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/benefits" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore employer benefits <ArrowRight size={15}/></Link><Link href="/careers" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore opportunities <ArrowRight size={15}/></Link><Link href="/hire-us/matching" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Explore career paths</Link></div>
    </section>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><BookOpen className="text-blue-700" size={22}/><h2 className="text-xl font-semibold">Discover employer-sponsored learning benefits</h2></div>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Explore hiring incentives that employers choose to offer, such as paid apprenticeships, certification support, job-related training and, where offered by an employer, tuition assistance. UnionLinkWare does not provide, fund, administer or guarantee these benefits.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{benefits.map(([title,detail])=><article key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p></article>)}</div>
      <div className="mt-5 rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-semibold">Employer-provided benefits only</h3><p className="mt-1 text-sm leading-5 text-slate-600">The employer is solely responsible for the benefit, its funding, administration, eligibility rules, limits, conditions and accuracy. Students and families should confirm current terms directly with the employer before accepting a job or enrolling in a program.</p></div>
      <p className="mt-4 text-xs leading-5 text-slate-500">The directory is planned. ULW is a discovery and information platform only; listing a benefit does not mean ULW endorses, funds or guarantees it. Employers must provide current details and official terms.</p>
    </section>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><Target className="text-blue-700" size={22}/><h2 className="text-xl font-semibold">A career-development plan that grows with the student</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">The platform should help each participant turn interests into manageable next steps, with optional support from a parent or guardian, school counselor, mentor or career coach.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{development.map(([title,detail],i)=><article key={title} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">{i+1}</span><h3 className="text-sm font-semibold">{title}</h3></div><p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p></article>)}</div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-4"><Lightbulb className="text-blue-700" size={20}/><h3 className="mt-2 text-sm font-semibold">Skill building</h3><p className="mt-1 text-xs leading-5 text-slate-600">Track skills, projects, training and credentials.</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><Handshake className="text-blue-700" size={20}/><h3 className="mt-2 text-sm font-semibold">Mentors & coaches</h3><p className="mt-1 text-xs leading-5 text-slate-600">Connect with approved mentors and career guidance.</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><TrendingUp className="text-blue-700" size={20}/><h3 className="mt-2 text-sm font-semibold">Progress milestones</h3><p className="mt-1 text-xs leading-5 text-slate-600">Review goals, completed steps and next opportunities.</p></div>
      </div>
    </section>
    <section className="mt-8 grid gap-4 md:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><CalendarCheck className="text-blue-700" size={22}/><h2 className="mt-3 font-semibold">For participating schools</h2><p className="mt-2 text-sm leading-6 text-slate-600">Provide a ready-to-present overview for career days, senior classes and parent nights, plus a guided handoff to the student and family center.</p><Link href="/hire-us/partners" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">School & partner center <ArrowRight size={15}/></Link></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><BriefcaseBusiness className="text-blue-700" size={22}/><h2 className="mt-3 font-semibold">For employers</h2><p className="mt-2 text-sm leading-6 text-slate-600">Show how your organization supports training, certifications, apprenticeships and advancement through employer-provided programs.</p><Link href="/hire-us/employers" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Employer center <ArrowRight size={15}/></Link></article>
    </section>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="font-semibold">Family choice, privacy and accurate information</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Students control their career goals and applications. Parent or guardian visibility should be age-appropriate and permission-based, with clear student privacy boundaries. School staff and mentors receive only the access authorized for their role. Education-benefit details must show their source and last verification date; eligibility decisions remain with the employer and education provider.</p></section>
    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-semibold text-amber-950">Planned experience—not yet connected to live benefit data</h2><p className="mt-2 text-sm leading-6 text-amber-900/80">Career planning content is a design foundation. Personalized plans, mentor matching, parent access controls, school presentations, employer benefit verification and tuition-program search require dedicated workflows, privacy permissions and trusted data before activation.</p></section>
  </div></main>;
}
