"use client";

import { useState } from "react";
import { submitPartnerRequest } from "./actions";

export default function PartnerRequestForm() {
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const [done,setDone] = useState(false);
  async function submit(formData: FormData) {
    setBusy(true); setMessage("");
    try {
      const result = await submitPartnerRequest(formData);
      setMessage(result.message); setDone(result.ok);
    } catch {
      setMessage("We couldn't submit your request. Please try again.");
    } finally { setBusy(false); }
  }
  const field = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
  return <form action={submit} className="space-y-5">
    <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true"><label>Company fax<input name="company_fax" tabIndex={-1} autoComplete="off"/></label></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold">Company name <span className="text-red-600">*</span><input className={field} name="company_name" required minLength={2} maxLength={180} autoComplete="organization" placeholder="Your company"/></label>
      <label className="text-sm font-semibold">Contact name <span className="text-red-600">*</span><input className={field} name="contact_name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Primary contact"/></label>
      <label className="text-sm font-semibold">Work email <span className="text-red-600">*</span><input className={field} name="contact_email" type="email" required maxLength={320} autoComplete="email" placeholder="you@company.com"/></label>
      <label className="text-sm font-semibold">Phone number<input className={field} name="contact_phone" type="tel" maxLength={40} autoComplete="tel" placeholder="(555) 555-5555"/></label>
      <label className="text-sm font-semibold">Company website<input className={field} name="company_website" type="url" maxLength={300} placeholder="https://company.com"/></label>
      <label className="text-sm font-semibold">Industry<input className={field} name="industry" maxLength={120} placeholder="Technology, healthcare, manufacturing…"/></label>
      <label className="text-sm font-semibold">Company size<select className={field} name="company_size" defaultValue=""><option value="">Select company size</option><option>1–10 employees</option><option>11–50 employees</option><option>51–200 employees</option><option>201–1,000 employees</option><option>1,001+ employees</option></select></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">City<input className={field} name="city" maxLength={100}/></label><label className="text-sm font-semibold">State / region<input className={field} name="state_region" maxLength={100}/></label></div>
    </div>
    <label className="block text-sm font-semibold">How would your company like to partner with ULW? <span className="text-red-600">*</span><textarea className={field+" min-h-32"} name="partnership_interest" required minLength={10} maxLength={4000} placeholder="Tell us about your organization, goals, and the type of partnership you would like to explore."/></label>
    <label className="flex items-start gap-3 text-sm leading-6 text-slate-600"><input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-blue-700"/>I agree that UnionLinkWare may contact me about this partnership inquiry. <span className="text-red-600">*</span></label>
    <button disabled={busy || done} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Submitting…" : done ? "Request received" : "Submit partnership request"}</button>
    {message && <p role="status" aria-live="polite" className={`rounded-xl p-4 text-sm ${done ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{message}</p>}
    <p className="text-xs leading-5 text-slate-500">Please do not include confidential employee, customer, financial-account or other sensitive personal information in this form.</p>
  </form>;
}
