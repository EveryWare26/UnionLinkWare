"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

const get = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function createFoundationSchoolRequest(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin"].includes(membership.role)) redirect("/school");
  const quantity = Number(get(formData,"quantity_requested"));
  const args = {
    p_school_organization_id: membership.organization_id,
    p_title: get(formData,"title"),
    p_category: get(formData,"category"),
    p_description: get(formData,"description"),
    p_item_name: get(formData,"item_name"),
    p_quantity: quantity,
    p_city: get(formData,"public_city"),
    p_region: get(formData,"public_region"),
    p_recipient_name: get(formData,"recipient_name"),
    p_address_line_1: get(formData,"address_line_1"),
    p_address_line_2: get(formData,"address_line_2"),
    p_shipping_city: get(formData,"shipping_city"),
    p_shipping_region: get(formData,"shipping_region"),
    p_postal_code: get(formData,"postal_code"),
    p_country: get(formData,"country") || "United States",
    p_delivery_notes: get(formData,"delivery_notes")
  };
  const { error } = await supabase.rpc("foundation_create_donation_request", args);
  if (error) redirect("/school?error=foundation-request");
  revalidatePath("/community-foundation/donations");
  revalidatePath("/school");
  redirect("/school?donation=created");
}

export async function pledgeFoundationDonation(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin","manager"].includes(membership.role)) redirect("/community-foundation/donations?error=company-role");
  const requestId = get(formData,"request_id");
  const quantity = Number(get(formData,"quantity"));
  if (!requestId || !Number.isInteger(quantity) || quantity < 1) redirect("/community-foundation/donations?error=quantity");
  const { error } = await supabase.rpc("foundation_pledge_donation", {
    p_request_id: requestId,
    p_donor_organization_id: membership.organization_id,
    p_quantity: quantity,
    p_message: get(formData,"message") || null
  });
  if (error) redirect("/community-foundation/donations?error=pledge");
  revalidatePath("/community-foundation/donations");
  redirect("/community-foundation/donations?pledged=1");
}

export async function markFoundationPledgeShipped(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin","manager"].includes(membership.role)) redirect("/community-foundation/donations?error=company-role");
  const pledgeId = get(formData,"pledge_id");
  const tracking = get(formData,"tracking_reference");
  if (!pledgeId) redirect("/community-foundation/donations?error=shipping");
  const { error } = await supabase.rpc("foundation_update_pledge", {
    p_pledge_id: pledgeId,
    p_action: "shipped",
    p_tracking_reference: tracking || null,
    p_received_quantity: null
  });
  if (error) redirect("/community-foundation/donations?error=shipping");
  revalidatePath("/community-foundation/donations");
  redirect("/community-foundation/donations?shipped=1");
}

export async function reviewFoundationPledge(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin"].includes(membership.role)) redirect("/school");
  const pledgeId = get(formData,"pledge_id");
  const action = get(formData,"pledge_action");
  if (!pledgeId || !["approve","decline","received"].includes(action)) redirect("/school?error=pledge-review");
  const received = action === "received" ? Number(get(formData,"received_quantity")) : null;
  const { error } = await supabase.rpc("foundation_update_pledge", {
    p_pledge_id: pledgeId,
    p_action: action,
    p_tracking_reference: null,
    p_received_quantity: received
  });
  if (error) redirect("/school?error=pledge-review");
  revalidatePath("/school");
  revalidatePath("/community-foundation/donations");
  redirect("/school?donation=updated");
}
