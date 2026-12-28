
"use server";

import { randomBytes, createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";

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

export async function createInvitation(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  const organizationId = String(
    formData.get("organizationId") || ""
  );

  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const role = String(formData.get("role") || "");

  if (!organizationId || !email || !allowedRoles.includes(role as any)) {
    throw new Error("Please provide a valid organization, email, and role.");
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 320
  ) {
    throw new Error("Enter a valid email address.");
  }

  const { data: actor, error: actorError } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (actorError || !actor || !["owner", "admin"].includes(actor.role)) {
    throw new Error("You are not authorized to invite members to this organization.");
  }

  if (role === "owner" && actor.role !== "owner") {
    throw new Error("Only the Owner can invite another Owner.");
  }

  if (role === "admin" && actor.role !== "owner") {
    throw new Error("Only the Owner can invite an Administrator.");
  }

  const admin = createSupabaseAdminClient();

  const { data: existingInvitation, error: lookupError } = await admin
    .from("organization_invitations")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("invited_email", email)
    .is("accepted_at", null)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (lookupError) {
    throw new Error("Could not check existing invitations.");
  }

  if (existingInvitation) {
    throw new Error("An active invitation already exists for this email.");
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const { error: insertError } = await admin
    .from("organization_invitations")
    .insert({
      organization_id: organizationId,
      invited_email: email,
      role,
      token_hash: tokenHash,
      invited_by: user.id,
    });

  if (insertError) {
    throw new Error(`Invitation could not be created: ${insertError.message}`);
  }

  revalidatePath("/organization-admin/invitations");

  return {
    success: true,
    invitationPath: `/invite/accept?token=${token}`,
  };
}

export async function revokeInvitation(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  const organizationId = String(
    formData.get("organizationId") || ""
  );

  const invitationId = String(
    formData.get("invitationId") || ""
  );

  if (!organizationId || !invitationId) {
    throw new Error("Invalid invitation.");
  }

  const { data: actor, error: actorError } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (actorError || !actor || !["owner", "admin"].includes(actor.role)) {
    throw new Error("You are not authorized to revoke invitations.");
  }

  const admin = createSupabaseAdminClient();

  const { error } = await admin
    .from("organization_invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", invitationId)
    .eq("organization_id", organizationId)
    .is("accepted_at", null)
    .is("revoked_at", null);

  if (error) {
    throw new Error(`Invitation could not be revoked: ${error.message}`);
  }

  revalidatePath("/organization-admin/invitations");

  return { success: true };
}
