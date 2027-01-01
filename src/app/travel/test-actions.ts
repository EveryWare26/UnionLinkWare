"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

async function testContext(required?: "finance" | "travel" | "approval") {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const { data: permissions, error } = await supabase.from("organization_permissions")
    .select("permission_key").eq("organization_id", membership.organization_id).eq("user_id", user.id);
  if (error) throw new Error("Unable to verify manual-test permissions.");
  const keys = new Set((permissions ?? []).map((p) => p.permission_key));
  const allowed = ["owner", "admin"].includes(membership.role) ||
    ["finance.manage", "travel.manage", "travel.approve"].some((key) => keys.has(key));
  if (!allowed) throw new Error("Manual travel testing is available only to authorized organization administrators.");
  const roleAllowed = ["owner", "admin"].includes(membership.role);
  if (required === "finance" && !roleAllowed && !keys.has("finance.manage")) throw new Error("Finance management permission is required for this test action.");
  if (required === "approval" && !roleAllowed && !keys.has("travel.approve")) throw new Error("Travel approval permission is required for this test action.");
  if (required === "travel" && !roleAllowed && !keys.has("travel.manage")) throw new Error("Travel management permission is required for this test action.");
  return { user, membership, admin: createSupabaseAdminClient(), keys, role: membership.role };
}

function formText(data: FormData, key: string, max = 160) {
  return String(data.get(key) ?? "").trim().slice(0, max);
}
function validUuid(value: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function validAmount(value: string, fallback: number) {
  if (!value) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 100000) throw new Error("Enter a valid test amount between 0 and 100,000.");
  return Math.round(n * 100) / 100;
}

export async function createTravelTestScenario(formData: FormData) {
  const { user, membership, admin } = await testContext("travel");
  const kind = formText(formData, "scenario", 16);
  const amount = validAmount(formText(formData, "amount", 24), 85.5);
  const currency = (formText(formData, "currency", 3) || "USD").toUpperCase();
  if (!["flight", "hotel"].includes(kind) || !/^[A-Z]{3}$/.test(currency)) throw new Error("Choose a valid test scenario and three-letter currency.");
  const cardholder = formText(formData, "cardholder_user_id", 64) || user.id;
  if (!validUuid(cardholder)) throw new Error("Choose a valid employee account.");
  const { data: member, error: memberError } = await admin.from("organization_memberships")
    .select("user_id,active").eq("organization_id", membership.organization_id).eq("user_id", cardholder).eq("active", true).maybeSingle();
  if (memberError || !member) throw new Error("The selected traveler is not an active member of this organization.");

  const now = new Date();
  const departure = new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10);
  const returnDate = new Date(now.getTime() + 18 * 86400000).toISOString().slice(0, 10);
  const reservationId = randomUUID();
  const requestId = randomUUID();
  const label = kind === "flight" ? "Denver (DEN) → Seattle (SEA)" : "Seattle business hotel";
  const { error: reservationError } = await admin.from("travel_reservations").insert({
    id: reservationId, organization_id: membership.organization_id, traveler_user_id: cardholder,
    reservation_type: kind, provider_name: "ULW Test Supplier", booking_reference: "ULW-TEST-" + reservationId.slice(0, 8).toUpperCase(),
    status: "confirmed", is_test_record: true,
    itinerary: { title: label, from: kind === "flight" ? "Denver (DEN)" : "Seattle", to: "Seattle (SEA)", departure_date: departure, return_date: returnDate, time: "10:30 AM", test_mode: true }
  });
  if (reservationError) throw new Error("Could not create test reservation: " + reservationError.message);
  const { error: requestError } = await admin.from("travel_change_requests").insert({
    id: requestId, organization_id: membership.organization_id, reservation_id: reservationId,
    requester_id: cardholder, traveler_user_id: cardholder, change_type: kind,
    requested_changes: { preferred_date: departure, preferred_end_date: returnDate, details: "Manual test: change departure time and verify company-card approval/payment workflow.", test_mode: true },
    reason: "ULW manual end-to-end testing", status: "pending", is_test_record: true
  });
  if (requestError) {
    await admin.from("travel_reservations").delete().eq("id", reservationId).eq("is_test_record", true);
    throw new Error("Could not create test change request: " + requestError.message);
  }
  revalidatePath("/travel");
  return { reservationId, requestId, amount, currency, message: "Test reservation and pending change request created. No supplier was contacted." };
}

