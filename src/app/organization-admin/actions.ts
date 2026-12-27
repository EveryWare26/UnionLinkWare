"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../lib/supabase/server";

const allowedRoles = [
  "owner",
  "admin",
  "manager",
  "employee",
  "student",
  "employer",
  "counselor",
  "viewer",
] as const;

export async function updateMemberRole(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("You must be signed in.");

  const { data: actor } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!actor || !["owner", "admin"].includes(actor.role)) {
    throw new Error("You are not authorized to manage members.");
  }

  const membershipId = String(formData.get("membershipId") || "");
  const newRole = String(formData.get("role") || "");

  if (!membershipId || !allowedRoles.includes(newRole as any)) {
    throw new Error("Invalid membership or role.");
  }

  if (newRole === "owner" && actor.role !== "owner") {
    throw new Error("Only the Owner can assign the Owner role.");
  }

  const { data: target } = await supabase
    .from("organization_memberships")
    .select("id, user_id, role")
    .eq("id", membershipId)
    .eq("organization_id", actor.organization_id)
    .maybeSingle();

  if (!target) throw new Error("Member not found.");

  if (target.user_id === user.id) {
    throw new Error("You cannot change your own role.");
  }

  if (target.role === "owner") {
    throw new Error("An Owner's role cannot be changed here.");
  }

  if (actor.role === "admin" && target.role === "admin") {
    throw new Error("Admins cannot manage other Admins.");
  }

  if (actor.role === "admin" && ["owner", "admin"].includes(newRole)) {
    throw new Error("Only the Owner can assign elevated roles.");
  }

  const { error } = await supabase
    .from("organization_memberships")
    .update({ role: newRole })
    .eq("id", membershipId)
    .eq("organization_id", actor.organization_id);

  if (error) throw new Error(error.message);

  revalidatePath("/organization-admin");
  revalidatePath("/leadership");
}

export async function updateMemberStatus(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("You must be signed in.");

  const { data: actor } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!actor || !["owner", "admin"].includes(actor.role)) {
    throw new Error("You are not authorized to manage members.");
  }

  const membershipId = String(formData.get("membershipId") || "");
  const activeValue = String(formData.get("active") || "");

  if (!membershipId || !["true", "false"].includes(activeValue)) {
    throw new Error("Invalid membership status.");
  }

  const { data: target } = await supabase
    .from("organization_memberships")
    .select("id, user_id, role")
    .eq("id", membershipId)
    .eq("organization_id", actor.organization_id)
    .maybeSingle();

  if (!target) throw new Error("Member not found.");

  if (target.user_id === user.id) {
    throw new Error("You cannot deactivate your own account.");
  }

  if (target.role === "owner") {
    throw new Error("An Owner cannot be deactivated here.");
  }

  if (actor.role === "admin" && target.role === "admin") {
    throw new Error("Admins cannot deactivate other Admins.");
  }

  const { error } = await supabase
    .from("organization_memberships")
    .update({ active: activeValue === "true" })
    .eq("id", membershipId)
    .eq("organization_id", actor.organization_id);

  if (error) throw new Error(error.message);

  revalidatePath("/organization-admin");
  revalidatePath("/leadership");
}
