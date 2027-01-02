import Link from "next/link";
import { ArrowLeft, ArrowRight, Backpack, BookOpen, HeartHandshake, Shirt, Trophy, Utensils, Users, ShieldCheck, Building2, Store, Sparkles } from "lucide-react";

const programs = [
  { id: "essentials", number: "01", title: "Clothing & Essentials", icon: Shirt, summary: "Help students and families access clothing, shoes, coats, uniforms, backpacks, hygiene products and school supplies.", examples: ["Clothing and seasonal coats", "Shoes, uniforms and backpacks", "Hygiene and school-supply kits"] },
  { id: "athletics", number: "02", title: "Athletic Gear & Participation", icon: Trophy, summary: "Reduce barriers to school and community sports with equipment, uniforms, team supplies and participation support.", examples: ["Sports shoes and protective gear", "Team uniforms and equipment", "Registration and participation assistance"] },
  { id: "youth", number: "03", title: "Youth Opportunity & Support", icon: Users, summary: "Connect young people with supervised mentorship, leadership, recreation, career exposure and positive community engagement.", examples: ["Mentorship and leadership programs", "Career exposure and skills development", "Supervised recreation and community activities"] },
  { id: "care-packages", number: "04", title: "School & Community Care Packages", icon: Backpack, summary: "Let verified schools request group-based supplies and let companies sponsor, assemble and deliver approved care packages.", examples: ["Classroom and school supply packages", "Seasonal and student support kits", "Company-sponsored product donations"] },
  { id: "everyone-eats", number: "05", title: "Everyone Eats — Student Lunch Program", icon: Utensils, summary: "Coordinate donated meals, restaurant vouchers and eligible supplemental support so students can focus on learning, not whether lunch is available.", examples: ["Restaurant and chain meal partnerships", "School-managed meal vouchers and distribution", "Multi-school allocation and impact reporting"] }
];

const principles = [
  ["One shared platform", "Schools, companies, restaurants and approved Foundation personnel use UnionLinkWare accounts and role-aware workflows."],
  ["Independent nonprofit governance", "The Foundation is designed to maintain its own board, charitable purpose, restricted funds, financial records and oversight."],
  ["Student privacy first", "Requests are group-based. Donors do not receive student names, private records or individual eligibility details."],
  ["Human approval for funds", "EveryWare AI can help prepare requests and coordinate information, but it cannot approve charitable spending or move money."],
];

