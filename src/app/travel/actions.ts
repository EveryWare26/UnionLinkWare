"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

export async function createTravelChangeRequest(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const reservationId = String(formData.get("reservationId") || "");
  const preferredDate = String(formData.get("preferredDate") || "").trim();
  const preferredEndDate = String(formData.get("preferredEndDate") || "").trim();
  const preferredTimeWindow = String(formData.get("preferredTimeWindow") || "").trim().slice(0, 160);
  const details = String(formData.get("details") || "").trim();
  const reason = String(formData.get("reason") || "").trim().slice(0, 1000);
  const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T00:00:00Z"));
  if (!reservationId || !isValidDate(preferredDate) || !details || details.length > 2000) {
    throw new Error("Choose a reservation and a valid preferred date, then describe the requested change (up to 2,000 characters).");
  }
  if (preferredEndDate && (!isValidDate(preferredEndDate) || preferredEndDate < preferredDate)) {
    throw new Error("The return or check-out date must be valid and on or after the preferred start date.");
  }
  const { data: reservation, error: reservationError } = await supabase
    .from("travel_reservations").select("id,reservation_type,traveler_user_id")
    .eq("id", reservationId).eq("organization_id", membership.organization_id).eq("traveler_user_id", user.id).eq("status","confirmed").maybeSingle();
  if (reservationError || !reservation) throw new Error("The selected reservation could not be verified for your account.");
  const { error } = await supabase.rpc("create_travel_change_request", {
    p_reservation_id: reservation.id,
    p_requested_changes: {
      preferred_date: preferredDate,
      preferred_end_date: preferredEndDate || null,
      preferred_time_window: preferredTimeWindow || null,
      details,
    },
    p_reason: reason || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/travel");
}

export async function createDirectTravelChange(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const reservationId = String(formData.get("reservationId") || "");
  const preferredDate = String(formData.get("preferredDate") || "").trim();
  const preferredEndDate = String(formData.get("preferredEndDate") || "").trim();
  const preferredTimeWindow = String(formData.get("preferredTimeWindow") || "").trim().slice(0, 160);
  const details = String(formData.get("details") || "").trim();
  const reason = String(formData.get("reason") || "").trim().slice(0, 1000);
  const isValidDate = (value: string) => /^\\d{4}-\\d{2}-\\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T00:00:00Z"));
  if (!reservationId || !isValidDate(preferredDate) || !details || details.length > 2000) throw new Error("Choose a reservation and a valid preferred date, then describe the requested change.");
  if (preferredEndDate && (!isValidDate(preferredEndDate) || preferredEndDate < preferredDate)) throw new Error("The return or check-out date must be valid and on or after the preferred start date.");
  const { error } = await supabase.rpc("submit_direct_travel_change", {
    p_reservation_id: reservationId,
    p_requested_changes: { preferred_date: preferredDate, preferred_end_date: preferredEndDate || null, preferred_time_window: preferredTimeWindow || null, details },
    p_reason: reason || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/travel");
}

export async function decideTravelChangeRequest(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const requestId = String(formData.get("requestId") || "");
  const decision = String(formData.get("decision") || "");
  const decisionNote = String(formData.get("decisionNote") || "").trim().slice(0, 1000);
  if (!requestId || !["approved", "denied", "needs_clarification"].includes(decision)) throw new Error("Invalid travel request decision.");
  if (["denied", "needs_clarification"].includes(decision) && !decisionNote) throw new Error("Add a short explanation when denying a request or asking for clarification.");
  const { error } = await supabase.rpc("decide_travel_change_request", {
    p_request_id: requestId, p_decision: decision, p_decision_note: decisionNote || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/travel");
}

export async function createTravelPlaceReview(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const placeType = String(formData.get("placeType") || "");
  const placeName = String(formData.get("placeName") || "").trim();
  const rating = Number(formData.get("rating"));
  const reviewText = String(formData.get("reviewText") || "").trim();
  if (!["restaurant","hotel"].includes(placeType) || placeName.length < 2 || placeName.length > 160 || !Number.isInteger(rating) || rating < 1 || rating > 5 || reviewText.length < 5 || reviewText.length > 2000) {
    throw new Error("Please provide a place, a 1–5 star rating and a review.");
  }
  const photo = formData.get("photo");
  let photoPath: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 8 * 1024 * 1024 || !["image/jpeg","image/png","image/webp"].includes(photo.type)) {
      throw new Error("Photos must be JPG, PNG or WebP and no larger than 8 MB.");
    }
    const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
    photoPath = `${membership.organization_id}/${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("travel-review-photos").upload(photoPath, photo, { contentType: photo.type, upsert: false });
    if (uploadError) throw new Error("Unable to upload this photo. Please try again.");
  }
  const { error } = await supabase.from("travel_place_reviews").insert({
    organization_id: membership.organization_id,
    author_id: user.id,
    place_type: placeType,
    place_name: placeName,
    rating,
    review_text: reviewText,
    photo_path: photoPath
  });
  if (error) {
    if (photoPath) await supabase.storage.from("travel-review-photos").remove([photoPath]);
    throw new Error("Unable to save your review.");
  }
  revalidatePath("/travel");
}
