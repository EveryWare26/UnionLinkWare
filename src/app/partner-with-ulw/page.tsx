import Link from "next/link";
import { ArrowLeft, Handshake, ShieldCheck } from "lucide-react";
import PartnerRequestForm from "./partner-request-form";

export default function PartnerWithULWPage() {
  return <main className="min-h-screen bg-[#f3f6fb] text-slate-950">
    <header className="border-b border-slate-200 bg-white px-5 py-5"><div className="mx-auto max-w-5xl"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={16}/> UnionLinkWare</Link></div></header>
    <section className="bg-slate-950 px-5 py-14 text-white md:py-20"><div className="mx-auto max-w-5xl"><div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-200"><Handshake size={15}/> Company partnerships</div><h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">Partner with ULW.</h1><p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">Connect your company with a more connected way to work, develop talent and create meaningful community impact. Tell us a little about your organization and what partnership could look like.</p></div></section>
    <section className="mx-auto grid max-w-5xl gap-8 px-5 py-10 lg:grid-cols-[.7fr_1.3fr]">
      <aside className="space-y-5"><div className="rounded-2xl border border-slate-200 bg-white p-5"><ShieldCheck className="text-blue-700" size={22}/><h2 className="mt-3 font-semibold">A thoughtful first conversation</h2><p className="mt-2 text-sm leading-6 text-slate-600">Your inquiry goes directly to the ULW partnership team. Submitting a request does not create an agreement or grant access to company or employee information.</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">What happens next?</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-600"><li>Share your company and contact details.</li><li>Tell us what kind of partnership interests you.</li><li>ULW reviews your inquiry and follows up.</li></ol></div></aside>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"><h2 className="text-xl font-semibold">Company partnership inquiry</h2><p className="mt-2 text-sm text-slate-600">Fields marked with * are required.</p><div className="mt-6"><PartnerRequestForm/></div></section>
    </section>
  </main>;
}
