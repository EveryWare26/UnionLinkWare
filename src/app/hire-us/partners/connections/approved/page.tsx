import Link from "next/link";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, FileText, GraduationCap, LockKeyhole, MapPin, ShieldCheck } from "lucide-react";

const employerConnections = [
  {
    company: "Example Technology Employer",
    industry: "Technology & digital operations",
    status: "Illustrative approved connection",
    shared: ["Published entry-level roles", "Apprenticeship information", "Career pathway guide"],
    opportunities: [
      { title: "IT Support Trainee", type: "Entry-level role", location: "Aurora · Example location", schedule: "Full-time · Example schedule", detail: "Introductory support role with employer-described training." },
      { title: "Network Operations Apprentice", type: "Apprenticeship", location: "Hybrid · Example location", schedule: "Employer schedule to be confirmed", detail: "Learn foundational network operations alongside an experienced team." },
    ],
    resources: ["Technology career pathway guide", "Skills and interview preparation sheet"],
  },
  {
    company: "Example Skilled Trades Employer",
    industry: "Construction & skilled trades",
    status: "Illustrative approved connection",
    shared: ["Published entry-level roles", "Apprenticeship information", "Career event announcements"],
    opportunities: [
      { title: "Electrical Apprentice — Information Session", type: "Career event", location: "Example training center", schedule: "Date to be announced", detail: "Explore training expectations, safety practices and apprenticeship pathways." },
    ],
    resources: ["Skilled trades career overview", "Apprenticeship readiness checklist"],
  },
];

export default function SchoolApprovedConnectionsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/hire-us/partners" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> School & community partners</Link>
        <section className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><GraduationCap size={17}/> Hire US · School connection center</div>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Explore opportunities shared by your connected employers.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A school can connect with multiple companies. This workspace is designed to show each employer relationship separately and display only the opportunities and resources that employer has chosen to share with the school.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">2</p><p className="mt-1 text-xs text-slate-300">Example connections</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">3</p><p className="mt-1 text-xs text-slate-300">Example opportunities</p></div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-4"><p className="text-2xl font-semibold">4</p><p className="mt-1 text-xs text-slate-300">Example resources</p></div>
          </div>
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><LockKeyhole className="mt-0.5 shrink-0 text-amber-800" size={18}/><p className="text-xs leading-5 text-amber-900"><strong>Design preview only.</strong> The companies, connection statuses, openings and resources below are fictional examples. No real school is connected, and no employer data is being retrieved or shared.</p></div>

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Your employer network</p><h2 className="mt-2 text-2xl font-semibold">Company connections</h2><p className="mt-2 text-sm leading-6 text-slate-600">Each connection has its own shared information and permission boundary.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Example data</span></div>
          <div className="mt-5 space-y-5">
            {employerConnections.map((connection) => (
              <article key={connection.company} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><Building2 size={22}/></div><div><h3 className="font-semibold">{connection.company}</h3><p className="mt-1 text-xs text-slate-500">{connection.industry}</p></div></div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{connection.status}</span>
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Information this employer chose to share</p>
                  <div className="mt-2 flex flex-wrap gap-2">{connection.shared.map((item)=><span key={item} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800">{item}</span>)}</div>
                </div>
                <div className="grid gap-6 p-5 md:grid-cols-[1.3fr_0.7fr] md:p-6">
                  <div><div className="flex items-center gap-2"><BriefcaseBusiness className="text-blue-700" size={19}/><h4 className="font-semibold">Shared opportunities</h4></div><div className="mt-3 space-y-3">{connection.opportunities.map((opportunity)=><div key={opportunity.title} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h5 className="text-sm font-semibold">{opportunity.title}</h5><span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{opportunity.type}</span></div><p className="mt-2 text-sm leading-5 text-slate-600">{opportunity.detail}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><MapPin size={13}/>{opportunity.location}</span><span className="inline-flex items-center gap-1"><CalendarDays size={13}/>{opportunity.schedule}</span></div></div>)}</div></div>
                  <aside><div className="flex items-center gap-2"><FileText className="text-blue-700" size={19}/><h4 className="font-semibold">Shared resources</h4></div><ul className="mt-3 space-y-2">{connection.resources.map((resource)=><li key={resource} className="flex gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600"><CheckCircle2 className="mt-0.5 shrink-0 text-blue-700" size={15}/>{resource}</li>)}</ul><p className="mt-4 text-xs leading-5 text-slate-500">Resource access is limited to the items listed for this individual connection.</p></aside>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={20}/><h2 className="font-semibold">Student privacy</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">Viewing employer opportunities does not share a student roster or profile. A student's application or referral is a separate action and requires opportunity-specific consent, age-appropriate guardian consent where required, and minimum-necessary data sharing.</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><LockKeyhole className="text-blue-700" size={20}/><h2 className="font-semibold">What schools cannot access</h2></div><p className="mt-3 text-sm leading-6 text-slate-600">Private employee records, HR files, payroll, company payment-card data, financial transactions, internal company resources and any employer material not explicitly granted to this school.</p></article>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Request another employer connection</h2><p className="mt-2 text-sm leading-6 text-slate-600">In the live product, an authorized school representative will be able to find a company, review its public profile, state the partnership purpose and request a specific sharing scope. The company must approve before any connection-specific access is granted.</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled className="cursor-not-allowed rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500">Find employers · Coming later</button><Link href="/hire-us/partners/connections" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">How connections work <ArrowRight size={15}/></Link></div></section>
        <p className="mt-6 text-xs leading-5 text-slate-500">School and community access is intended to be free and limited to approved, explicitly shared information. These preview cards do not represent active employer listings, verified claims, or live connection permissions.</p>
      </div>
    </main>
  );
}
