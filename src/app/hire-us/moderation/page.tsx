import Link from "next/link";
import { ArrowLeft, ClipboardList, FileSearch, Gavel, ShieldCheck, UserRoundX } from "lucide-react";

const areas = [
  { title: "Incoming reports", detail: "A prioritized queue for reports about company reviews, employer listings, benefit claims and user conduct.", icon: FlagIcon },
  { title: "Content decisions", detail: "Documented actions to dismiss, limit visibility, remove or restore content under the published rules.", icon: Gavel },
  { title: "Account enforcement", detail: "A permission-controlled process for warnings, temporary suspension and permanent bans.", icon: UserRoundX },
  { title: "Appeals & audit history", detail: "Review challenges, decision reasons, moderator identity, timestamps and linked evidence.", icon: ClipboardList }
];

function FlagIcon({size=20}:{size?:number}) { return <FileSearch size={size}/>; }

export default function HireUSModerationPage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/hire-us/reviews" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Company reviews & reporting</Link>
    <header className="mt-8 rounded-3xl bg-slate-950 p-7 text-white md:p-10"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-300"><ShieldCheck size={16}/> ULW platform operations</div><h1 className="mt-4 text-3xl font-semibold">Trust & Safety moderation center</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">A proposed operational workspace for authorized UnionLinkWare moderators. Employer HR teams continue to own their own listings and company information.</p></header>
    <section className="mt-8 grid gap-4 md:grid-cols-2">{areas.map(({title,detail,icon:Icon})=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><Icon size={22} className="text-blue-700"/><h2 className="mt-3 font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></article>)}</section>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2"><ClipboardList className="text-blue-700" size={21}/><h2 className="font-semibold">Moderation workspace status</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">No live report queue is connected. This page is a public design preview only, not an access-controlled or operational moderation console. No reports, user records or enforcement actions are displayed or changed here.</p><ul className="mt-4 space-y-2 text-sm text-slate-600"><li>• Access must be limited to a dedicated ULW platform moderator role—not ordinary company owner, admin, manager or employer roles.</li><li>• Evidence access must be case-scoped, logged and limited to what is necessary.</li><li>• Removal, suspension and ban actions must require server-side authorization, reason codes, audit events and safeguards against moderator abuse.</li><li>• Appeals and lawful preservation/disclosure requests need separate documented workflows and retention controls.</li></ul></section>
    <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 text-amber-950"><Gavel size={19}/><h2 className="font-semibold">No live enforcement controls</h2></div><p className="mt-2 text-sm leading-6 text-amber-900/80">The production database and authentication policies have not been changed. Do not use this page to make real moderation or account decisions until a reviewed schema, platform-moderator authorization model, evidence retention policy and tested server-side actions are in place.</p></section>
  </div></main>;
}
