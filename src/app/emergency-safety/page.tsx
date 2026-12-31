import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert, MapPinned, Upload, CheckCircle2, LockKeyhole, MapPin } from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { uploadEmergencyMap, addEmergencyMarker, publishEmergencyMap, createEmergencyPlan, approveEmergencyPlan } from "./actions";

const markerTypes = [
  ["exit","Emergency exit"],["evacuation_route","Evacuation route"],["fire_extinguisher","Fire extinguisher"],
  ["fire_alarm","Fire alarm"],["aed","AED"],["first_aid","First aid"],["shelter","Shelter in place"],
  ["assembly_point","Outdoor assembly point"],["hazard","Hazard area"],["other","Other resource"]
];
const emergencyTypes = [["fire","Fire"],["severe_weather","Severe weather"],["medical","Medical emergency"],["security","Security threat"],["hazardous_material","Hazardous materials"],["utility_failure","Utility failure"],["other","Other"]];
const actionTypes = [["evacuate","Evacuate"],["shelter_in_place","Shelter in place"],["avoid_area","Avoid an area"],["medical_response","Medical response"],["other","Other"]];

export default async function EmergencySafetyPage() {
  const { supabase, user, membership, requiresSelection } = await getOrganizationContext();
  if (!user) redirect("/login");
  const needsOrganization = !membership || requiresSelection;
  const isAdmin = Boolean(membership && ["owner","admin"].includes(membership.role));
  if (needsOrganization) return <main className="min-h-screen bg-slate-50 p-8"><p>Select an organization from your workspace first.</p><Link href="/">Back to workspace</Link></main>;

  const orgId = membership!.organization_id;
  const [{ data: sites }, { data: maps }, { data: plans }] = await Promise.all([
    supabase.from("emergency_sites").select("id,name,address").eq("organization_id",orgId).order("created_at",{ascending:false}),
    supabase.from("emergency_site_maps").select("id,site_id,title,building_name,floor_label,storage_path,content_type,status,created_by,created_at").eq("organization_id",orgId).order("created_at",{ascending:false}),
    supabase.from("emergency_response_plans").select("id,site_id,emergency_type,action_type,instructions,assembly_point,status,created_by").eq("organization_id",orgId).order("created_at",{ascending:false}),
  ]);
  const mapIds = (maps ?? []).map((map) => map.id);
  const { data: markers } = mapIds.length ? await supabase.from("emergency_map_markers")
    .select("id,map_id,label,marker_type,x_percent,y_percent,instructions").in("map_id",mapIds) : { data: [] };
  const enriched = await Promise.all((maps ?? []).map(async (map) => {
    const { data } = await supabase.storage.from("emergency-site-maps").createSignedUrl(map.storage_path, 600);
    return { ...map, signedUrl: data?.signedUrl ?? null };
  }));
  const siteName = (id: string) => sites?.find((site) => site.id === id)?.name ?? "Worksite";
  const label = (items: string[][], value: string) => items.find((item) => item[0] === value)?.[1] ?? value.replaceAll("_"," ");

  return <main className="min-h-screen bg-slate-50 text-slate-950">
    <header className="bg-[#101d3a] px-5 py-7 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/company-overview" className="inline-flex items-center gap-2 text-sm text-blue-100"><ArrowLeft size={16}/> Company Overview</Link>
        <div className="mt-6 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-500/15 text-red-200"><ShieldAlert size={27}/></span><div><p className="text-xs font-bold uppercase tracking-[.2em] text-red-200">Organization safety</p><h1 className="text-3xl font-bold">Emergency & Safety Center</h1></div></div>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-blue-100/90">Secure site maps, clearly marked safety resources, and organization-approved emergency instructions for each worksite.</p>
      </div>
    </header>
    <div className="mx-auto max-w-6xl space-y-7 px-5 py-8 md:px-10">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
        <div className="flex items-center gap-2 font-semibold"><LockKeyhole size={17}/> Emergency broadcast status: not enabled</div>
        <p className="mt-2 leading-6">This release manages site maps and approved response plans. It does not send live emergency alerts or replace 911, emergency services, fire alarms, or your organization’s official emergency procedures.</p>
      </section>
      {isAdmin && <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2"><Upload className="text-blue-700" size={20}/><h2 className="text-lg font-semibold">Upload a site map</h2></div>
        <p className="mt-2 text-sm text-slate-600">Upload a PDF or image (maximum 20 MB). New maps remain private drafts until a different owner or administrator approves them.</p>
        <form action={uploadEmergencyMap} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Site name<input required minLength={2} name="site_name" placeholder="Headquarters / Warehouse" className="mt-1 w-full rounded-xl border border-slate-300 p-3"/></label>
          <label className="text-sm font-medium">Site address<input name="address" placeholder="Street, city, state" className="mt-1 w-full rounded-xl border border-slate-300 p-3"/></label>
          <label className="text-sm font-medium">Map title<input required minLength={2} name="title" placeholder="Main building evacuation map" className="mt-1 w-full rounded-xl border border-slate-300 p-3"/></label>
          <label className="text-sm font-medium">Building<input name="building" placeholder="Building A" className="mt-1 w-full rounded-xl border border-slate-300 p-3"/></label>
          <label className="text-sm font-medium">Floor / level<input name="floor" placeholder="Ground floor / Level 2" className="mt-1 w-full rounded-xl border border-slate-300 p-3"/></label>
          <label className="text-sm font-medium">Map file<input required name="map_file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp" className="mt-1 block w-full rounded-xl border border-slate-300 p-2"/></label>
          <div className="sm:col-span-2"><button className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Upload private map</button></div>
        </form>
      </section>}
      <section className="space-y-4">
        <div><h2 className="text-xl font-semibold">Site maps & safety resources</h2><p className="mt-1 text-sm text-slate-600">Markers use percentage coordinates on the uploaded map: 0 is the left/top edge and 100 is the right/bottom edge.</p></div>
        {enriched.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No site maps have been uploaded yet.</div> : enriched.map((map) => {
          const mapMarkers = (markers ?? []).filter((marker) => marker.map_id === map.id);
          return <article key={map.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5"><div><div className="flex items-center gap-2"><MapPinned size={18} className="text-blue-700"/><h3 className="font-semibold">{map.title}</h3></div><p className="mt-1 text-xs text-slate-500">{siteName(map.site_id)} · {[map.building_name,map.floor_label].filter(Boolean).join(" · ") || "Building / floor not specified"}</p></div><span className={map.status==="published"?"rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800":"rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"}>{map.status==="published"?"Published":"Draft — administrators only"}</span></div>
            <div className="p-5">
              {map.signedUrl ? map.content_type==="application/pdf" ? <iframe title={map.title} src={map.signedUrl} className="h-[520px] w-full rounded-xl border border-slate-200"/> : <div className="relative inline-block max-w-full"><img src={map.signedUrl} alt={map.title} className="block max-h-[620px] max-w-full rounded-xl object-contain"/>{mapMarkers.map((marker)=><span key={marker.id} title={marker.label} style={{left:`${marker.x_percent}%`,top:`${marker.y_percent}%`}} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-red-600 px-2 py-1 text-[10px] font-bold text-white shadow-lg">{marker.label}</span>)}</div> : <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Private map preview unavailable. Check storage access.</p>}
              <div className="mt-4 flex flex-wrap gap-2">{mapMarkers.map((marker)=><span key={marker.id} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"><MapPin size={12} className="mr-1 inline"/>{marker.label} · {label(markerTypes,marker.marker_type)}</span>)}</div>
              {isAdmin && map.status==="draft" && <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 lg:grid-cols-2">
                <form action={addEmergencyMarker} className="grid gap-3 sm:grid-cols-2"><input type="hidden" name="map_id" value={map.id}/><label className="text-xs font-semibold">Marker label<input required name="label" placeholder="North exit" className="mt-1 w-full rounded-lg border p-2 text-sm"/></label><label className="text-xs font-semibold">Resource type<select name="marker_type" className="mt-1 w-full rounded-lg border p-2 text-sm">{markerTypes.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label className="text-xs font-semibold">X position (%)<input required type="number" min="0" max="100" step="0.1" name="x_percent" defaultValue="50" className="mt-1 w-full rounded-lg border p-2 text-sm"/></label><label className="text-xs font-semibold">Y position (%)<input required type="number" min="0" max="100" step="0.1" name="y_percent" defaultValue="50" className="mt-1 w-full rounded-lg border p-2 text-sm"/></label><label className="text-xs font-semibold sm:col-span-2">Instructions<input name="instructions" maxLength={1000} placeholder="Use this exit; proceed to the north assembly area" className="mt-1 w-full rounded-lg border p-2 text-sm"/></label><button className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white sm:col-span-2">Add map marker</button></form>
                <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900"><p className="font-semibold">Second-person publication review</p><p className="mt-2 leading-6">Check the uploaded map and every marker against the physical site. A different organization owner or administrator must publish it; the uploader cannot approve their own map.</p><form action={publishEmergencyMap} className="mt-3"><input type="hidden" name="map_id" value={map.id}/><button className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white">Approve & publish map</button></form></div>
              </div>}
            </div>
          </article>;
        })}
      </section>
      {isAdmin && <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Create an emergency response plan</h2><p className="mt-1 text-sm text-slate-600">Plans are drafts until a different owner or administrator reviews and activates them.</p>
        <form action={createEmergencyPlan} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Worksite<select required name="site_id" className="mt-1 w-full rounded-xl border p-3">{(sites??[]).map((site)=><option key={site.id} value={site.id}>{site.name}</option>)}</select></label>
          <label className="text-sm font-medium">Emergency type<select name="emergency_type" className="mt-1 w-full rounded-xl border p-3">{emergencyTypes.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <label className="text-sm font-medium">Required action<select name="action_type" className="mt-1 w-full rounded-xl border p-3">{actionTypes.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <label className="text-sm font-medium">Assembly point<input name="assembly_point" placeholder="North parking lot, marked zone A" className="mt-1 w-full rounded-xl border p-3"/></label>
          <label className="text-sm font-medium sm:col-span-2">Approved instructions<textarea required minLength={10} maxLength={3000} name="instructions" rows={4} placeholder="Describe where users should go and what actions to take. Use the organization's approved emergency procedure." className="mt-1 w-full rounded-xl border p-3"/></label>
          <button className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white sm:col-span-2">Save response plan as draft</button>
        </form>
        <div className="mt-6 space-y-3">{(plans??[]).map((plan)=><div key={plan.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{siteName(plan.site_id)} · {label(emergencyTypes,plan.emergency_type)}</p><span className="text-xs font-semibold uppercase text-slate-500">{plan.status}</span></div><p className="mt-2 text-sm text-slate-700">{plan.instructions}</p><p className="mt-1 text-xs text-slate-500">Action: {label(actionTypes,plan.action_type)}{plan.assembly_point? ` · Assembly: ${plan.assembly_point}`:""}</p>{plan.status==="draft" && plan.created_by!==user.id && <form action={approveEmergencyPlan} className="mt-3"><input type="hidden" name="plan_id" value={plan.id}/><button className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">Review & activate plan</button></form>}</div>)}</div>
      </section>}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><div className="flex items-center gap-2 font-semibold text-slate-900"><CheckCircle2 size={17} className="text-emerald-700"/> Important safety note</div><p className="mt-2 leading-6">Company administrators must verify map accuracy, accessible routes, resource locations and instructions on site. ULW map markers and plans are informational aids, not a substitute for required posted evacuation maps, alarms, drills, local codes or emergency responders. Call 911 for emergencies.</p></section>
    </div>
  </main>;
}
