"use server";

import { randomBytes, createHash } from "crypto";
import { Resend } from "resend";
import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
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
  const { supabase, user, membership } = await getOrganizationContext();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    throw new Error("You are not authorized to manage invitations for this organization.");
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

  if (organizationId !== membership.organization_id) {
    throw new Error("The requested organization is not the currently selected organization.");
  }

  const actor = membership;

  if (role === "owner" && actor.role !== "owner") {
    throw new Error("Only the Owner can invite another Owner.");
  }

  if (role === "admin" && actor.role !== "owner") {
    throw new Error("Only the Owner can invite an Administrator.");
  }

  if (!process.env.RESEND_API_KEY) {
    throw new Error("Invitation email service is not configured.");
  }

  const admin = createSupabaseAdminClient();

  // Retire expired pending invitations before checking for an active duplicate.
  const { error: expireError } = await admin
    .from("organization_invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("organization_id", organizationId)
    .eq("invited_email", email)
    .is("accepted_at", null)
    .is("revoked_at", null)
    .lte("expires_at", new Date().toISOString());

  if (expireError) {
    throw new Error("Could not refresh expired invitations.");
  }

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

  const { data: invitation, error: insertError } = await admin
    .from("organization_invitations")
    .insert({
      organization_id: organizationId,
      invited_email: email,
      role,
      token_hash: tokenHash,
      invited_by: user.id,
    })
    .select("id")
    .single();

  if (insertError || !invitation) {
    throw new Error("The invitation could not be created.");
  }

  const invitationUrl =
    `https://www.unionlinkware.com/invitations/accept?token=${token}`;

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error: emailError } = await resend.emails.send({
      from: "UnionLinkWare <invitations@unionlinkware.com>",
      to: [email],
      subject: "You're invited to join UnionLinkWare",
      text: [
        "You have been invited to join an organization on UnionLinkWare.",
        "",
        `Your assigned role: ${role}`,
        "",
        "Accept your invitation using this secure link:",
        invitationUrl,
        "",
        "This invitation expires in 7 days.",
        "If you were not expecting this invitation, you can ignore this email.",
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; color: #1e293b;">
          <h1 style="color: #0f172a;">UnionLinkWare</h1>
          <h2>You're invited!</h2>
          <p>You have been invited to join an organization on UnionLinkWare.</p>
          <p><strong>Assigned role:</strong> ${role}</p>
          <p>Use the button below to review and accept your invitation.</p>
          <p style="margin: 28px 0;">
            <a
              href="${invitationUrl}"
              style="background-color: #2563eb; color: white; padding: 14px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;"
            >
              Accept Invitation
            </a>
          </p>
          <p>This invitation expires in 7 days.</p>
          <p style="color: #64748b; font-size: 13px;">
            If you were not expecting this invitation, you can ignore this email.
          </p>
        </div>
      `,
    });

    if (emailError) {
      throw new Error("Email delivery failed.");
    }
  } catch {
    await admin
      .from("organization_invitations")
      .delete()
      .eq("id", invitation.id)
      .eq("organization_id", organizationId);

    throw new Error(
      "The invitation was not sent. Please try again."
    );
  }

  revalidatePath("/organization-admin/invitations");
}

export async function revokeInvitation(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    throw new Error("You are not authorized to manage invitations for this organization.");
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

  if (organizationId !== membership.organization_id) {
    throw new Error("The requested organization is not the currently selected organization.");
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
    throw new Error("The invitation could not be revoked.");
  }

  revalidatePath("/organization-admin/invitations");
}
