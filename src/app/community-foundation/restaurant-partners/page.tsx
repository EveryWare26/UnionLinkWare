"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, MapPin, Users, Utensils, Ticket, ShieldCheck, ChevronDown, Store, CircleDollarSign, ClipboardList } from "lucide-react";

const locations = [
  { name: "Downtown Community Kitchen", city: "Colorado Springs, CO", status: "Participating", meals: "240", vouchers: "80", manager: "Location manager" },
  { name: "Northside Family Grill", city: "Colorado Springs, CO", status: "Setup pending", meals: "—", vouchers: "—", manager: "Not assigned" },
  { name: "Westside Market Café", city: "Colorado Springs, CO", status: "Participating", meals: "160", vouchers: "45", manager: "Location manager" },
];

const accessRoles = [
  { role: "Corporate administrator", access: "All locations, partner settings, reports and location-manager assignments." },
  { role: "Regional manager", access: "Assigned region only; location performance and fulfillment oversight." },
  { role: "Location manager", access: "Own location only; meal fulfillment, voucher scans and local reports." },
  { role: "Fulfillment team", access: "Assigned meal or voucher fulfillment tasks; no corporate account settings." },
];

export default function RestaurantPartnersPage() {
  const [activeTab, setActiveTab] = useState("locations");
  const [showRoles, setShowRoles] = useState(false);

  return <main className="min-h-screen bg-[#081321] text-slate-100">
    <header className="border-b border-white/10 bg-[#0b1b2e] px-5 py-5 md:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/community-foundation" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-white"><ArrowLeft size={16}/> Community Foundation</Link>
        <span className="text-xs font-semibold uppercase tracking-[.18em] text-slate-500">Everyone Eats</span>
      </div>
    </header>

    <section className="border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,.18),_transparent_50%),linear-gradient(135deg,#102b49,#081321_75%)] px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-300/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-200"><Utensils size={14}/> Restaurant & chain partner portal</div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_.8fr] lg:items-end">
          <div><h1 className="max-w-3xl text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl">One partner account. Every participating location.</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300">Give restaurant groups a central place to coordinate donated meals, sponsored school support and meal vouchers—while each location sees only the work assigned to it.</p><p className="mt-4 max-w-2xl text-sm font-medium leading-6 text-emerald-200">The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p></div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-5"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-200">Account structure</p><div className="mt-4 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200"><Building2 size={21}/></div><div><p className="font-semibold text-white">Corporate partner account</p><p className="text-xs text-slate-400">Parent organization</p></div></div><div className="ml-5 mt-3 border-l border-dashed border-emerald-200/30 pl-5">{locations.map((location)=><div key={location.name} className="mb-3 flex items-center gap-2 text-xs text-slate-300"><Store size={14} className="text-emerald-300"/>{location.name}</div>)}</div><p className="mt-3 text-[11px] leading-5 text-slate-500">Corporate administrators can oversee the group. Regional and location managers receive scoped access.</p></div>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Partner workspace preview</p><h2 className="mt-2 text-2xl font-semibold text-white">Corporate partner overview</h2><p className="mt-2 text-sm text-slate-400">Illustrative sample records—not live donations, voucher balances or restaurant commitments.</p></div><span className="rounded-full border border-amber-200/20 bg-amber-200/[.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-amber-200">Prototype · Demo data</span></div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Participating locations", value: "3", note: "Across this sample group", icon: MapPin },
          { label: "Meals pledged", value: "400", note: "Illustrative commitment", icon: Utensils },
          { label: "Voucher allocation", value: "125", note: "Sample vouchers only", icon: Ticket },
          { label: "Locations needing setup", value: "1", note: "Manager assignment pending", icon: ClipboardList },
        ].map(({label,value,note,icon:Icon})=><div key={label} className="rounded-2xl border border-white/10 bg-[#10243a] p-4"><div className="flex items-center justify-between"><span className="text-xs text-slate-400">{label}</span><Icon size={16} className="text-cyan-300"/></div><p className="mt-3 text-3xl font-semibold text-white">{value}</p><p className="mt-1 text-[11px] text-slate-500">{note}</p></div>)}
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button onClick={()=>setActiveTab("locations")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab==="locations" ? "bg-cyan-300/10 text-cyan-200" : "text-slate-400 hover:bg-white/5"}`}>Locations</button>
        <button onClick={()=>setActiveTab("contributions")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${activeTab==="contributions" ? "bg-cyan-300/10 text-cyan-200" : "text-slate-400 hover:bg-white/5"}`}>Meal & voucher programs</button>
      </div>

      {activeTab === "locations" ? <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0d2035]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div><h3 className="font-semibold text-white">Participating locations</h3><p className="mt-1 text-xs text-slate-500">Location-level access remains separate from corporate controls.</p></div><MapPin size={18} className="text-cyan-300"/></div>
        <div className="divide-y divide-white/[.07]">{locations.map((location)=><div key={location.name} className="grid gap-3 px-5 py-4 sm:grid-cols-[1.3fr_1fr_.7fr_.7fr] sm:items-center"><div><p className="text-sm font-semibold text-white">{location.name}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={11}/>{location.city}</p></div><div><p className="text-[10px] uppercase tracking-wider text-slate-500">Local access</p><p className="mt-1 text-xs text-slate-300">{location.manager}</p></div><div><p className="text-[10px] uppercase tracking-wider text-slate-500">Meal pledge</p><p className="mt-1 text-sm font-semibold text-white">{location.meals}</p></div><div><p className="text-[10px] uppercase tracking-wider text-slate-500">Vouchers</p><p className="mt-1 text-sm font-semibold text-white">{location.vouchers}</p><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold ${location.status==="Participating" ? "bg-emerald-300/10 text-emerald-200" : "bg-amber-200/10 text-amber-200"}`}>{location.status}</span></div></div>)}</div>
      </div> : <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-[#0d2035] p-5"><Utensils size={20} className="text-emerald-300"/><h3 className="mt-4 font-semibold text-white">Sponsored meals</h3><Link href="/community-foundation/everyone-eats" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-200">View school request workflow <ArrowRight size={13}/></Link><p className="mt-2 text-sm leading-6 text-slate-400">Define meal types, service windows, participating schools, location capacity and fulfillment reporting. Each commitment requires Foundation review before activation.</p></article>
        <article className="rounded-2xl border border-white/10 bg-[#0d2035] p-5"><Ticket size={20} className="text-cyan-300"/><h3 className="mt-4 font-semibold text-white">Meal vouchers</h3><p className="mt-2 text-sm leading-6 text-slate-400">Configure voucher value, eligible menu or meal, expiry, redemption location and duplicate-redemption controls. Issuance remains disabled in this prototype.</p></article>
        <article className="rounded-2xl border border-white/10 bg-[#0d2035] p-5"><CircleDollarSign size={20} className="text-amber-200"/><h3 className="mt-4 font-semibold text-white">School sponsorship</h3><p className="mt-2 text-sm leading-6 text-slate-400">Review approved school or district needs and propose meal sponsorships without exposing individual student identities.</p></article>
        <article className="rounded-2xl border border-white/10 bg-[#0d2035] p-5"><ClipboardList size={20} className="text-violet-300"/><h3 className="mt-4 font-semibold text-white">Fulfillment reports</h3><p className="mt-2 text-sm leading-6 text-slate-400">Record meals prepared, vouchers redeemed, unused balances, service issues and supporting documentation.</p></article>
      </div>}

      <section className="mt-8 rounded-2xl border border-white/10 bg-[#10243a] p-5">
        <button onClick={()=>setShowRoles(!showRoles)} className="flex w-full items-center justify-between gap-3 text-left"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><Users size={19}/></div><div><h3 className="font-semibold text-white">Corporate and location access model</h3><p className="mt-1 text-xs text-slate-400">Central control with delegated, least-privilege permissions.</p></div></div><ChevronDown size={18} className={`text-slate-400 transition ${showRoles ? "rotate-180" : ""}`}/></button>
        {showRoles && <div className="mt-5 grid gap-3 md:grid-cols-2">{accessRoles.map(({role,access})=><div key={role} className="rounded-xl border border-white/[.08] bg-slate-950/25 p-4"><p className="text-sm font-semibold text-white">{role}</p><p className="mt-2 text-xs leading-5 text-slate-400">{access}</p></div>)}</div>}
      </section>

      <div className="mt-8 rounded-2xl border border-emerald-200/15 bg-emerald-200/[.04] p-5"><div className="flex items-center gap-2 text-emerald-200"><ShieldCheck size={17}/><p className="text-xs font-bold uppercase tracking-[.15em]">Controls before launch</p></div><p className="mt-2 text-sm leading-6 text-slate-300">Before live partner use, ULW must add verified corporate and location identities, invitation-based manager assignment, organization-scoped authorization, audit history, voucher security and reconciliation. This screen is a design prototype only; no restaurant account, donation, school sponsorship or voucher is created by viewing it.</p></div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"><div><p className="text-sm font-semibold text-white">Explore the Foundation programs</p><p className="mt-1 text-xs text-slate-500">Return to the Community Foundation overview.</p></div><Link href="/community-foundation" className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-cyan-300/10 px-4 py-3 text-sm font-semibold text-cyan-200">Foundation overview <ArrowUpRight size={15}/></Link></div>
    </section>
  </main>;
}
