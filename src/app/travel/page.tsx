import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Plane, Hotel, Clock3, ShieldCheck } from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { createTravelChangeRequest, decideTravelChangeRequest } from "./actions";

type Reservation = {
  id: string;
  reservation_type: "flight" | "hotel";
  provider_name: string | null;
  booking_reference: string | null;
  itinerary: Record<string, unknown>;
};

type ChangeRequest = {
  id: string;
  change_type: "flight" | "hotel";
  requested_changes: Record<string, unknown>;
  reason: string | null;
  status: string;
  created_at: string;
  decision_note: string | null;
  requester_id: string;
  traveler_user_id: string;
};

export default async function TravelPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");

  const [{ data: reservations, error: reservationError }, { data: requests, error: requestError }] =
    await Promise.all([
      supabase.from("travel_reservations").select("id,reservation_type,provider_name,booking_reference,itinerary")
        .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
      supabase.from("travel_change_requests").select("id,change_type,requested_changes,reason,status,created_at,decision_note,requester_id,traveler_user_id")
        .eq("organization_id", membership.organization_id).order("created_at", { ascending: false })
    ]);

  if (reservationError || requestError) {
    return <main className="min-h-screen bg-slate-50 p-6"><div className="mx-auto max-w-5xl rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Travel request storage is not available yet. The database migration for this workspace must be applied before requests can be submitted.</div></main>;
  }

  const items = (reservations ?? []) as Reservation[];
  const changes = (requests ?? []) as ChangeRequest[];
  const canDecide = ["owner", "admin", "manager"].includes(membership.role);

  return <main className="min-h-screen bg-slate-50 px-5 py-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={16}/> Back to Workspace</Link>
      <header className="mt-7">
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Travel management</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Reservations & Travel Changes</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Request a change to an existing flight or hotel reservation and track the management decision.</p>
      </header>
      <section className="mt-7 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Plane size={20}/></div><div><h2 className="font-semibold text-slate-950">Request a reservation change</h2><p className="text-xs text-slate-500">Your existing booking remains unchanged while a request is pending.</p></div></div>
        {items.length ? <form action={createTravelChangeRequest} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">Existing reservation
            <select name="reservationId" required className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm">
              <option value="">Choose a reservation</option>
              {items.map((item)=><option key={item.id} value={item.id}>{item.reservation_type.toUpperCase()} · {item.provider_name || "Provider not listed"} · {item.booking_reference || item.id.slice(0,8)}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">Preferred new date
            <input type="date" name="preferredDate" required className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"/>
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">Requested timing or accommodation preferences
            <textarea name="details" required rows={3} placeholder="For example: depart after 4 PM, same route; or hotel near the meeting location with a king room." className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm"/>
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">Reason (optional)
            <input name="reason" className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-sm" placeholder="Reason for the requested change"/>
          </label>
          <div className="md:col-span-2"><button className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">Submit change request</button></div>
        </form> : <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">No existing flight or hotel reservations are connected to this organization yet. Once reservations are imported or connected through a travel provider, employees can request changes here.</div>}
      </section>
      <section className="mt-7">
        <div className="mb-4 flex items-center gap-2"><Clock3 size={18} className="text-blue-700"/><h2 className="text-lg font-semibold text-slate-950">Change request history</h2></div>
        {changes.length ? <div className="space-y-3">{changes.map((item)=><article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 font-semibold text-slate-900">{item.change_type==="flight"?<Plane size={17}/>:<Hotel size={17}/>} {item.change_type==="flight"?"Flight change":"Hotel change"}</div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{item.status.replaceAll("_"," ")}</span></div><p className="mt-3 text-sm text-slate-700">{String(item.requested_changes.details || "")}</p><p className="mt-2 text-xs text-slate-500">Requested {new Date(item.created_at).toLocaleString()}</p>{item.decision_note&&<p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{item.decision_note}</p>}{canDecide&&item.status==="pending"&&<div className="mt-4 flex flex-wrap gap-2"><form action={decideTravelChangeRequest}><input type="hidden" name="requestId" value={item.id}/><input type="hidden" name="decision" value="approved"/><button className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white">Approve request</button></form><form action={decideTravelChangeRequest}><input type="hidden" name="requestId" value={item.id}/><input type="hidden" name="decision" value="denied"/><button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">Deny</button></form><form action={decideTravelChangeRequest}><input type="hidden" name="requestId" value={item.id}/><input type="hidden" name="decision" value="needs_clarification"/><button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">Request clarification</button></form></div>}</article>)}</div>:<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No travel change requests yet.</div>}
      </section>
      <div className="mt-7 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><ShieldCheck size={17} className="shrink-0"/> This initial workflow records requests and management decisions only. It does not search live flight/hotel availability or modify bookings until a supported travel-provider integration is connected and verified.</div>
    </div>
  </main>;
}
