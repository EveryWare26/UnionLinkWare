"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

export async function createTravelChangeRequest(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const reservationId = String(formData.get("reservationId") || "");
  const preferredDate = String(formData.get("preferredDate") || "");
  const details = String(formData.get("details") || "").trim();
  const reason = String(formData.get("reason") || "").trim();
  if (!reservationId || !preferredDate || !details) throw new Error("Choose a reservation, date, and requested change details.");
  const { data: reservation, error: reservationError } = await supabase
    .from("travel_reservations").select("id,reservation_type,traveler_user_id")
    .eq("id", reservationId).eq("organization_id", membership.organization_id).eq("traveler_user_id", user.id).eq("status","confirmed").maybeSingle();
  if (reservationError || !reservation) throw new Error("The selected reservation could not be verified for your account.");
  const { error } = await supabase.from("travel_change_requests").insert({
    organization_id: membership.organization_id,
    reservation_id: reservation.id,
    requester_id: user.id,
    traveler_user_id: user.id,
    change_type: reservation.reservation_type,
    requested_changes: { preferred_date: preferredDate, details },
    reason: reason || null,
    status: "pending"
  });
  if (error) throw new Error("Unable to submit the travel change request.");
  revalidatePath("/travel");
}

export async function decideTravelChangeRequest(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin","manager"].includes(membership.role)) throw new Error("You are not authorized to decide travel requests.");
  const requestId = String(formData.get("requestId") || "");
  const decision = String(formData.get("decision") || "");
  if (!requestId || !["approved","denied","needs_clarification"].includes(decision)) throw new Error("Invalid travel request decision.");
  const { error } = await supabase.from("travel_change_requests").update({
    status: decision,
    decided_by: user.id,
    decided_at: new Date().toISOString()
  }).eq("id",requestId).eq("organization_id",membership.organization_id).eq("status","pending");
  if (error) throw new Error("Unable to save the travel request decision.");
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
