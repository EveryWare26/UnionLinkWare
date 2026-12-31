import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, Plane, Hotel, ShieldCheck } from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { decideTravelChangeRequest } from "@/app/travel/actions";

type TravelRequest = {
  id: string;
  change_type: "flight" | "hotel";
  requested_changes: Record<string, unknown>;
  reason: string | null;
  status: string;
  created_at: string;
  decision_note: string | null;
  requester_id: string;
  traveler_user_id: string;
  assigned_approver_id: string | null;
};

export default async function ApprovalCenterPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");

  const [{ data: permission, error: permissionError }, { data: rows, error: requestError }] = await Promise.all([
    supabase.from("organization_permissions").select("id")
      .eq("organization_id", membership.organization_id).eq("user_id", user.id)
      .eq("permission_key", "travel.approve").maybeSingle(),
    supabase.from("travel_change_requests")
      .select("id,change_type,requested_changes,reason,status,created_at,decision_note,requester_id,traveler_user_id,assigned_approver_id")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }).limit(100),
  ]);
  if (permissionError) throw new Error("Unable to verify approval permissions.");
  if (requestError) throw new Error("Unable to load organization approval requests.");

  const requests = (rows ?? []) as TravelRequest[];
  const canApprove = Boolean(permission);
  const pending = requests.filter((request) => request.status === "pending");
  const history = requests.filter((request) => request.status !== "pending");

  return <main className="min-h-screen bg-[#081321] px-4 py-7 text-slate-100 sm:px-6 lg:px-9">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-white"><ArrowLeft size={16}/> Back to Workspace</Link>
      <header className="mt-6 rounded-[26px] border border-white/10 bg-gradient-to-br from-[#173958] via-[#102b48] to-[#0b1b2e] p-6 shadow-xl sm:p-9">
        <div className="flex items-center gap-2 text-cyan-200"><ShieldCheck size={17}/><span className="text-[10px] font-bold uppercase tracking-[.2em]">Organization governance</span></div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Approval Center</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Review organization travel-change requests, record decisions and preserve an auditable history. Decisions are limited to users with delegated travel approval permission.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs text-slate-400">Pending requests</p><p className="mt-1 text-2xl font-semibold text-white">{pending.length}</p></div>
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs text-slate-400">Completed decisions</p><p className="mt-1 text-2xl font-semibold text-white">{history.length}</p></div>
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs text-slate-400">Your approval access</p><p className="mt-1 text-lg font-semibold text-white">{canApprove ? "Authorized" : "View only"}</p></div>
        </div>
      </header>

      {!canApprove && <div className="mt-5 rounded-xl border border-amber-200/20 bg-amber-300/[.07] p-4 text-sm leading-6 text-amber-100">You can view requests visible to your organization membership, but you do not currently have the delegated <strong>travel.approve</strong> permission to record a decision. Contact your organization administrator if this access is required.</div>}

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2"><Clock3 size={17} className="text-cyan-300"/><h2 className="text-xl font-semibold text-white">Requests awaiting review</h2></div>
        {pending.length ? <div className="space-y-4">{pending.map((item) => {
          const eligible = canApprove && item.requester_id !== user.id && (!item.assigned_approver_id || item.assigned_approver_id === user.id);
          const changes = item.requested_changes || {};
          return <article key={item.id} className="rounded-2xl border border-white/10 bg-[#10243b] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">{item.change_type === "flight" ? <Plane size={19}/> : <Hotel size={19}/>}</div><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-cyan-300">{item.change_type === "flight" ? "Flight change" : "Hotel change"}</p><h3 className="mt-1 font-semibold text-white">Travel change request</h3></div></div>
              <span className="rounded-full border border-amber-200/20 bg-amber-200/[.08] px-3 py-1 text-xs font-semibold text-amber-100">Pending</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-200">{typeof changes.details === "string" ? changes.details : "Requested reservation change."}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400"><span>Preferred date: {typeof changes.preferred_date === "string" ? changes.preferred_date : "Not specified"}</span>{typeof changes.preferred_end_date === "string" && changes.preferred_end_date && <span>Return / check-out: {changes.preferred_end_date}</span>}{typeof changes.preferred_time_window === "string" && changes.preferred_time_window && <span>Time window: {changes.preferred_time_window}</span>}</div>
            {item.reason && <p className="mt-3 rounded-lg bg-slate-950/25 p-3 text-xs leading-5 text-slate-300"><strong className="text-slate-200">Reason:</strong> {item.reason}</p>}
            <p className="mt-3 text-[10px] text-slate-500">Submitted {new Date(item.created_at).toLocaleString()} · Request ID {item.id.slice(0, 8)}</p>
            {eligible ? <form action={decideTravelChangeRequest} className="mt-4 grid gap-3 rounded-xl border border-white/10 bg-slate-950/30 p-4">
              <input type="hidden" name="requestId" value={item.id}/>
              <label className="text-xs font-semibold text-slate-300">Decision<select name="decision" required defaultValue="" className="mt-2 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"><option value="" disabled>Choose a decision</option><option value="approved">Approve request</option><option value="denied">Deny request</option><option value="needs_clarification">Request clarification</option></select></label>
              <label className="text-xs font-semibold text-slate-300">Decision note <span className="font-normal text-slate-500">(required for denial or clarification)</span><textarea name="decisionNote" maxLength={1000} rows={2} placeholder="Add context for the requester" className="mt-2 w-full rounded-lg border border-white/15 bg-[#071426] p-3 text-sm text-white placeholder:text-slate-500"/></label>
              <button className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-5 py-3 text-sm font-bold text-slate-950"><CheckCircle2 size={16}/> Record decision</button>
            </form> : <p className="mt-4 rounded-lg border border-white/10 bg-white/[.03] p-3 text-xs leading-5 text-slate-400">{item.requester_id === user.id ? "You submitted this request. Separation of duties prevents you from deciding your own request." : item.assigned_approver_id && item.assigned_approver_id !== user.id ? "This request is assigned to a different designated approver." : "An authorized approver must review this request."}</p>}
          </article>;
        })}</div> : <div className="rounded-2xl border border-dashed border-white/15 bg-white/[.025] p-7 text-center"><CheckCircle2 size={25} className="mx-auto text-emerald-300"/><h3 className="mt-3 font-semibold text-white">You’re all caught up</h3><p className="mt-1 text-sm text-slate-400">There are no pending travel-change requests for this organization.</p></div>}
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-semibold text-white">Decision history</h2>
        {history.length ? <div className="mt-4 space-y-3">{history.map((item) => <article key={item.id} className="rounded-xl border border-white/10 bg-[#10243b] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-white">{item.change_type === "flight" ? "Flight change" : "Hotel change"}</p><span className="rounded-full border border-white/10 bg-white/[.05] px-3 py-1 text-xs capitalize text-slate-300">{item.status.replaceAll("_", " ")}</span></div><p className="mt-2 text-xs leading-5 text-slate-400">{typeof item.requested_changes?.details === "string" ? item.requested_changes.details : "Travel change request"} · {new Date(item.created_at).toLocaleString()}</p>{item.decision_note && <p className="mt-2 rounded-lg bg-white/[.04] p-3 text-xs leading-5 text-slate-300">{item.decision_note}</p>}</article>)}</div> : <p className="mt-3 rounded-xl border border-dashed border-white/15 p-5 text-sm text-slate-500">No completed decisions yet.</p>}
      </section>

      <div className="mt-8 rounded-xl border border-cyan-200/15 bg-cyan-300/[.05] p-4 text-xs leading-5 text-slate-300"><ShieldCheck size={16} className="mr-2 inline text-cyan-200"/>This first Approval Center connection covers existing travel-change requests only. Financial, hiring, community-funding and other approval queues will appear when their respective verified workflows are integrated. Approval records a company decision; it does not itself change an airline or hotel booking.</div>
      <footer className="mt-8 border-t border-white/[.08] py-5 text-[10px] text-slate-500">UnionLinkWare · Approval Center</footer>
    </div>
  </main>;
}
