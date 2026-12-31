import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenCheck, CalendarDays, CheckCircle2, GraduationCap, HeartHandshake, Presentation, ShieldCheck, Users } from "lucide-react";

const agenda = [
  ["Welcome: every path has value", "Introduce Hire US as an option for students who want to work after graduation, explore a trade, earn a credential, start an apprenticeship, attend college later or combine work and education."],
  ["Discover strengths and interests", "Ask students what they enjoy, what they are good at, what they want to learn and what kind of work environment interests them."],
  ["Explore real pathways", "Show examples of entry-level jobs, paid training, apprenticeships, internships, certifications and college-connected employment."],
  ["Understand education benefits", "Explain how some employers may offer tuition reimbursement, direct tuition assistance, paid training or certification support. Emphasize that eligibility and terms vary."],
  ["Prepare for the next step", "Introduce resumes, interview practice, skill-building, mentors and personal career goals."],
  ["Safety, privacy and family support", "Explain verified employers, age-appropriate work rules, consent, private applications and how parents or guardians can support students."],
  ["Optional next steps", "Invite students and families to learn more, ask questions and decide voluntarily whether to participate."]
];

const schoolSteps = [
  "Identify a school coordinator and confirm school approval for the presentation.",
  "Choose a career-day, senior advisory, classroom or parent-night session.",
  "Share the family overview and explain that participation is voluntary.",
  "Present multiple pathways without steering students toward a particular employer or career.",
  "Direct interested families to the Hire US student and parent information center.",
  "Use the school's approved consent and safeguarding process before any student information is shared.",
  "Offer a follow-up session for questions and career-planning support."
];

export default function HireUSSchoolToolkitPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us/partners" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> School & community partners</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><Presentation size={16}/> Hire US · School presentation toolkit</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Help students and families see more possibilities.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A practical guide for schools introducing Hire US at career days, senior meetings, classroom sessions and parent or guardian nights.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/hire-us/education" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Student & family center <ArrowRight size={15}/></Link><Link href="/hire-us" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Explore Hire US</Link></div>
    </section>

    <section className="mt-8 grid gap-4 md:grid-cols-3">
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><GraduationCap className="text-blue-700" size={23}/><h2 className="mt-3 font-semibold">For students</h2><p className="mt-2 text-sm leading-6 text-slate-600">Explore options, discover strengths and decide what a successful next step looks like to you.</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><Users className="text-blue-700" size={23}/><h2 className="mt-3 font-semibold">For parents & guardians</h2><p className="mt-2 text-sm leading-6 text-slate-600">Understand work-based learning, employer education benefits, safety and ways to support informed choices.</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpenCheck className="text-blue-700" size={23}/><h2 className="mt-3 font-semibold">For school staff</h2><p className="mt-2 text-sm leading-6 text-slate-600">Use a consistent introduction and clear referral safeguards while respecting student choice.</p></article>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><Presentation className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Suggested presentation outline</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">A school can adapt this outline to a 20–30 minute session. Keep the message balanced: college is a valuable option, but it is not the only respectable route after graduation.</p>
      <div className="mt-5 space-y-4">{agenda.map(([title,detail],i)=><div key={title} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">{i+1}</span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p></div></div>)}</div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><GraduationCap className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Student handout: questions to consider</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">Students can use these prompts during the session or discuss them with a trusted adult. They do not need to have every answer today.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{["What kinds of activities or subjects interest me?","What skills do I already have, and what would I like to learn?","Would I like to earn while learning a trade or profession?","What local jobs or industries would I like to explore?","Would tuition help, certifications or paid training matter to me?","What schedule, transportation and support would help me succeed?"].map(item=><li key={item} className="rounded-xl bg-slate-50 p-4 text-sm leading-5 text-slate-700">{item}</li>)}</ul>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><HeartHandshake className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Parent & guardian overview</h2></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div><h3 className="text-sm font-semibold">What families can explore</h3><p className="mt-1 text-sm leading-6 text-slate-600">Local entry-level employment, apprenticeships, internships, career mentors, employer-paid training, tuition reimbursement and education options for the future.</p></div>
        <div><h3 className="text-sm font-semibold">What families should verify</h3><p className="mt-1 text-sm leading-6 text-slate-600">Employer identity, job duties, pay, schedule, location, age eligibility, supervision, benefit conditions and official tuition-plan details.</p></div>
        <div><h3 className="text-sm font-semibold">Student privacy</h3><p className="mt-1 text-sm leading-6 text-slate-600">A student's profile, resume, video and application details should remain private and be shared only with appropriate permission for a chosen opportunity.</p></div>
        <div><h3 className="text-sm font-semibold">Family involvement</h3><p className="mt-1 text-sm leading-6 text-slate-600">Parents and guardians can support planning and safety while respecting the student's voice, age, legal rights and applicable consent requirements.</p></div>
      </div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><CalendarDays className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">School rollout checklist</h2></div>
      <ol className="mt-4 space-y-3">{schoolSteps.map((step,i)=><li key={step} className="flex gap-3 text-sm leading-6 text-slate-700"><CheckCircle2 className="mt-0.5 shrink-0 text-blue-700" size={18}/><span>{step}</span></li>)}</ol>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={21}/><h2 className="font-semibold">Safeguards before student referrals</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Schools must follow their own policies and applicable laws. Hire US must verify employers, protect student information, apply age-appropriate work and permit checks, capture required consent, limit staff access and keep an auditable record of authorized referrals. A school presentation alone does not authorize sharing student records or contact information.</p></section>

    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-semibold text-amber-950">Toolkit content foundation</h2><p className="mt-2 text-sm leading-6 text-amber-900/80">This page provides the presentation outline and school guidance. Downloadable slide decks, printable handouts, school event scheduling, partner verification and student enrollment are not active yet.</p></section>
  </div></main>;
}