export async function createTravelTestCard(formData: FormData) {
  const { user, membership, admin } = await testContext("finance");
  const cardholder = formText(formData, "cardholder_user_id", 64) || user.id;
  const limit = validAmount(formText(formData, "per_transaction_limit", 24), 500);
  if (!validUuid(cardholder)) throw new Error("Choose a valid employee account.");
  const { data: member } = await admin.from("organization_memberships").select("user_id")
    .eq("organization_id", membership.organization_id).eq("user_id", cardholder).eq("active", true).maybeSingle();
  if (!member) throw new Error("The selected cardholder is not an active organization member.");
  const { data: card, error } = await admin.from("company_payment_cards").insert({
    organization_id: membership.organization_id, cardholder_user_id: cardholder,
    brand: "ULW TEST", last4: "4242", exp_month: 12, exp_year: new Date().getFullYear() + 3,
    card_type: "virtual", status: "active", currency: "USD",
    per_transaction_limit: limit, daily_limit: limit * 2, monthly_limit: limit * 10,
    spend_categories: ["travel", "flight_change_fee", "hotel"],
    assigned_by: user.id, card_source: "test_simulation", wallet_status: "not_available", spend_controls_enforced: true
  }).select("id").single();
  if (error || !card) throw new Error("Could not create test-only card record: " + (error?.message ?? "unknown error"));
  await admin.from("company_card_audit_events").insert({
    organization_id: membership.organization_id, card_id: card.id, actor_user_id: user.id,
    event_type: "test_card_created", event_data: { test_mode: true, last4: "4242", no_real_card: true }
  });
  revalidatePath("/organization-admin/cards");
  revalidatePath("/travel");
  return { cardId: card.id, message: "Test-only company card record created. It has no payment credentials and cannot authorize a real purchase." };
}

export async function decideTravelTestRequest(formData: FormData) {
  const { user, membership, admin } = await testContext("approval");
  const requestId = formText(formData, "request_id", 64);
  const decision = formText(formData, "decision", 16);
  if (!validUuid(requestId) || !["approved", "denied"].includes(decision)) throw new Error("Invalid test request decision.");
  const { data: request, error: lookupError } = await admin.from("travel_change_requests")
    .select("id,status,is_test_record,requester_id,organization_id").eq("id", requestId)
    .eq("organization_id", membership.organization_id).eq("is_test_record", true).maybeSingle();
  if (lookupError || !request || request.status !== "pending") throw new Error("Pending test request not found.");
  const { error } = await admin.from("travel_change_requests").update({
    status: decision, decided_by: user.id, decided_at: new Date().toISOString(),
    decision_note: decision === "approved" ? "Approved in ULW manual test mode." : "Denied in ULW manual test mode."
  }).eq("id", requestId).eq("organization_id", membership.organization_id).eq("is_test_record", true);
  if (error) throw new Error("Could not record the test approval.");
  revalidatePath("/travel");
}

