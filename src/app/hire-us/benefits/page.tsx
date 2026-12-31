import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, BriefcaseBusiness, GraduationCap, Hammer, Laptop, ShieldCheck, Wrench } from "lucide-react";

const benefitTypes = [
  { title: "Paid apprenticeships", detail: "Earn wages while receiving supervised, structured training in a trade or occupation.", icon: Hammer },
  { title: "Certification & license support", detail: "Employer-paid or employer-sponsored preparation, exam fees, licenses and credentials.", icon: BadgeCheck },
  { title: "Job-related training", detail: "Structured onboarding, technical instruction, continuing education and skill development.", icon: BookOpen },
  { title: "Education assistance", detail: "Education assistance when an employer independently offers it under its own plan.", icon: GraduationCap }
];

const fields = [
  "Employer name and verified business identity",
  "Eligible jobs, departments and employee types",
  "Benefit type and what the employer actually pays for",
  "Eligibility start date, waiting period and service requirements",
  "Maximum amount, frequency, covered programs and exclusions",
  "Application steps, deadlines and official employer contact",
  "Repayment, continued-service or completion conditions",
  "Last verified date and link to the employer's official terms"
];

export default function HireUSBenefitsDirectoryPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us/education" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Student & family center</Link>
    <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><GraduationCap size={16}/> Hire US · Employer benefits directory</div>
      <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Find employers who invest in learning and career growth.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">Explore hiring incentives that participating employers choose to offer—from paid apprenticeships and certifications to job-related training and education assistance.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/careers" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">Browse job opportunities <ArrowRight size={15}/></Link><Link href="/hire-us/employers" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Employer information</Link><Link href="/hire-us/reviews" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">Company reviews & reports</Link></div>
    </section>

    <section className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 md:p-6">
      <div className="flex items-center gap-2 text-blue-900"><ShieldCheck size={21}/><h2 className="font-semibold">Important: benefits come from the employer</h2></div>
      <p className="mt-2 text-sm leading-6 text-blue-950/80">UnionLinkWare is a discovery platform only. ULW does not provide, fund, administer, approve or guarantee tuition assistance, reimbursements, training or other employer benefits. Each employer sets and administers its own program and is responsible for the accuracy of its listing. Confirm eligibility and official terms directly with the employer.</p>
    </section>

    <section className="mt-8">
      <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Explore benefit categories</p><h2 className="mt-2 text-2xl font-semibold">Different employers invest in different ways.</h2><p className="mt-2 text-sm leading-6 text-slate-600">Compare the type of support an employer advertises, then review the details for the specific job you are considering.</p></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{benefitTypes.map(({title,detail,icon:Icon})=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><Icon className="text-blue-700" size={22}/><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><BriefcaseBusiness className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">What every employer listing should tell you</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">A benefit headline is not enough. Before relying on an advertised incentive, students and families should be able to review:</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{fields.map(field=><li key={field} className="rounded-xl bg-slate-50 p-3 text-sm leading-5 text-slate-700">{field}</li>)}</ul>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="flex items-center gap-2"><Wrench className="text-blue-700" size={21}/><h2 className="text-xl font-semibold">Make benefits part of the career decision</h2></div>
      <p className="mt-2 text-sm leading-6 text-slate-600">Compare the whole opportunity: job duties, pay, schedule, location, transportation, supervision, advancement, training and employer-sponsored learning benefits. A benefit may apply only to certain roles or after a qualifying period.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><Laptop className="text-blue-700" size={20}/><h3 className="mt-2 text-sm font-semibold">Build skills on the job</h3><p className="mt-1 text-sm leading-5 text-slate-600">Look for training that builds portable skills and recognized credentials.</p></div><div className="rounded-xl bg-slate-50 p-4"><GraduationCap className="text-blue-700" size={20}/><h3 className="mt-2 text-sm font-semibold">Keep future options open</h3><p className="mt-1 text-sm leading-5 text-slate-600">Work now and continue learning, or use a job to explore future education choices.</p></div></div>
    </section>

    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Company feedback and reporting</h2><p className="mt-2 text-sm leading-6 text-slate-600">Read about how users can share good-faith company reviews and report inaccurate, misleading, abusive or discriminatory content.</p><Link href="/hire-us/reviews" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Company reviews & reporting <ArrowRight size={15}/></Link></section>

    <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-semibold text-amber-950">Employer listings are not live yet</h2><p className="mt-2 text-sm leading-6 text-amber-900/80">This directory is ready for verified employer data, but no benefit listings are being shown as active or verified today. Employer submissions, document review, approval, updates and expiration checks must be connected before students can rely on live listings.</p></section>
  </div></main>;
}