export default function CommunityFoundationPage() {
  return <main className="min-h-screen bg-[#081321] text-slate-100">
    <header className="border-b border-white/10 bg-[#0b1b2e] px-5 py-5 md:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-white"><ArrowLeft size={16}/> ULW workspace</Link>
        <span className="hidden text-xs font-semibold uppercase tracking-[.18em] text-slate-500 sm:block">Connecting Companies to Communities.</span>
      </div>
    </header>
    <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(14,116,144,.25),_transparent_55%),linear-gradient(135deg,#102b49,#081321_70%)] px-5 py-14 md:px-10 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-cyan-200"><HeartHandshake size={14}/> UnionLinkWare Community Foundation</div>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl">Stronger communities begin with showing up.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">Bringing schools, companies, restaurants and community partners together to help students and families access essentials, opportunity, athletics and meals.</p><p className="mt-4 max-w-2xl text-sm leading-6 text-cyan-100">The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p>
          <p className="mt-4 text-sm font-semibold text-amber-200">No student should have to worry about whether there will be lunch today.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#programs" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-5 py-3 text-sm font-bold text-slate-950">Explore programs <ArrowRight size={16}/></a>
            <a href="#partners" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.04] px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Become a community partner</a>\n            <Link href="/community-foundation/donations" className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/30 bg-emerald-300/10 px-5 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-300/15">Donate school supplies & equipment <ArrowRight size={16}/></Link>
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate-950/35 p-6 shadow-[0_24px_60px_rgba(0,0,0,.25)]">
          <div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200"><Sparkles size={22}/></div><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">One connected effort</p><h2 className="mt-1 text-lg font-semibold text-white">Everyone. Everywhere. Connected.</h2></div></div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[["Schools","Submit verified group needs"],["Companies","Sponsor and donate"],["Restaurants","Support student meals"],["Foundation","Review and oversee"]].map(([title,detail])=><div key={title} className="rounded-xl border border-white/[.07] bg-white/[.035] p-3"><p className="text-sm font-semibold text-white">{title}</p><p className="mt-1 text-xs leading-5 text-slate-400">{detail}</p></div>)}
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">The Foundation is designed to operate through ULW while retaining separate nonprofit governance and financial accountability.</p>
        </div>
      </div>
    </section>
    <section id="programs" className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
      <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-cyan-300">Five ways to make a difference</p><h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Community programs</h2><p className="mt-3 text-sm leading-6 text-slate-400">One coordinated Foundation, with focused programs that can grow from Colorado to communities everywhere.</p></div>
      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {programs.map(({id,number,title,icon:Icon,summary,examples})=><article key={id} id={id} className="scroll-mt-24 rounded-2xl border border-white/10 bg-gradient-to-br from-[#122b46] to-[#0b1b2e] p-5 shadow-[0_14px_35px_rgba(0,0,0,.18)]"><div className="flex items-start justify-between gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-200/10 bg-cyan-300/10 text-cyan-200"><Icon size={20}/></div><span className="text-[10px] font-bold tracking-[.2em] text-slate-600">{number}</span></div>{id === "athletics" && <img src="/images/IMG_0024_Original.jpeg" alt="Student athletes actively playing football on the field, with a ball carrier sprinting alongside a teammate" loading="lazy" className="mt-4 h-48 w-full rounded-xl object-cover"/>}<h3 className="mt-5 text-lg font-semibold text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{summary}</p><ul className="mt-4 space-y-2 text-xs leading-5 text-slate-400">{examples.map(item=><li key={item} className="flex gap-2"><span className="text-cyan-300">•</span>{item}</li>)}</ul><div className="mt-5 flex flex-wrap gap-3"><Link href="/community-foundation/donations" className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3 py-2 text-xs font-bold text-slate-950">View school requests & donate <ArrowRight size={14}/></Link>{id === "everyone-eats" && <Link href="/community-foundation/everyone-eats" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 hover:text-white">Open school meal workflow <ArrowRight size={14}/></Link>}</div></article>)}
      </div>
    </section>
    <section id="partners" className="border-y border-white/10 bg-[#0c2036] px-5 py-12 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-amber-200">A shared community network</p><h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Built for the people doing the work.</h2><p className="mt-3 text-sm leading-6 text-slate-400">Each partner has a distinct role, with access limited to the information needed to participate.</p></div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><BookOpen size={21} className="text-cyan-300"/><h3 className="mt-4 font-semibold text-white">Schools & counselors</h3><p className="mt-2 text-sm leading-6 text-slate-400">Verified school representatives coordinate group requests, meal needs, care packages and receipt confirmations.</p></article>
          <article className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><Building2 size={21} className="text-amber-200"/><h3 className="mt-4 font-semibold text-white">Companies & donors</h3><p className="mt-2 text-sm leading-6 text-slate-400">Companies can sponsor approved needs, donate products or services and follow fulfillment and impact records.</p></article>
          <article className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><Store size={21} className="text-emerald-300"/><h3 className="mt-4 font-semibold text-white">Restaurants & food partners</h3><p className="mt-2 text-sm leading-6 text-slate-400">Participating restaurants can contribute meals or vouchers and report fulfillment through controlled partner workflows.</p><Link href="/community-foundation/restaurant-partners" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 hover:text-white">Open restaurant partner portal <ArrowRight size={14}/></Link></article>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-cyan-200/15 bg-cyan-300/[.05] p-5"><h3 className="text-base font-semibold text-white">Companies: sponsor or contribute</h3><p className="mt-2 text-sm leading-6 text-slate-300">Fund an approved program need, donate new goods, provide services, sponsor a school or organize an employee volunteer effort. Start with a partnership inquiry and tell us what your company can offer.</p><Link href="/partner-with-ulw" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">Company sign-up <ArrowRight size={15}/></Link></article>
          <article className="rounded-2xl border border-amber-200/15 bg-amber-200/[.04] p-5"><h3 className="text-base font-semibold text-white">Community groups: organize support</h3><p className="mt-2 text-sm leading-6 text-slate-300">Neighborhood groups, civic organizations and volunteers can coordinate supply drives, assemble care packages, offer mentoring or connect local businesses with a program need.</p><Link href="/partner-with-ulw" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-200">Register your interest <ArrowRight size={15}/></Link></article>
          <article className="rounded-2xl border border-emerald-200/15 bg-emerald-300/[.04] p-5"><h3 className="text-base font-semibold text-white">Restaurants: help students eat</h3><p className="mt-2 text-sm leading-6 text-slate-300">Restaurants and food providers can explore donated meals, sponsored meal days, vouchers and group meal partnerships.</p><Link href="/community-foundation/restaurant-partners" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-200">Restaurant partner sign-up <ArrowRight size={15}/></Link></article>
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.035] p-5"><h3 className="text-sm font-semibold text-white">Not sure where to start?</h3><p className="mt-1 text-sm leading-6 text-slate-400">Use the company partnership form and describe your location, resources and the program you want to support. The ULW team can help route the inquiry. A submission is an expression of interest, not an approval or a donation transaction.</p><Link href="/partner-with-ulw" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">Tell us how you can help <ArrowRight size={15}/></Link></div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-cyan-300">Trust & accountability</p><h2 className="mt-2 text-2xl font-semibold text-white">Community support with clear boundaries.</h2><p className="mt-3 text-sm leading-6 text-slate-400">ULW provides the technology. The Community Foundation is intended to operate as a separate nonprofit with independent governance, charitable purposes, financial accounts and reporting. Any relationship between ULW and the Foundation must be documented and reviewed for conflicts of interest.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">{principles.map(([title,detail])=><div key={title} className="rounded-xl border border-white/10 bg-white/[.035] p-4"><div className="flex items-center gap-2 text-cyan-200"><ShieldCheck size={15}/><h3 className="text-sm font-semibold text-white">{title}</h3></div><p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p></div>)}</div>
      </div>
      <div className="mt-9 rounded-2xl border border-amber-200/15 bg-amber-200/[.045] p-5"><p className="text-xs font-semibold uppercase tracking-[.16em] text-amber-200">Important operating notice</p><p className="mt-2 text-sm leading-6 text-slate-300">This launch page describes the program model. Public fundraising, tax-deductibility claims, real donation processing, government-fund transfers, live meal voucher issuance and fulfillment are not enabled here. Those activities require the appropriate nonprofit status, registrations, partner agreements, payment controls and program-specific approvals before activation.</p></div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"><div><p className="text-sm font-semibold text-white">Ready to connect your organization?</p><p className="mt-1 text-xs text-slate-500">Already participating? Sign in to your ULW workspace to continue.</p></div><Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-cyan-300/10 px-4 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/15">Sign in to ULW <ArrowRight size={15}/></Link></div>
    </section>
    <footer className="border-t border-white/10 px-5 py-6 text-center text-xs text-slate-500">© UnionLinkWare Community Foundation · Connecting Companies to Communities.</footer>
  </main>;
}
