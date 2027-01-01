import Link from "next/link";
import { ArrowLeft, BookOpen, Building2, Users, ShieldCheck, CreditCard, GraduationCap, Compass, Camera, MessageCircle, CheckCircle2, LockKeyhole, CircleHelp } from "lucide-react";

const guides = [
  { title: "Getting started", icon: BookOpen, audience: "Everyone", href: "/", steps: ["Sign in with your own account and keep credentials private.", "Choose the correct organization if you belong to more than one.", "Use the dashboard to open workspaces available to your role."] },
  { title: "Company Overview", icon: Building2, audience: "Owners and administrators", href: "/company-overview", steps: ["Review company identity, contact details, address and mission.", "Keep organization information accurate and current.", "Use Leadership & Structure to review departments and reporting relationships."] },
  { title: "People and access", icon: Users, audience: "Authorized managers", href: "/organization-admin/members", steps: ["Review active organization memberships.", "Assign only the role required for each person's responsibilities.", "Deactivate access when an organization relationship ends, following company policy."] },
  { title: "Employee onboarding", icon: GraduationCap, audience: "Managers and employees", href: "/organization-admin/onboarding", steps: ["Administrators prepare programs and required learning items.", "Assign the appropriate program to each employee.", "Employees complete required items; authorized reviewers verify items when required."] },
  { title: "Financial security", icon: CreditCard, audience: "Authorized finance staff", href: "/organization-admin/cards", steps: ["Review card display details and transactions where permitted.", "Check merchant, authorized cardholder, date, amount and status.", "Full card numbers and security codes must remain with the approved payment processor."] },
  { title: "Career Pathways", icon: GraduationCap, audience: "Students, counselors and employers", href: "/careers", steps: ["Students explore opportunities and prepare application materials.", "Employers manage opportunities and review applications through authorized workflows.", "Schools and counselors connect students with suitable training and career options."] },
  { title: "EveryWare AI", icon: MessageCircle, audience: "Everyone", steps: ["Use the assistant to help locate information and prepare supported work.", "Review proposed actions before submission.", "Sensitive actions require appropriate permissions, confirmation and approval."] },
  { title: "Travel and Smart Navigate", icon: Compass, audience: "Employees and travelers", steps: ["The planned experience connects accepted events with travel details.", "Review destinations, routes and estimated arrival information.", "Live booking, maps and travel integrations are still in development."] },
  { title: "MOMENTS and GIVE", icon: Camera, audience: "Employees and community", steps: ["MOMENTS is planned for sharing photos and videos with the intended audience.", "Check privacy, consent and audience settings before sharing.", "GIVE is planned for approved company-funded assistance and community contributions."] }
];
const safeguards = [
  "Use your own account and keep sign-in credentials private.",
  "Never enter full payment card numbers, CVVs, passwords or authentication codes into ULW.",
  "Check the organization and recipient before submitting sensitive information.",
  "Treat employee, candidate and company records as confidential.",
  "Review approvals and confirmations carefully before accepting an action.",
  "Report unexpected access or suspicious activity to your organization administrator."
];

export default function UserGuidePage() {
  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white px-5 py-6 md:px-10"><div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={17}/> Back to Workspace</Link>
      <div className="mt-7 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><BookOpen size={24}/></div><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">UnionLinkWare help center</p><h1 className="text-2xl font-semibold md:text-3xl">User Guide & Tutorials</h1></div></div>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">A practical guide to the ULW workspace, organization tools, employee workflows and platform safeguards.</p>
      <p className="mt-2 text-xs font-semibold tracking-[.14em] text-blue-700">Connecting Companies to Communities.</p>
    </div></header>
    <div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex items-start gap-3"><CircleHelp className="mt-0.5 shrink-0 text-blue-700" size={20}/><div><h2 className="font-semibold text-blue-950">Feature availability</h2><p className="mt-1 text-sm leading-6 text-blue-900">This guide explains how UnionLinkWare workspaces and workflows are designed to be used. Available actions depend on your organization’s setup, your account permissions and any required provider connections. If a tool or action is not enabled in your workspace, it is not available to use yet. Payment-card details must be handled through approved, secure provider integrations.</p></div></div></section>
      <section className="mt-8 grid gap-4 sm:grid-cols-2">{guides.map(({title,icon:Icon,audience,steps,href},index)=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={19}/></div><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Guide {String(index+1).padStart(2,"0")}</p><h2 className="font-semibold">{title}</h2></div></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">{audience}</span></div>
        <ol className="mt-5 space-y-3">{steps.map((step,i)=><li key={step} className="flex gap-3 text-sm leading-6 text-slate-600"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-50 text-[10px] font-semibold text-blue-700">{i+1}</span><span>{step}</span></li>)}</ol>
        {href&&<Link href={href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900">Open workspace →</Link>}
      </article>)}</section>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><LockKeyhole size={19}/></div><div><h2 className="font-semibold">Account and information safeguards</h2><p className="mt-1 text-xs text-slate-500">Good practices for every ULW user.</p></div></div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">{safeguards.map(item=><li key={item} className="flex gap-2 text-sm leading-6 text-slate-600"><CheckCircle2 size={16} className="mt-1 shrink-0 text-emerald-600"/>{item}</li>)}</ul>
      </section>
      <section className="mt-8 rounded-2xl bg-slate-950 p-6 text-white"><div className="flex items-center gap-3"><ShieldCheck className="text-blue-300" size={21}/><h2 className="font-semibold">Need help with access?</h2></div><p className="mt-2 text-sm leading-6 text-slate-300">Confirm that you selected the correct organization and contact its authorized administrator. Do not try to bypass an access restriction.</p><Link href="/" className="mt-4 inline-flex rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-slate-100">Return to dashboard</Link></section>
      <footer className="mt-10 border-t border-slate-200 py-6 text-xs text-slate-400">UnionLinkWare · Everyone. Everywhere. Connected.</footer>
    </div>
  </main>;
}