export async function createTravelTestQuote(formData: FormData) {
  const { user, membership, admin } = await testContext("finance");
  const requestId = formText(formData, "request_id", 64);
  const cardId = formText(formData, "card_id", 64);
  const amount = validAmount(formText(formData, "amount", 24), 85.5);
  const currency = (formText(formData, "currency", 3) || "USD").toUpperCase();
  if (!validUuid(requestId) || !validUuid(cardId) || !/^[A-Z]{3}$/.test(currency)) throw new Error("Choose a test request, test card and valid currency.");
  const { data: request, error: requestError } = await admin.from("travel_change_requests")
    .select("id,reservation_id,traveler_user_id,status,is_test_record").eq("id", requestId)
    .eq("organization_id", membership.organization_id).eq("is_test_record", true).maybeSingle();
  if (requestError || !request || request.status !== "approved") throw new Error("Only an approved test request can receive a test quote.");
  const { data: card, error: cardError } = await admin.from("company_payment_cards")
    .select("id,cardholder_user_id,status,currency,per_transaction_limit,limit_frozen_at,card_source,last4")
    .eq("id", cardId).eq("organization_id", membership.organization_id).maybeSingle();
  if (cardError || !card || card.card_source !== "test_simulation" || card.status !== "active" || card.limit_frozen_at) throw new Error("Select an active ULW test-only company card.");
  if (card.cardholder_user_id !== request.traveler_user_id) throw new Error("The test card must be assigned to the traveler on this request.");
  if (card.currency !== currency) throw new Error("Test quote currency must match the test card currency.");
  if (card.per_transaction_limit !== null && amount > Number(card.per_transaction_limit)) throw new Error("The test quote exceeds the card's per-transaction limit.");
  const { data: quoteData, error } = await admin.rpc("ulw_test_create_quote", {
    p_organization_id: membership.organization_id, p_request_id: request.id,
    p_card_id: card.id, p_amount: amount, p_currency: currency, p_actor_id: user.id
  });
  if (error || !quoteData) throw new Error("Could not save the test quote: " + (error?.message ?? "unknown error"));
  const quote = quoteData as { id: string; supplier_quote_reference: string; quote_expires_at: string; total_amount: number; currency: string };
  const quoteId = quote.id;
  const quoteRef = quote.supplier_quote_reference;
  const expires = quote.quote_expires_at;
  revalidatePath("/travel");
  return { quoteId, quoteRef, amount, currency, expires, message: "Simulation quote generated. It is not a supplier offer and cannot be used for a real booking." };
}

export async function simulateTravelTestPayment(formData: FormData) {
  const { user, membership, admin } = await testContext("finance");
  const quoteId = formText(formData, "quote_id", 64);
  const cardId = formText(formData, "card_id", 64);
  const outcome = formText(formData, "outcome", 16);
  if (!validUuid(quoteId) || !validUuid(cardId) || !["succeeded", "failed"].includes(outcome)) throw new Error("Choose a valid test quote, card and outcome.");
  const { data: result, error } = await admin.rpc("ulw_test_simulate_payment", {
    p_organization_id: membership.organization_id, p_quote_id: quoteId,
    p_card_id: cardId, p_actor_id: user.id, p_outcome: outcome
  });
  if (error || !result) throw new Error("Test payment simulation failed: " + (error?.message ?? "unknown error"));
  revalidatePath("/travel");
  revalidatePath("/organization-admin/cards");
  return { paymentId: result.payment_id, outcome, message: result.message };
}

export async function resetTravelTestData() {
  const { membership, admin } = await testContext("travel");
  const { data: requests, error } = await admin.from("travel_change_requests").select("id,reservation_id")
    .eq("organization_id", membership.organization_id).eq("is_test_record", true);
  if (error) throw new Error("Could not load test requests for cleanup.");
  const ids = (requests ?? []).map((r) => r.id);
  if (ids.length) {
    const { error: paymentsError } = await admin.from("travel_booking_payments").delete()
      .eq("organization_id", membership.organization_id).eq("is_test_record", true);
    if (paymentsError) throw new Error("Could not clear test payment records.");
    await admin.from("financial_transactions").delete().eq("organization_id", membership.organization_id)
      .eq("merchant_name", "ULW TEST SIMULATOR · NO CHARGE");
    const { error: quoteCleanupError } = await admin.rpc("ulw_test_delete_quotes", { p_organization_id: membership.organization_id, p_request_ids: ids });
    if (quoteCleanupError) throw new Error("Could not clear test quotes.");
    const { error: requestDeleteError } = await admin.from("travel_change_requests").delete()
      .eq("organization_id", membership.organization_id).eq("is_test_record", true);
    if (requestDeleteError) throw new Error("Could not remove test requests.");
  }
  await admin.from("travel_reservations").delete().eq("organization_id", membership.organization_id).eq("is_test_record", true);
  await admin.from("company_payment_cards").delete().eq("organization_id", membership.organization_id).eq("card_source", "test_simulation");
  revalidatePath("/travel");
  revalidatePath("/organization-admin/cards");
}
