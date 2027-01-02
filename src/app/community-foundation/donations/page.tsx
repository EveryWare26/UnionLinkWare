import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { pledgeFoundationDonation } from "../donation-actions";

const categoryNames: Record<string,string> = { school_supplies:"School supplies", athletic_equipment:"Athletic equipment", clothing:"Clothing & essentials", technology:"Technology", hygiene:"Hygiene products", care_packages:"Care packages", other:"Other" };

export default async function FoundationDonationsPage({searchParams}:{searchParams:Promise<{error?:string;pledged?:string}>}) {
 const params=await searchParams;
 const {createSupabaseServerClient}=await import("../../../lib/supabase/server");
 const supabase=await createSupabaseServerClient();
 const {data:requests,error}=await supabase.from("foundation_donation_requests").select("id,school_name,title,category,description,item_name,quantity_requested,quantity_received,public_city,public_region,status,created_at").in("status",["open","fulfilled"]).order("created_at",{ascending:false}).limit(100);
 const {user,membership}=await getOrganizationContext();
 const canPledge=!!user&&!!membership&&["owner","admin","manager"].includes(membership.role);
 const err:Record<string,string>={quantity:"Enter a valid quantity.",pledge:"The pledge could not be submitted. The request may be full or your company role may not permit donations.","company-role":"Sign in with an authorized company account to pledge a donation."};
 return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-950"><div className="mx-auto max-w-5xl">
  <Link href="/community-foundation" className="text-sm font-semibold text-blue-700">← Community Foundation</Link>
  <p className="mt-8 text-xs font-bold uppercase tracking-widest text-emerald-700">Community donation board</p><h1 className="mt-2 text-3xl font-bold">Help fulfill a school's request</h1>
  <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">Verified schools publish group needs. Companies can pledge physical products, ship approved donations directly to the school, and track delivery. Public visitors see the school, requested items, quantity and progress—not the private shipping address.</p>
  {params.error&&<p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{err[params.error]??"Something went wrong."}</p>}
  {params.pledged&&<p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Your company's pledge was submitted for school review.</p>}
  {error&&<p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Donation requests are temporarily unavailable.</p>}
  <div className="mt-7 grid gap-4 md:grid-cols-2">{(requests??[]).map(r=>{const remaining=Math.max(0,r.quantity_requested-r.quantity_received);const percent=Math.min(100,Math.round(r.quantity_received/r.quantity_requested*100));return <article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
   <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">{categoryNames[r.category]??"Community need"}</span><span className={r.status==="fulfilled"?"text-xs font-bold text-emerald-700":"text-xs font-bold text-blue-700"}>{r.status==="fulfilled"?"Request fulfilled":"Accepting donations"}</span></div>
   <h2 className="mt-4 text-lg font-bold">{r.title}</h2><p className="mt-1 text-sm font-semibold text-slate-700">{r.school_name}</p><p className="mt-1 text-xs text-slate-500">{[r.public_city,r.public_region].filter(Boolean).join(", ")}</p>
   <p className="mt-3 text-sm leading-6 text-slate-600">{r.description}</p><div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold">{r.item_name}</p><div className="mt-2 flex justify-between text-xs text-slate-600"><span>{r.quantity_received.toLocaleString()} received</span><span>{r.quantity_requested.toLocaleString()} requested</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500" style={{width:percent+"%"}}/></div><p className="mt-2 text-xs font-semibold text-slate-700">{percent}% fulfilled · {remaining.toLocaleString()} still needed</p></div>
   {r.status==="open"&&remaining>0&&(canPledge?<form action={pledgeFoundationDonation} className="mt-4 space-y-3 border-t pt-4"><input type="hidden" name="request_id" value={r.id}/><label className="block text-sm font-semibold">How many units can your company donate?<input type="number" name="quantity" min="1" max={remaining} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3"/></label><textarea name="message" rows={2} maxLength={1000} placeholder="Optional details, brand, size, delivery estimate…" className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"/><button className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Pledge this donation</button><p className="text-xs leading-5 text-slate-500">Pledges are subject to school approval. A pledge reserves quantity but does not count as received until the school confirms delivery.</p></form>:<Link href="/login?next=%2Fcommunity-foundation%2Fdonations" className="mt-4 inline-flex w-full justify-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Company sign in to donate</Link>)}
   {r.status==="fulfilled"&&<p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">This request is complete. Thank you to the contributing companies.</p>}
  </article>})}</div>
  {!error&&!requests?.length&&<div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><h2 className="font-semibold">No school requests are published yet</h2><p className="mt-2 text-sm text-slate-500">Verified schools can publish their first group donation request from their School Workspace.</p><Link href="/login?next=%2Fschool" className="mt-4 inline-flex rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">School sign in</Link></div>}
  <p className="mt-7 text-xs leading-5 text-slate-500">Public request cards never show the school's street address or private recipient contact. Shipping details are visible only to the verified school and the approved donor for that pledge. ULW records pledges and receipt confirmations; it does not arrange carrier pickup or guarantee product condition.</p>
 </div></main>;
}
