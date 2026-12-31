import { redirect } from "next/navigation";
import { signOut } from "./login/actions";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { selectOrganization } from "./organization-actions";
import {
  Activity, ArrowUpRight, Building2, CalendarDays, CheckCircle2, ChevronRight, FolderOpen,
  CircleDollarSign, Command, FileText, LayoutDashboard, LifeBuoy, LockKeyhole,
  MessageSquareText, Search, Settings2, ShieldCheck, Users, Workflow
} from "lucide-react";

const nav = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Company Overview", icon: Building2, href: "/company-overview" },
  { label: "Company Resources Hub", icon: FolderOpen, href: "/company-resources" },
  { label: "Employee Directory", icon: Users, href: "/organization-admin/members" },
  { label: "Approval Center", icon: CheckCircle2, href: null },
  { label: "Financial Security", icon: LockKeyhole, href: "/organization-admin/cards" },
  { label: "Reservations & Meetings", icon: CalendarDays, href: "/travel" },
  { label: "Career Pathways", icon: Workflow, href: "/careers" },
  { label: "Hire US", icon: Users, href: "/hire-us" },
  { label: "User Guide & Tutorials", icon: LifeBuoy, href: "/user-guide" }
] as const;

const modules = [
  {title:"Company Overview",desc:"Organization profile, structure, locations, policies and platform specifications.",icon:Building2,tag:"Organization",href:"/company-overview"},
  {title:"Company Resources Hub",desc:"Company policies, employee resources, training, forms and operational guidance.",icon:FolderOpen,tag:"Resources",href:"/company-resources"},
  {title:"Employee Directory",desc:"People, roles, work contact details and permission-aware profiles.",icon:Users,tag:"People",href:"/organization-admin/members"},
  {title:"Approval Center",desc:"Review requests, delegated authority and auditable decisions.",icon:CheckCircle2,tag:"Governance",href:null},
  {title:"Financial Security",desc:"Transaction oversight, receipts, expenses and payment controls.",icon:ShieldCheck,tag:"Finance",href:"/organization-admin/cards"},
  {title:"Reservations & Travel",desc:"Review connected reservations and submit permission-controlled flight or hotel change requests.",icon:CalendarDays,tag:"Travel",href:"/travel"},
  {title:"ULW Career Pathways",desc:"Connect students, schools and employers with career opportunities.",icon:Workflow,tag:"Community",href:"/careers"},
  {title:"Hire US",desc:"Connect local employers with graduating young adults, local talent, paid work and apprenticeships.",icon:Users,tag:"Community impact",href:"/hire-us"}
];

function Metric({label,value,note,icon:Icon}:{label:string;value:string;note:string;icon:any}) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><Icon size={18} className="text-blue-600"/></div>
    <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
    <div className="mt-1 text-xs text-slate-500">{note}</div>
  </div>;
}

