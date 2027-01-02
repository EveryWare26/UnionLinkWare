import { redirect } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { signOut } from "./login/actions";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { selectOrganization } from "./organization-actions";
import {
  Activity, ArrowUpRight, Building2, Handshake, CalendarDays, CheckCircle2, ChevronRight, FolderOpen, HeartHandshake,
  CircleDollarSign, Command, FileText, LayoutDashboard, LifeBuoy, LockKeyhole,
  MessageSquareText, Settings2, ShieldCheck, Users, Workflow, Sparkles, Globe2, Menu
} from "lucide-react";

const nav: { label: string; icon: LucideIcon; href: string | null }[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Company Overview", icon: Building2, href: "/company-overview" },
  { label: "Company Resources Hub", icon: FolderOpen, href: "/company-resources" },
  { label: "Employee Directory", icon: Users, href: "/organization-admin/members" },
  { label: "My Organization", icon: Building2, href: "/organization-chart" },
  { label: "Healthcare & Benefits", icon: HeartHandshake, href: "/healthcare" },
  { label: "Expense Reports", icon: FileText, href: "/expense-reports" },
  { label: "Pricing & Subscription", icon: CircleDollarSign, href: "/pricing" },
  { label: "Approval Center", icon: CheckCircle2, href: "/approval-center" },
  { label: "Financial Security", icon: LockKeyhole, href: "/organization-admin/cards" },
  { label: "Reservations & Meetings", icon: CalendarDays, href: "/travel" },
  { label: "Career Pathways", icon: Workflow, href: "/careers" },
  { label: "Community Foundation", icon: HeartHandshake, href: "/community-foundation" },
  { label: "Hire US", icon: Users, href: "/hire-us" },
  { label: "User Guide & Tutorials", icon: LifeBuoy, href: "/user-guide" },
  { label: "Connected AI Applications", icon: Sparkles, href: "/settings/connected-apps" }
];

const modules = [
  {title:"Company Overview",desc:"Organization profile, structure, locations, policies and platform specifications.",icon:Building2,tag:"Organization",href:"/company-overview",tone:"blue"},
  {title:"Company Resources Hub",desc:"Company policies, employee resources, training, forms and operational guidance.",icon:FolderOpen,tag:"Resources",href:"/company-resources",tone:"gold"},
  {title:"Employee Directory",desc:"People, roles, work contact details and permission-aware profiles.",icon:Users,tag:"People",href:"/organization-admin/members",tone:"violet"},
  {title:"My Organization",desc:"See your reporting line, manager, department and HR contacts.",icon:Building2,tag:"People",href:"/organization-chart",tone:"cyan"},
  {title:"Healthcare & Benefits",desc:"Company insurance plans, benefit details, enrollment information and insurer contacts.",icon:HeartHandshake,tag:"Employee support",href:"/healthcare",tone:"emerald"},
  {title:"Expense Reports",desc:"Submit expenses and follow manager approval and HR reimbursement.",icon:FileText,tag:"Finance",href:"/expense-reports",tone:"gold"},
  {title:"Approval Center",desc:"Review pending travel changes, delegated authority and auditable decisions.",icon:CheckCircle2,tag:"Governance",href:"/approval-center",tone:"cyan"},
  {title:"Financial Security",desc:"Transaction oversight, receipts, expenses and payment controls.",icon:ShieldCheck,tag:"Finance",href:"/organization-admin/cards",tone:"emerald"},
  {title:"Reservations & Travel",desc:"Review connected reservations and submit permission-controlled flight or hotel change requests.",icon:CalendarDays,tag:"Travel",href:"/travel",tone:"blue"},
  {title:"ULW Career Pathways",desc:"Explore opportunities through a current employee’s referral and connect with employers.",icon:Workflow,tag:"Employee referral",href:"/careers",tone:"gold"},
  {title:"Hire US",desc:"Connect local employers with graduating young adults, local talent, paid work and apprenticeships.",icon:Users,tag:"Community impact",href:"/hire-us",tone:"violet"},
  {title:"UnionLinkWare Community Foundation",desc:"Coordinate school support, essentials, athletics, youth opportunity and student meals through one accountable community foundation.",icon:HeartHandshake,tag:"Community impact",href:"/community-foundation",tone:"emerald"}
];

