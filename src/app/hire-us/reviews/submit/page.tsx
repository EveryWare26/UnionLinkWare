"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Flag, MessageSquareText, Paperclip, ShieldCheck } from "lucide-react";

export default function HireUSReviewSubmitPage() {
  const [kind, setKind] = useState("review");
  const [company, setCompany] = useState("");
  const [rating, setRating] = useState("5");
  const [category, setCategory] = useState("misleading");
  const [details, setDetails] = useState("");
  const [preview, setPreview] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const canPreview = company.trim().length > 1 && details.trim().length >= 20;

  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-3xl">
    <Link href="/hire-us/reviews" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Company reviews & reporting</Link>
    <header className="mt-8"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Hire US · Community feedback</p><h1 className="mt-2 text-3xl font-semibold">Write a review or report a concern</h1><p className="mt-3 text-sm leading-6 text-slate-600">Share relevant, honest information. Do not include private information, threats, confidential records or claims you cannot reasonably support.</p></header>

    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
      <label className="block text-sm font-semibold">What would you like to do?</label>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={()=>{setKind("review");setPreview(false);}} className={`rounded-xl border p-4 text-left ${kind==="review"?"border-blue-600 bg-blue-50":"border-slate-200"}`}><MessageSquareText size={20}/><span className="mt-2 block text-sm font-semibold">Review a company</span><span className="mt-1 block text-xs leading-5 text-slate-600">Describe your own experience with the company.</span></button>
        <button type="button" onClick={()=>{setKind("report");setPreview(false);}} className={`rounded-xl border p-4 text-left ${kind==="report"?"border-blue-600 bg-blue-50":"border-slate-200"}`}><Flag size={20}/><span className="mt-2 block text-sm font-semibold">Report content</span><span className="mt-1 block text-xs leading-5 text-slate-600">Flag a review, employer listing, benefit claim or interaction.</span></button>
      </div>

      <div className="mt-6 space-y-5">
        <div><label htmlFor="company" className="block text-sm font-semibold">Company name</label><input id="company" value={company} onChange={e=>{setCompany(e.target.value);setPreview(false);}} maxLength={120} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm" placeholder="Enter the company name"/></div>
        {kind==="review" ? <div><label htmlFor="rating" className="block text-sm font-semibold">Your overall experience</label><select id="rating" value={rating} onChange={e=>{setRating(e.target.value);setPreview(false);}} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm"><option value="5">5 — Very positive</option><option value="4">4 — Positive</option><option value="3">3 — Mixed</option><option value="2">2 — Negative</option><option value="1">1 — Very negative</option></select></div> : <div><label htmlFor="category" className="block text-sm font-semibold">Reason for report</label><select id="category" value={category} onChange={e=>{setCategory(e.target.value);setPreview(false);}} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm"><option value="misleading">Misleading or inaccurate information</option><option value="discrimination">Discriminatory or harassing content</option><option value="abuse">Vulgar, abusive or offensive content</option><option value="fraud">Fraud, impersonation or unsafe conduct</option><option value="privacy">Privacy or personal information concern</option><option value="other">Other policy concern</option></select></div>}
        <div><label htmlFor="details" className="block text-sm font-semibold">{kind==="review"?"Describe your experience":"Describe the content or conduct you are reporting"}</label><textarea id="details" value={details} onChange={e=>{setDetails(e.target.value);setPreview(false);}} maxLength={3000} rows={6} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm" placeholder="Include relevant details, dates if known, and distinguish what you personally observed from your opinions."/><p className="mt-1 text-right text-xs text-slate-500">{details.length}/3000 · At least 20 characters to preview</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><div className="flex items-center gap-2 text-sm font-semibold"><Paperclip size={17}/> Supporting information</div><p className="mt-1 text-xs leading-5 text-slate-600">If evidence attachments are enabled in a future release, only upload material you are authorized to share. Do not include sensitive personal data or confidential records.</p><p className="mt-2 text-xs font-medium text-slate-500">Attachments are not enabled in this preview.</p></div>
        <label className="flex items-start gap-3 text-xs leading-5 text-slate-600"><input type="checkbox" checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setPreview(false);}} className="mt-1" /> I confirm this submission is made in good faith, is not knowingly false, and does not disclose information I am not authorized to share.</label>
        <button type="button" disabled={!canPreview || !confirmed} onClick={()=>setPreview(true)} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">Preview submission</button>
      </div>
    </section>

    {preview && <section className="mt-6 rounded-2xl border border-blue-200 bg-white p-5"><h2 className="font-semibold">Local preview only</h2><p className="mt-1 text-sm text-slate-600">Review the information below. It has not been sent or saved.</p><div className="mt-4 space-y-2 text-sm"><p><strong>Type:</strong> {kind==="review"?"Company review":"Content report"}</p><p><strong>Company:</strong> {company}</p>{kind==="review"?<p><strong>Rating:</strong> {rating}/5</p>:<p><strong>Category:</strong> {category}</p>}<p className="whitespace-pre-wrap"><strong>Details:</strong> {details}</p></div><p className="mt-4 text-xs text-amber-800">Live submission is not connected yet. No information has left this page.</p></section>}

    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><ShieldCheck className="text-blue-700" size={20}/><h2 className="font-semibold">What happens after launch?</h2></div><p className="mt-2 text-sm leading-6 text-slate-600">Reviews and reports will be tied to authenticated accounts, protected against tampering, routed to the appropriate moderation process and handled under published privacy, retention, enforcement and appeal policies. ULW may act on platform-rule violations; it does not decide employment disputes or replace an employer's HR process.</p></section>
  </div></main>;
}
