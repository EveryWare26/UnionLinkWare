import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Plane, Hotel, Clock3, ShieldCheck, MapPin, Utensils, Navigation, CarFront, TrainFront, CalendarDays, Luggage, ExternalLink, Compass, Sparkles, Ticket, MapPinned } from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { createTravelChangeRequest, createDirectTravelChange, decideTravelChangeRequest, createTravelPlaceReview } from "./actions";

type Reservation = {
  id: string;
  reservation_type: "flight" | "hotel";
  provider_name: string | null;
  booking_reference: string | null;
  itinerary: Record<string, unknown>;
  traveler_user_id: string;
  created_at?: string;
};
type ChangeRequest = {
  id: string; change_type: "flight" | "hotel"; requested_changes: Record<string, unknown>;
  reason: string | null; status: string; created_at: string; decision_note: string | null;
  requester_id: string; traveler_user_id: string; assigned_approver_id: string | null;
};
const field = (data: Record<string, unknown>, ...keys: string[]) => {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return "";
};
const mapSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export default async function TravelPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const [{ data: reservations, error: reservationError }, { data: requests, error: requestError }, { data: reviews, error: reviewError }] = await Promise.all([
    supabase.from("travel_reservations").select("id,reservation_type,traveler_user_id,provider_name,booking_reference,itinerary,created_at")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("travel_change_requests").select("id,change_type,requested_changes,reason,status,created_at,decision_note,requester_id,traveler_user_id,assigned_approver_id")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("travel_place_reviews").select("id,place_type,place_name,rating,review_text,photo_path,created_at")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: false }).limit(30)
  ]);
  if (reservationError || requestError || reviewError) return <main className="min-h-screen bg-[#081321] p-6 text-white"><div className="mx-auto max-w-5xl rounded-2xl border border-amber-300/25 bg-amber-300/10 p-5 text-sm text-amber-100">Travel request storage is not available yet. The travel database migration must be applied before reservations and requests can be loaded.</div></main>;
  const items = (reservations ?? []) as Reservation[];
  const changes = (requests ?? []) as ChangeRequest[];
  const { data: travelApproval, error: travelPermissionError } = await supabase
    .from("organization_permissions").select("id")
    .eq("organization_id", membership.organization_id).eq("user_id", user.id)
    .eq("permission_key", "travel.approve").maybeSingle();
  if (travelPermissionError) throw new Error("Unable to verify travel approval permissions.");
  const { data: travelManagement, error: travelManagementError } = await supabase
    .from("organization_permissions").select("id")
    .eq("organization_id", membership.organization_id).eq("user_id", user.id)
    .eq("permission_key", "travel.manage").maybeSingle();
  if (travelManagementError) throw new Error("Unable to verify travel-management permissions.");
  const canDecide = Boolean(travelApproval);
  const canManage = Boolean(travelManagement);
  const flights = items.filter((item) => item.reservation_type === "flight");
  const hotels = items.filter((item) => item.reservation_type === "hotel");
  const requestableItems = items.filter((item) => item.traveler_user_id === user.id);
  const travelPhoto = "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=2000&q=85";
  return <main className="min-h-screen bg-[#081321] px-4 py-6 text-slate-100 sm:px-6 lg:px-9">
    <div className="mx-auto max-w-6xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-white"><ArrowLeft size={16}/> Back to Workspace</Link>
      <header className="relative mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-[#102b48] shadow-[0_24px_70px_rgba(0,0,0,.28)]">
        <img src={travelPhoto} alt="Modern city skyline at dusk, representing business travel and arriving in a new city" className="absolute inset-0 h-full w-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-r from-[#061426]/95 via-[#071a2e]/75 to-[#071a2e]/20"/>
        <div className="relative max-w-2xl px-6 py-10 sm:px-9 sm:py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-100/20 bg-slate-950/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-cyan-100 backdrop-blur"><Compass size={13}/> ULW travel & hospitality</div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Arrive ready for what’s next.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/85">From airport arrivals and city hotels to client meetings and the journey home, keep every business trip connected in one workspace.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#itinerary" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-4 py-3 text-xs font-bold text-slate-950"><CalendarDays size={15}/> View my itinerary</a>
            <a href="#discover" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white backdrop-blur"><MapPinned size={15}/> Explore nearby</a>
          </div>
        </div>
      </header>

      <section className="mt-5 grid gap-4 md:grid-cols-2">
        <article className="group relative min-h-[220px] overflow-hidden rounded-2xl border border-white/10 shadow-lg">
          <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85" alt="Business professionals collaborating around a boardroom table" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#061426]/95 via-[#061426]/25 to-transparent"/>
          <div className="absolute bottom-0 p-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-200">Meet with purpose</p><h2 className="mt-2 text-xl font-semibold text-white">Make the connection count.</h2><p className="mt-1 text-xs text-white/80">From boardrooms to new business opportunities.</p></div>
        </article>
        <article className="group relative min-h-[220px] overflow-hidden rounded-2xl border border-white/10 shadow-lg">
          <img src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=85" alt="Passenger aircraft departing above the clouds" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#061426]/95 via-[#061426]/15 to-transparent"/>
          <div className="absolute bottom-0 p-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-200">On the move</p><h2 className="mt-2 text-xl font-semibold text-white">Your next destination awaits.</h2><p className="mt-1 text-xs text-white/80">Keep flights, stays and schedules together.</p></div>
        </article>
      </section>

      <section id="itinerary" className="mt-8 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Your travel at a glance</p><h2 className="mt-2 text-2xl font-semibold text-white">Itinerary & reservations</h2><p className="mt-1 text-sm text-slate-400">Connected flight and hotel bookings visible to your organization role.</p></div><div className="flex gap-2 text-xs text-slate-400"><span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5">{flights.length} flights</span><span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5">{hotels.length} stays</span></div></div>
        {items.length ? <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {items.map((item) => { const data = item.itinerary || {}; const from = field(data,"from","origin","departure_city","departure"); const to = field(data,"to","destination","arrival_city","arrival"); const date = field(data,"date","departure_date","check_in","start_date"); const end = field(data,"return_date","check_out","end_date"); const time = field(data,"time","departure_time","check_in_time"); const confirmation = item.booking_reference || field(data,"confirmation","confirmation_number") || "Reference not listed"; return <article key={item.id} className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#142b46] to-[#0d1d31] p-5 shadow-[0_14px_36px_rgba(0,0,0,.18)]"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-200/10 bg-cyan-300/10 text-cyan-200">{item.reservation_type==="flight"?<Plane size={20}/>:<Hotel size={20}/>}</div><div><div className="text-[10px] font-bold uppercase tracking-[.18em] text-cyan-300">{item.reservation_type==="flight"?"Flight reservation":"Hotel reservation"}</div><h3 className="mt-1 font-semibold text-white">{item.provider_name || (item.reservation_type==="flight"?"Airline not listed":"Hotel not listed")}</h3></div></div><span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">On file</span></div><div className="mt-5 rounded-xl border border-white/[.07] bg-slate-950/20 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wider text-slate-500">{item.reservation_type==="flight"?"Route":"Stay location"}</p><p className="mt-1 text-lg font-semibold text-white">{from && to ? `${from} → ${to}` : to || from || "Details in booking"}</p></div><div className="text-right"><p className="text-[10px] uppercase tracking-wider text-slate-500">{item.reservation_type==="flight"?"Departure":"Check-in"}</p><p className="mt-1 text-sm font-semibold text-slate-200">{date || "Date not listed"}</p></div></div>{(time || end) && <p className="mt-3 text-xs text-slate-400">{time ? `Time: ${time}` : ""}{time && end ? " · " : ""}{end ? `Return / check-out: ${end}` : ""}</p>}<p className="mt-3 text-[10px] text-slate-500">Confirmation: {confirmation}</p></div><a href={mapSearch(to || from || "travel destination")} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-white"><MapPin size={14}/> View location on map <ExternalLink size={12}/></a></article>; })}
        </div> : <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[.025] p-7"><div className="flex items-center gap-3"><Luggage className="text-cyan-300" size={22}/><div><h3 className="font-semibold text-white">Your next journey starts here</h3><p className="mt-1 text-sm text-slate-400">No flight or hotel reservations are connected yet. When bookings are imported or connected, your itinerary will appear here.</p></div></div></div>}
      </section>


      <section id="travel-providers" className="mt-8 scroll-mt-24 rounded-2xl border border-cyan-200/15 bg-gradient-to-br from-[#102c49] to-[#0d1e33] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan-200/15 bg-cyan-300/10 text-cyan-200"><Plane size={20}/></div><div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Expedia Rapid partnership readiness</p>
            <h2 className="mt-1 text-xl font-semibold text-white">Prepare to connect Expedia Group</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-300">ULW is preparing for an Expedia Rapid integration. Partner approval, API credentials, implementation, and Expedia’s site review are required before live supplier search or booking can be enabled.</p>
          </div></div>
          <span className="rounded-full border border-amber-200/20 bg-amber-300/10 px-3 py-1.5 text-[10px] font-semibold text-amber-100">Partner access required</span>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs font-semibold text-white">Flights</p><p className="mt-1 text-xs leading-5 text-slate-400">Retrieve itineraries and discover eligible change options through Expedia’s flight Manage Booking API.</p><p className="mt-3 text-[10px] font-semibold text-amber-200">Not connected</p></div>
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs font-semibold text-white">Hotels</p><p className="mt-1 text-xs leading-5 text-slate-400">Lodging shopping, booking, payment and Manage Booking capabilities require their own implementation and approval.</p><p className="mt-3 text-[10px] font-semibold text-amber-200">Not connected</p></div>
          <div className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><p className="text-xs font-semibold text-white">Company-card payments</p><p className="mt-1 text-xs leading-5 text-slate-400">Direct charging is not enabled. Payment support must be confirmed for each Expedia flow; ULW will not collect or store card credentials.</p><p className="mt-3 text-[10px] font-semibold text-amber-200">Live charges disabled</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="https://partner.expediagroup.com/en-us/join-us/rapid-api" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-4 py-3 text-xs font-bold text-slate-950">Apply for Expedia Rapid <ExternalLink size={13}/></a>
          <a href="https://developers.expediagroup.com/rapid/setup" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.05] px-4 py-3 text-xs font-semibold text-white">Review developer requirements <ExternalLink size={13}/></a>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-slate-500">ULW has not connected to Expedia yet. Never enter API keys or shared secrets into this page or a browser form. Once Expedia approves the partnership, credentials belong in server-side environment secrets and the integration must pass test-environment and site-review requirements.</p>
      </section>

      <section className="mt-9">
        <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Your city, at a glance</p><h2 className="mt-2 text-2xl font-semibold text-white">Explore the area around you</h2><p className="mt-1 text-sm text-slate-400">Open the map to explore nearby business districts, hotels, restaurants, airports and transit connections.</p></div>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#10243b] shadow-[0_18px_48px_rgba(0,0,0,.25)]">
          <iframe title="Explore nearby business travel locations on Google Maps" src="https://maps.google.com/maps?q=business%20districts%20hotels%20restaurants%20and%20transit&output=embed" className="h-[320px] w-full border-0 sm:h-[390px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4"><div className="flex items-center gap-2 text-xs text-slate-300"><MapPinned size={16} className="text-cyan-300"/> Explore businesses and services around a selected destination</div><a href="https://www.google.com/maps/search/?api=1&query=business+districts+hotels+restaurants+transit+near+me" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20">Open interactive map <ExternalLink size={13}/></a></div>
        </div>
      </section>

      <section id="discover" className="mt-9 scroll-mt-24">
        <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Explore your destination</p><h2 className="mt-2 text-2xl font-semibold text-white">Discover places & get around</h2><p className="mt-1 text-sm text-slate-400">Open live local results and directions in your preferred maps or mobility app.</p></div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <a href={mapSearch("restaurants near me")} target="_blank" rel="noreferrer" className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#17324f] to-[#0e2035] p-5 transition hover:-translate-y-1 hover:border-amber-200/30"><div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-300/10 text-amber-200"><Utensils size={20}/></div><h3 className="mt-4 font-semibold text-white">Restaurants nearby</h3><p className="mt-2 text-xs leading-5 text-slate-400">Find local dining, ratings, photos, hours and directions.</p><img src="https://www.niccolohotels.com/NiccoloHotels/media/TheMurrayHK/dining/800x990/Garden-Lounge_800x990.jpg" alt="Upscale fine-dining plate of seared steak and butter-poached lobster with rich sauce" className="mt-4 h-36 w-full rounded-xl object-cover"/><span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-amber-200">Explore on Google Maps <ExternalLink size={12}/></span></a>
          <a href={mapSearch("hotels near me")} target="_blank" rel="noreferrer" className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#17324f] to-[#0e2035] p-5 transition hover:-translate-y-1 hover:border-cyan-200/30"><div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><Hotel size={20}/></div><h3 className="mt-4 font-semibold text-white">Hotels & stays</h3><p className="mt-2 text-xs leading-5 text-slate-400">Compare nearby properties, guest reviews, photos and current rates.</p><img src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" alt="Upscale hotel room with a beautiful view" className="mt-4 h-36 w-full rounded-xl object-cover"/><span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200">Explore stays <ExternalLink size={12}/></span></a>
          <a href="https://www.google.com/maps/dir/?api=1&travelmode=driving" target="_blank" rel="noreferrer" className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#17324f] to-[#0e2035] p-5 transition hover:-translate-y-1 hover:border-blue-200/30"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-300/10 text-blue-200"><Navigation size={20}/></div><h3 className="mt-4 font-semibold text-white">Directions & navigation</h3><p className="mt-2 text-xs leading-5 text-slate-400">Plan a route, compare travel modes and open turn-by-turn navigation.</p><span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-200">Open directions <ExternalLink size={12}/></span></a>
          <a href="https://www.google.com/maps/dir/?api=1&travelmode=transit" target="_blank" rel="noreferrer" className="group rounded-2xl border border-white/10 bg-gradient-to-br from-[#17324f] to-[#0e2035] p-5 transition hover:-translate-y-1 hover:border-emerald-200/30"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200"><TrainFront size={20}/></div><h3 className="mt-4 font-semibold text-white">Public transportation</h3><p className="mt-2 text-xs leading-5 text-slate-400">Check available transit routes, schedules and fares for your trip.</p><span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-200">Explore transit <ExternalLink size={12}/></span></a>
        </div>
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#0e2035] p-5">
          <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-300/10 text-violet-200"><CarFront size={20}/></div><div><h3 className="font-semibold text-white">Compare your ride options</h3><p className="mt-1 text-xs text-slate-400">Open the provider to enter your pickup and destination and view its current quote.</p></div></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a href="https://m.uber.com/ul/" target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.035] px-4 py-3 hover:border-white/25"><div><p className="text-sm font-semibold text-white">Uber</p><p className="mt-1 text-[11px] text-slate-400">Live ride options & upfront fare</p></div><ExternalLink size={15} className="text-cyan-300"/></a>
            <a href="https://www.lyft.com/rider" target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.035] px-4 py-3 hover:border-white/25"><div><p className="text-sm font-semibold text-white">Lyft</p><p className="mt-1 text-[11px] text-slate-400">Current ride types & fare estimate</p></div><ExternalLink size={15} className="text-pink-300"/></a>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-slate-500">Prices, availability and ETAs vary by pickup, destination, time and demand. ULW does not yet retrieve live Uber, Lyft or transit fares directly; the provider displays its current quote.</p>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-[#10243b] p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-300/10 text-amber-200"><Sparkles size={18}/></div><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Shared travel experiences</p><h2 className="mt-1 text-xl font-semibold text-white">Photos & traveler reviews</h2><p className="mt-1 text-sm text-slate-400">Share a favorite meal, hotel room or helpful tip with your organization.</p></div></div>
        <form action={createTravelPlaceReview} className="mt-5 grid gap-3 md:grid-cols-2" encType="multipart/form-data">
          <label className="text-xs font-semibold text-slate-300">Place type<select name="placeType" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"><option value="restaurant">Restaurant</option><option value="hotel">Hotel</option></select></label>
          <label className="text-xs font-semibold text-slate-300">Place name<input name="placeName" required maxLength={160} placeholder="Restaurant or hotel name" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white placeholder:text-slate-500"/></label>
          <label className="text-xs font-semibold text-slate-300">Your rating<select name="rating" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"><option value="5">★★★★★ — Excellent</option><option value="4">★★★★ — Very good</option><option value="3">★★★ — Good</option><option value="2">★★ — Fair</option><option value="1">★ — Poor</option></select></label>
          <label className="text-xs font-semibold text-slate-300">Add a photo (optional)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2.5 text-xs text-slate-300"/></label>
          <label className="text-xs font-semibold text-slate-300 md:col-span-2">Your review<textarea name="reviewText" required minLength={5} maxLength={2000} rows={3} placeholder="What should another ULW traveler know?" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm text-white placeholder:text-slate-500"/></label>
          <div className="md:col-span-2"><button className="rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-5 py-3 text-sm font-bold text-slate-950">Share photo & review</button><p className="mt-2 text-[10px] text-slate-500">Photos must be JPG, PNG or WebP, up to 8 MB. Reviews are shared with active members of this organization.</p></div>
        </form>
        <div className="mt-6 grid gap-3 md:grid-cols-2">{(reviews ?? []).map((review:any)=><article key={review.id} className="rounded-xl border border-white/10 bg-slate-950/25 p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold text-white">{review.place_name}</p><p className="mt-1 text-[10px] uppercase tracking-wider text-cyan-300">{review.place_type}</p></div><span className="text-amber-300" aria-label={review.rating+" out of 5 stars"}>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</span></div><p className="mt-3 text-sm leading-6 text-slate-300">{review.review_text}</p>{review.photo_path && <p className="mt-2 text-[10px] text-slate-500">Photo attached to this review</p>}<p className="mt-3 text-[10px] text-slate-500">{new Date(review.created_at).toLocaleDateString()}</p></article>)}</div>
      </section>

      <section className="mt-9 rounded-2xl border border-cyan-200/15 bg-gradient-to-r from-[#102c49] to-[#0d1e33] p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><Sparkles size={19}/></div><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-300">Travel support</p><h2 className="mt-1 text-lg font-semibold text-white">Need to change a flight or hotel?</h2><p className="mt-1 text-sm leading-6 text-slate-300">Submit a request for an existing reservation. Your designated company approver can review and record a decision.</p></div></div>
        {requestableItems.length ? <form action={createTravelChangeRequest} className="mt-5 grid gap-3 md:grid-cols-2">
          <label className="text-xs font-semibold text-slate-300 md:col-span-2">Your confirmed reservation<select name="reservationId" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"><option value="">Choose one of your reservations</option>{requestableItems.map((item)=><option key={item.id} value={item.id}>{item.reservation_type.toUpperCase()} · {item.provider_name || "Provider not listed"} · {item.booking_reference || item.id.slice(0,8)}</option>)}</select></label>
          <label className="text-xs font-semibold text-slate-300">Preferred new departure / check-in date<input type="date" name="preferredDate" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"/></label>
          <label className="text-xs font-semibold text-slate-300">Preferred return / check-out date (optional)<input type="date" name="preferredEndDate" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"/></label>
          <label className="text-xs font-semibold text-slate-300 md:col-span-2">Preferred time window (optional)<input name="preferredTimeWindow" maxLength={160} placeholder="For example: depart after 4 PM or check in after 3 PM" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white placeholder:text-slate-500"/></label>
          <label className="text-xs font-semibold text-slate-300 md:col-span-2">Other preferences and constraints<textarea name="details" required minLength={1} maxLength={2000} rows={3} placeholder="For example: keep the same route, prefer a nonstop flight, or stay near the meeting location with a king room." className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm text-white placeholder:text-slate-500"/></label>
          <label className="text-xs font-semibold text-slate-300 md:col-span-2">Reason (optional)<input name="reason" maxLength={1000} className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white placeholder:text-slate-500" placeholder="Reason for the requested change"/></label>
          <div className="md:col-span-2"><button className="rounded-xl bg-gradient-to-r from-[#f3d38b] to-[#c89543] px-5 py-3 text-sm font-bold text-slate-950">Submit travel change request</button></div>
        </form> : <p className="mt-4 rounded-xl border border-white/10 bg-white/[.035] p-4 text-sm text-slate-400">A change request can be submitted here after one of your confirmed reservations is connected.</p>}
        {canManage && <div className="mt-6 rounded-2xl border border-amber-200/20 bg-amber-300/[.05] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-amber-200">Delegated travel management</p>
          <h3 className="mt-2 text-lg font-semibold text-white">Submit a change directly</h3>
          <p className="mt-1 text-sm leading-6 text-slate-300">Your travel.manage permission allows direct internal submission without a second company approval. Airline and hotel provider integrations are not connected, so this records the authorized submission for manual supplier follow-through; it does not change the booking.</p>
          {items.length ? <form action={createDirectTravelChange} className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-xs font-semibold text-slate-300 md:col-span-2">Organization reservation<select name="reservationId" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"><option value="">Choose a confirmed reservation</option>{items.map(item=><option key={item.id} value={item.id}>{item.reservation_type.toUpperCase()} · {item.provider_name || "Provider not listed"} · {item.booking_reference || item.id.slice(0,8)}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-300">Preferred new departure / check-in date<input type="date" name="preferredDate" required className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"/></label>
            <label className="text-xs font-semibold text-slate-300">Preferred return / check-out date<input type="date" name="preferredEndDate" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"/></label>
            <label className="text-xs font-semibold text-slate-300 md:col-span-2">Preferred time window<input name="preferredTimeWindow" maxLength={160} placeholder="For example: depart after 4 PM" className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white placeholder:text-slate-500"/></label>
            <label className="text-xs font-semibold text-slate-300 md:col-span-2">Requested change and constraints<textarea name="details" required maxLength={2000} rows={3} className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm text-white" placeholder="Describe the flight or hotel change and any required constraints."/></label>
            <label className="text-xs font-semibold text-slate-300 md:col-span-2">Reason (optional)<input name="reason" maxLength={1000} className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-3 text-sm text-white"/></label>
            <div className="md:col-span-2"><button className="rounded-xl bg-amber-200 px-5 py-3 text-sm font-bold text-slate-950">Submit authorized change</button></div>
          </form> : <p className="mt-4 text-sm text-slate-400">No confirmed organization reservations are currently available for direct management.</p>}
        </div>}
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2"><Clock3 size={17} className="text-cyan-300"/><h2 className="text-lg font-semibold text-white">Change request history</h2></div>
        {changes.length ? <div className="space-y-3">{changes.map((item)=><article key={item.id} className="rounded-2xl border border-white/10 bg-[#10243b] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 font-semibold text-white">{item.change_type==="flight"?<Plane size={17}/>:<Hotel size={17}/>} {item.change_type==="flight"?"Flight change":"Hotel change"}</div><span className="rounded-full border border-white/10 bg-white/[.06] px-3 py-1 text-xs font-semibold capitalize text-slate-200">{item.status.replaceAll("_"," ")}</span></div><p className="mt-3 text-sm text-slate-300">{String(item.requested_changes.details || "")}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400"><span>Preferred date: {String(item.requested_changes.preferred_date || "Not specified")}</span>{typeof item.requested_changes.preferred_end_date === "string" && item.requested_changes.preferred_end_date.length > 0 && <span>Return / check-out: {item.requested_changes.preferred_end_date}</span>}{typeof item.requested_changes.preferred_time_window === "string" && item.requested_changes.preferred_time_window.length > 0 && <span>Time window: {item.requested_changes.preferred_time_window}</span>}</div><p className="mt-2 text-xs text-slate-500">Requested {new Date(item.created_at).toLocaleString()}{item.assigned_approver_id ? " · Routed to the designated reporting manager" : item.status === "pending" ? " · Awaiting an authorized approver" : ""}</p>{item.decision_note&&<p className="mt-3 rounded-lg bg-white/[.05] p-3 text-sm text-slate-300">{item.decision_note}</p>}{canDecide&&item.status==="pending"&&item.requester_id!==user.id&&(!item.assigned_approver_id||item.assigned_approver_id===user.id)&&<form action={decideTravelChangeRequest} className="mt-4 grid gap-3 rounded-xl border border-white/10 bg-slate-950/30 p-3"><input type="hidden" name="requestId" value={item.id}/><label className="text-xs font-semibold text-slate-300">Decision<select name="decision" required defaultValue="" className="mt-2 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white"><option value="" disabled>Choose a decision</option><option value="approved">Approve request</option><option value="denied">Deny request</option><option value="needs_clarification">Request clarification</option></select></label><label className="text-xs font-semibold text-slate-300">Decision note<textarea name="decisionNote" maxLength={1000} rows={2} placeholder="Required when denying or requesting clarification" className="mt-2 w-full rounded-lg border border-white/15 bg-[#071426] p-3 text-sm text-white placeholder:text-slate-500"/></label><button className="justify-self-start rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white">Save decision</button></form>}</article>)}</div>:<div className="rounded-2xl border border-dashed border-white/15 bg-white/[.025] p-6 text-center text-sm text-slate-500">No travel change requests yet.</div>}
      </section>
      <div className="mt-7 flex items-start gap-3 rounded-xl border border-amber-200/15 bg-amber-300/[.06] p-4 text-xs leading-5 text-amber-100/80"><ShieldCheck size={17} className="shrink-0 text-amber-200"/> Live airline/hotel booking, direct ride fare comparison and in-app transit fare retrieval still require verified provider integrations. External map and ride links open current provider results; approval here records a company decision but does not itself modify a supplier booking.</div>
      <footer className="mt-9 border-t border-white/[.08] py-5 text-[10px] text-slate-500">UnionLinkWare Travel · Everyone. Everywhere. Connected.</footer>
    </div>
  </main>;
}