export default async function Home() {
  const { user, memberships, membership, requiresSelection } = await getOrganizationContext();
  if (!user) redirect("/login");
  const visibleNav = user.email?.toLowerCase() === "corealityteam@gmail.com" ? [...nav, { label: "Partner Requests", icon: Handshake, href: "/partner-requests" }] : nav;
  return <main className="ulw-dashboard min-h-screen">
    <aside className="ulw-sidebar fixed inset-y-0 left-0 z-20 hidden w-[274px] flex-col px-5 py-6 lg:flex">
      <a href="/" className="brand-lockup mb-8 block rounded-2xl p-2" aria-label="UnionLinkWare dashboard">
        <img src="/unionlinkware-brand.svg" alt="UnionLinkWare — Connecting Companies to Communities" className="w-full"/>
      </a>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.22em] text-slate-500">Your workspace</div>
      <nav className="space-y-1">
        {visibleNav.map(({ label, icon: Icon, href }, i) => {
          const className = `ulw-nav-item flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${i === 0 ? "ulw-nav-active" : href ? "text-slate-300 hover:bg-white/[.06] hover:text-white" : "cursor-not-allowed text-slate-600"}`;
          const content = <><Icon size={17} aria-hidden="true"/><span>{label}</span>{i === 0 && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"/>}{!href && <span className="ml-auto text-[8px] font-bold uppercase tracking-wider text-slate-500">In development</span>}</>;
          return href ? <a key={label} href={href} className={className}>{content}</a> : <div key={label} className={className} aria-disabled="true" title="This workspace is still in development">{content}</div>;
        })}
      </nav>
      <div className="mt-auto rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-blue-950/90 via-slate-900 to-slate-950 p-4 shadow-[0_12px_40px_rgba(0,0,0,.25)]">
        <div className="flex items-center gap-2 text-cyan-200"><Sparkles size={15}/><span className="text-[11px] font-bold tracking-wider">EVERYWARE AI</span></div>
        <p className="mt-2 text-xs leading-5 text-slate-400">Your connected assistant for finding information and coordinating approved work.</p>
        <a href="#everyware-ai" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">Explore assistant <ArrowUpRight size={13}/></a>
      </div>
      <div className="mt-5 flex items-center gap-2 px-2 text-[10px] text-slate-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> Secure workspace foundation</div>
    </aside>

    <section className="lg:pl-[274px]">
      <header className="ulw-topbar sticky top-0 z-10 flex min-h-[68px] items-center justify-between gap-3 px-4 py-2 md:px-9">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
          <details className="relative shrink-0 lg:hidden">
            <summary className="ulw-ghost-button flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold [&::-webkit-details-marker]:hidden"><Menu size={16} aria-hidden="true"/><span>Menu</span></summary>
            <nav aria-label="Mobile workspace navigation" className="absolute left-0 top-full z-30 mt-2 max-h-[70vh] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/10 bg-[#0b1b2e] p-2 shadow-2xl">
              <ul className="space-y-1">
                {visibleNav.map(({ label, icon: Icon, href }) => <li key={label}>
                  {href ? <a href={href} aria-current={href === "/" ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-200 hover:bg-white/[.07]"><Icon size={17} aria-hidden="true"/><span>{label}</span></a> : <span aria-disabled="true" className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-500"><Icon size={17} aria-hidden="true"/><span>{label}</span><span className="ml-auto text-[9px] font-bold uppercase tracking-wider">In development</span></span>}
                </li>)}
              </ul>
            </nav>
          </details>
          <span className="truncate">Workspace</span><ChevronRight size={13} aria-hidden="true"/><span className="truncate font-semibold text-slate-100">Dashboard</span>
        </div>
        <div className="flex items-center gap-3"><div className="hidden max-w-48 truncate text-xs text-slate-400 sm:block">{user?.email ?? "Signed in"}</div><form action={signOut}><button className="ulw-ghost-button min-h-11 rounded-xl px-3.5 py-2 text-xs font-semibold">Sign out</button></form></div>
      </header>

      <div className="mx-auto max-w-[1450px] px-5 pb-12 pt-7 md:px-9 md:pt-10">
        <section className="ulw-hero relative overflow-hidden rounded-[28px] px-6 py-8 md:px-9 md:py-10">
          <div className="ulw-hero-orbit" aria-hidden="true"/>
          <div className="relative z-[1] flex flex-col justify-between gap-7">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-cyan-200"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]"/> Connected enterprise workspace</div>
              <h1 className="text-3xl font-semibold tracking-[-.04em] text-white md:text-[42px]">{membership?.organization_name ?? (requiresSelection ? "Select your organization" : "Your workspace")}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-[15px]">A connected command center for your people, operations and opportunities. Bring your organization’s work into one considered experience. The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p>
              <div className="mt-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-blue-200"><Globe2 size={14} className="text-amber-300"/> Connecting Companies to Communities.</div>
              <div className="mt-5"><a href="/partner-with-ulw" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:from-amber-200 hover:to-amber-300"><Building2 size={16}/> Partner with ULW <ArrowUpRight size={15}/></a></div>
            </div>
            <div className="relative min-h-[300px] w-full overflow-hidden rounded-2xl border border-white/15 shadow-[0_18px_48px_rgba(0,0,0,.32)] sm:min-h-[380px] lg:min-h-[440px]">
              <img src="/images/871914C8-9245-48E9-AC81-3DF23D8F7BDD.png" alt="UnionLinkWare executives and professionals collaborating in a boardroom, sharing leadership, mentorship and opportunity" className="absolute inset-0 h-full w-full object-cover"/>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row xl:flex-col">
              {memberships.length > 1 ? <form action={selectOrganization} className="flex flex-col gap-2 sm:flex-row xl:flex-col">
                <label className="sr-only" htmlFor="workspace-organization">Active organization</label>
                <select id="workspace-organization" name="organizationId" required defaultValue={membership?.organization_id ?? ""} className="ulw-select min-w-0 rounded-xl px-3 py-3 text-sm">
                  <option value="" disabled>Choose organization</option>{memberships.map((item) => <option key={item.organization_id} value={item.organization_id}>{item.organization_name}</option>)}
                </select>
                <button type="submit" className="ulw-gold-button rounded-xl px-4 py-3 text-sm font-bold">Switch workspace</button>
              </form> : <a href="#everyware-ai" className="ulw-gold-button inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"><Command size={16}/> Explore EveryWare AI</a>}
            </div>
          </div>
          <div className="relative z-[1] mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400"><span>People</span><span className="text-amber-300">•</span><span>Operations</span><span className="text-amber-300">•</span><span>Opportunity</span><span className="ml-auto text-slate-500">Everyone. Everywhere. Connected.</span></div>
        </section>

        {requiresSelection && <div className="mt-5 rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">Choose an organization above before opening organization-specific workspaces. Access is checked against your active membership.</div>}

        <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#102b49] to-[#0a1b30] p-4 sm:p-5">
          <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(220px,320px)]">
            <div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-amber-200">People first. Always.</div><h2 className="mt-2 text-lg font-semibold text-white">A community built on meaningful connections.</h2><p className="mt-1 text-sm leading-6 text-slate-300">A place for people, teams and organizations to move forward together. The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p></div>
            <img src="https://images.unsplash.com/photo-1758873268631-fa944fc5cad2?auto=format&fit=crop&fm=jpg&q=85&w=1200" alt="Professionals sharing ideas and collaborating" className="h-36 w-full rounded-2xl object-cover"/>
          </div>
        </section>

        <div className="mt-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><div className="text-[10px] font-bold uppercase tracking-[.22em] text-cyan-300">Explore your platform</div><h2 className="mt-2 text-xl font-semibold tracking-tight text-white md:text-2xl">A more connected way to work.</h2><p className="mt-1 text-xs text-slate-400">Purpose-built spaces for the work that moves your organization forward.</p></div>
          <a href="/company-overview" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-white">Explore Company Overview <ArrowUpRight size={14}/></a>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {modules.map(({ title, desc, icon: Icon, tag, href, tone }, index) => {
            const card = <><div className="flex items-start justify-between"><div className={`ulw-module-icon tone-${tone} grid h-11 w-11 place-items-center rounded-2xl`}><Icon size={19}/></div>{href ? <ArrowUpRight size={17} className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"/> : <span className="rounded-full border border-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-slate-500">In development</span>}</div><h3 className="mt-5 text-[15px] font-semibold tracking-tight text-white">{title}</h3><p className="mt-2 text-xs leading-[1.7] text-slate-400">{desc}</p><div className="mt-5 flex items-center justify-between border-t border-white/[.07] pt-3"><span className="text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">{tag}</span>{href && <span className="text-[10px] font-semibold text-cyan-300">Open workspace</span>}</div></>;
            return href ? <a key={title} href={href} aria-label={`Open ${title}`} className="ulw-module-card group min-w-0 rounded-2xl p-5 transition duration-200 hover:-translate-y-1">{card}</a> : <div key={title} className="ulw-module-card min-w-0 rounded-2xl p-5 opacity-75" aria-disabled="true">{card}</div>;
          })}
        </div>

        <div className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
          <section id="everyware-ai" className="ulw-ai-panel relative overflow-hidden rounded-[24px] p-6 md:p-7">
            <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full border border-cyan-300/10"/><div className="absolute -right-2 -top-8 h-40 w-40 rounded-full border border-amber-300/10"/>
            <div className="relative"><div className="flex items-center gap-2 text-cyan-200"><Sparkles size={17}/><span className="text-[10px] font-bold uppercase tracking-[.22em]">The intelligence layer</span></div><h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">EveryWare AI</h2><p className="mt-1 text-sm font-medium text-amber-200">One assistant. Connected workflows.</p><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Ask questions, locate records and prepare actions across your ULW workspace. Sensitive changes require verified permissions, confirmation and approval wherever policy requires it.</p><div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-xs text-slate-400"><Activity size={14} className="text-cyan-300"/> Assistant foundation — interactive actions are being developed.</div></div>
          </section>
          <section className="ulw-trust-panel rounded-[24px] p-6">
            <div className="flex items-center gap-2"><ShieldCheck size={17} className="text-amber-300"/><h3 className="text-sm font-semibold text-white">Built around trust</h3></div><p className="mt-2 text-xs leading-5 text-slate-400">A thoughtful foundation for connected organizations.</p>
            <ul className="mt-5 space-y-4 text-xs text-slate-300"><li className="flex gap-3"><LockKeyhole size={15} className="shrink-0 text-cyan-300"/> Role-aware access to sensitive workspaces</li><li className="flex gap-3"><FileText size={15} className="shrink-0 text-cyan-300"/> Approval and change-history foundations</li><li className="flex gap-3"><CircleDollarSign size={15} className="shrink-0 text-cyan-300"/> Payment controls and financial oversight</li><li className="flex gap-3"><Settings2 size={15} className="shrink-0 text-cyan-300"/> Organization-configurable policies</li></ul>
          </section>
        </div>
        <footer className="mt-10 flex flex-col gap-2 border-t border-white/[.08] py-6 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between"><span>© UnionLinkWare · Connecting Companies to Communities.</span><span>Everyone. Everywhere. Connected.</span></footer>
      </div>
    </section>
  </main>;
}