export default async function Home() {
  const { user, memberships, membership, requiresSelection } = await getOrganizationContext();
  if (!user) redirect("/login");
  return <main className="min-h-screen">
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      <div className="mb-9 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-700 text-white"><Command size={21}/></div><div><div className="font-bold tracking-tight">UnionLinkWare</div><div className="text-[10px] tracking-[.16em] text-slate-400">CONNECTING COMPANIES TO COMMUNITIES</div></div></div>
      <div className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Workspace</div>
      
<nav className="space-y-1">
  {nav.map(({ label, icon: Icon, href }, i) => {
    const className = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
      i === 0 ? "bg-blue-50 font-semibold text-blue-700" : href ? "text-slate-600 hover:bg-slate-50" : "cursor-not-allowed text-slate-400"
    }`;
    const content = <><Icon size={17}/>{label}{i === 0 && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600"/>}{!href && <span className="ml-auto text-[9px] font-semibold uppercase tracking-wide">Soon</span>}</>;
    return href ? <a key={label} href={href} className={className}>{content}</a> : <div key={label} className={className} aria-disabled="true" title="This workspace is still in development">{content}</div>;
  })}
</nav>

      <div className="mt-auto rounded-2xl bg-slate-900 p-4 text-white"><div className="text-xs font-semibold">EveryWare AI</div><p className="mt-2 text-xs leading-5 text-slate-300">Your connected assistant for finding information and coordinating approved work.</p><a href="#everyware-ai" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-300">Open assistant <ArrowUpRight size={13}/></a></div>
    </aside>
    <section className="lg:pl-64">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-9">
        <div className="flex items-center gap-2 text-sm text-slate-500"><span>Workspace</span><ChevronRight size={14}/><span className="font-semibold text-slate-800">Dashboard</span></div>
        <div className="flex items-center gap-3"><div className="hidden max-w-48 truncate text-xs text-slate-500 sm:block">{user?.email ?? "Signed in"}</div><form action={signOut}><button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Sign out</button></form></div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-9">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><div className="text-xs font-semibold uppercase tracking-[.2em] text-blue-700">Organization workspace</div><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{membership?.organization_name ?? (requiresSelection ? "Select your organization" : "Your workspace")}</h1><p className="mt-2 text-sm text-slate-500">A clear view of your people, operations and connected services.</p><p className="mt-2 text-xs font-semibold tracking-[.16em] text-blue-700">Everyone. Everywhere. Connected.</p></div>{memberships.length > 1 ? (
          <form action={selectOrganization} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <label className="sr-only" htmlFor="workspace-organization">Active organization</label>
            <select
              id="workspace-organization"
              name="organizationId"
              required
              defaultValue={membership?.organization_id ?? ""}
              className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
            >
              <option value="" disabled>Choose organization</option>
              {memberships.map((item) => (
                <option key={item.organization_id} value={item.organization_id}>
                  {item.organization_name}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Switch organization
            </button>
          </form>
        ) : (
          <a href="#everyware-ai" className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"><Command size={16}/> View EveryWare AI</a>
        )}</div>
        {requiresSelection && (
          <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Choose an organization above before opening organization-specific workspaces. Access is checked against your active membership.
          </div>
        )}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Workspace status" value="Foundation" note="Initial build milestone" icon={Activity}/><Metric label="Core workspaces" value="08" note="Planned platform areas" icon={LayoutDashboard}/><Metric label="Security posture" value="In setup" note="Policies and controls pending" icon={ShieldCheck}/><Metric label="Connected services" value="01" note="Supabase project configured" icon={Workflow}/></div>
        <div className="mt-9 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
          
<section>
  <div className="mb-4 flex items-center justify-between">
    <div>
      <h2 className="text-lg font-semibold">Platform workspaces</h2>
      <p className="mt-1 text-xs text-slate-500">
        Clear pathways to the core UnionLinkWare capabilities.
      </p>
    </div>
    <a href="/company-overview" className="text-xs font-semibold text-blue-700">
      View all modules
    </a>
  </div>

  <div className="grid gap-3 md:grid-cols-2">
    {modules.map(({ title, desc, icon: Icon, tag, href }) => {
      const card = <><div className="flex items-start justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={19}/></div>{href ? <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-700"/> : <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Coming soon</span>}</div><div className="mt-4 text-sm font-semibold">{title}</div><p className="mt-1.5 text-xs leading-5 text-slate-500">{desc}</p><div className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{tag}</div></>;
      return href ? <a id={title.toLowerCase().replaceAll(" ", "-")} key={title} href={href} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">{card}</a> : <div id={title.toLowerCase().replaceAll(" ", "-")} key={title} className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5" aria-disabled="true">{card}</div>;
    })}
  </div>
</section>

          <section className="space-y-4">
            <div id="everyware-ai" className="rounded-2xl bg-slate-950 p-6 text-white"><div className="flex items-center gap-2 text-blue-300"><MessageSquareText size={18}/><span className="text-xs font-semibold uppercase tracking-widest">EveryWare AI</span></div><h2 className="mt-4 text-xl font-semibold">One assistant. Connected workflows.</h2><p className="mt-1 text-xs font-semibold tracking-wider text-blue-200">Everyone. Everywhere. Connected.</p><p className="mt-2 text-sm leading-6 text-slate-300">Ask questions, locate records and prepare actions. Sensitive changes will require verified permissions, confirmation and approval where policy requires it.</p><div className="mt-5 rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-slate-400">AI workspace foundation — actions are not yet connected.</div></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><LockKeyhole size={17} className="text-blue-700"/><h3 className="text-sm font-semibold">Security by design</h3></div><ul className="mt-4 space-y-3 text-xs text-slate-600"><li className="flex gap-2"><ShieldCheck size={15} className="shrink-0 text-emerald-600"/> Role-aware access planned for sensitive records</li><li className="flex gap-2"><FileText size={15} className="shrink-0 text-emerald-600"/> Auditable approval and change history</li><li className="flex gap-2"><CircleDollarSign size={15} className="shrink-0 text-emerald-600"/> Tokenized processor-based payment handling</li><li className="flex gap-2"><Settings2 size={15} className="shrink-0 text-emerald-600"/> Organization-configurable policies</li></ul></div>
          </section>
        </div>
        <footer className="mt-10 border-t border-slate-200 py-6 text-xs text-slate-400">UnionLinkWare · Connecting Companies to Communities. <span className="float-right">Milestone 1 · Foundation</span></footer>
      </div>
    </section>
  </main>;
}
