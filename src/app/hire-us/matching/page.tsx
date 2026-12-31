import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, BriefcaseBusiness, Building2, CheckCircle2, Compass, GraduationCap, HardHat, HeartPulse, Laptop, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";

const pathways = [
  { name: "Skilled trades & construction", icon: HardHat, examples: "Pre-apprenticeship, helper roles, electrical and plumbing pathways, equipment training", signals: "Hands-on ability, safety awareness, reliability, mechanical interests" },
  { name: "Technology & digital operations", icon: Laptop, examples: "IT support trainee, device deployment, help desk, digital operations", signals: "Problem solving, curiosity, communication, technology projects" },
  { name: "Healthcare support", icon: HeartPulse, examples: "Entry-level support roles and approved training pathways", signals: "Care, communication, attention to detail, interest in helping people" },
  { name: "Logistics & transportation", icon: Truck, examples: "Warehouse operations, inventory, dispatch support and eligible training", signals: "Organization, teamwork, punctuality, practical problem solving" },
  { name: "Business & customer service", icon: BriefcaseBusiness, examples: "Retail, hospitality, office support, customer experience", signals: "Communication, service mindset, teamwork, dependability" },
  { name: "Certifications & continued learning", icon: Award, examples: "Industry credentials, paid training and employer-supported learning", signals: "Career goals, learning interests, readiness and preferred schedule" },
];

const matchInputs = [
  ["Skills & strengths", "Practical abilities, school projects, volunteering, hobbies and transferable skills."],
  ["Interests & goals", "Industries, work environments, short- and long-term goals and preferred learning style."],
  ["Readiness & availability", "Schedule, transportation considerations, certifications and training needs."],
  ["Location & access", "Preferred travel distance, worksite accessibility and remote or on-site preferences."],
];

export default function HireUSMatchingPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-6xl">
    <Link href="/hire-us" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Hire US</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><Sparkles size={15}/> Hire US · Opportunity & career matching</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Find a path that fits your potential.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A degree is not the only measure of talent. Hire US is designed to connect skills, interests and goals with local entry-level work, paid training, apprenticeships and career growth.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/talent" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Explore talent profile <ArrowRight size={15}/></Link><Link href="/careers" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Browse published jobs</Link></div>
    </section>

    <section className="mt-9">
      <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">How matching should work</p><h2 className="mt-2 text-2xl font-semibold">Look at the whole person—not just a resume.</h2><p className="mt-2 text-sm leading-6 text-slate-600">With the participant's permission, matching can consider these profile areas and explain why an opportunity may be a good fit.</p></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{matchInputs.map(([title,detail],i)=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">{i+1}</div><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-10">
      <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Career exploration map</p><h2 className="mt-2 text-2xl font-semibold">Explore industries and pathways.</h2></div><span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">Illustrative pathways</span></div>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{pathways.map(({name,icon:Icon,examples,signals})=><article key={name} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={20}/></div><h3 className="text-sm font-semibold">{name}</h3></div><p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Possible starting points</p><p className="mt-1 text-sm leading-6 text-slate-700">{examples}</p><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Skills and interests to explore</p><p className="mt-1 text-sm leading-6 text-slate-600">{signals}</p></article>)}</div>
    </section>

    <section className="mt-9 grid gap-4 lg:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><Compass className="text-blue-700" size={21}/><h2 className="font-semibold">A transparent match explanation</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">EveryWare AI may suggest opportunities and explain which stated skills, interests or preferences align. Participants can correct their profile, dismiss a suggestion or explore a different path.</p><ul className="mt-4 space-y-2 text-sm text-slate-700"><li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 text-blue-700"/> Suggestions—not automated hiring decisions</li><li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 text-blue-700"/> No ranking based on protected traits</li><li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 text-blue-700"/> Human review and employer accountability</li></ul></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="font-semibold">Safe, fair and accessible matching</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">Opportunity eligibility must be checked against role requirements, age restrictions, work authorization and applicable labor rules. Reasonable accommodations and accessible application routes should be supported.</p><p className="mt-3 text-xs leading-5 text-slate-500">For minors, only age-appropriate roles may be shown, with required work permits, supervision and guardian consent processes where applicable.</p></article>
    </section>

    <section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6"><div className="flex items-center gap-2 text-blue-800"><MapPin size={20}/><h2 className="font-semibold">Keep opportunity local</h2></div><p className="mt-2 text-sm leading-6 text-blue-900/80">When location preferences are provided, the future matching service can prioritize nearby verified employers, practical commute options and community-based training providers.</p></section>

    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 font-semibold text-amber-950"><LockKeyholeFallback/> Matching is a design foundation—not an active recommendation engine</div><p className="mt-2 text-sm leading-6 text-amber-900/80">These industry pathways are examples, not live vacancies or personalized matches. Profile-based recommendations, location matching and employer referrals will remain disabled until consent, verified employer data, eligibility rules, privacy controls and audit records are implemented.</p></section>
    <div className="mt-8 flex flex-wrap gap-3"><Link href="/hire-us/partners" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"><GraduationCap size={16}/> School & partner center</Link><Link href="/hire-us/employers" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"><Building2 size={16}/> Employer center</Link></div>
  </div></main>;
}

function LockKeyholeFallback() {
  return <ShieldCheck size={18} className="text-amber-800"/>;
}
