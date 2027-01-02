import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updatePartnerRequest } from "./actions";

const ADMIN_EMAIL = "Corealityteam@gmail.com".toLowerCase();

export default async function PartnerRequestsPage() {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) redirect("/login");
  if ((user.email ?? "").toLowerCase() !== ADMIN_EMAIL) redirect("/");
  const admin = createSupabaseAdminClient();
  const { data: requests, error } = await admin.from("partner_requests").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error("Partner requests could not be loaded.");
  return <main className="min-h-screen bg-slate-950 px-4 py-8 text-white md:px-8"><div className="mx-auto max-w-6xl">
    <a href="/" className="text-sm font-semibold text-cyan-300">← Back to ULW workspace</a>
    <div className="mt-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Platform administration · Private</p><h1 className="mt-2 text-3xl font-semibold">Partner Requests</h1><p className="mt-2 text-sm text-slate-400">Company partnership inquiries submitted through the public ULW form.</p></div><div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"><span className="text-slate-400">Total requests</span><p className="text-2xl font-semibold">{requests?.length ?? 0}</p></div></div>
    {(!requests || requests.length === 0) ? <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 text-slate-300">No partner requests have been submitted yet.</div> : <div className="mt-8 space-y-4">{requests.map((r:any)=><article key={r.id} className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{r.company_name}</h2><p className="mt-1 text-sm text-slate-300">{r.contact_name} · <a className="text-cyan-300 underline" href={`mailto:${r.contact_email}`}>{r.contact_email}</a></p><p className="mt-1 text-xs text-slate-500">{new Date(r.created_at).toLocaleString("en-US", {dateStyle:"medium",timeStyle:"short"})} · {r.city || "Location not provided"}{r.state_region ? `, ${r.state_region}` : ""}</p></div><span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200">Notification: {r.email_status}</span></div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-200">{r.partnership_interest}</p>
      <dl className="mt-4 grid gap-2 text-xs text-slate-400 sm:grid-cols-2"><div>Phone: {r.contact_phone || "—"}</div><div>Website: {r.company_website || "—"}</div><div>Industry: {r.industry || "—"}</div><div>Company size: {r.company_size || "—"}</div><div>Request ID: {r.id}</div></dl>
      <form action={updatePartnerRequest} className="mt-5 flex flex-wrap items-end gap-3 border-t border-white/10 pt-4"><input type="hidden" name="id" value={r.id}/><label className="text-xs text-slate-400">Status<select name="status" defaultValue={r.status} className="mt-1 block rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white"><option value="new">New</option><option value="reviewing">Reviewing</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></label><label className="min-w-[220px] flex-1 text-xs text-slate-400">Internal note<textarea name="internal_note" defaultValue={r.internal_note ?? ""} rows={2} className="mt-1 block w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white"/></label><button className="rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950">Save update</button></form>
    </article>)}</div>}
  </div></main>;
}
