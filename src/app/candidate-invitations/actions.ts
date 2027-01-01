"use server";

import { createHash, randomBytes } from "crypto";
import { Resend } from "resend";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";
import { createSupabaseAdminClient } from "../../lib/supabase/admin";

const senderRoles = ["owner", "admin", "manager", "employee"] as const;

export async function createCandidatePortalInvitation(formData: FormData) {
  const { user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !senderRoles.includes(membership.role as (typeof senderRoles)[number])) {
    throw new Error("Only an active company member can invite a candidate.");
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
    throw new Error("Enter a valid candidate email address.");
  }
  if (email === user.email?.toLowerCase()) throw new Error("You cannot invite your own account as a candidate.");

  const admin = createSupabaseAdminClient();
  const { data: organization, error: orgError } = await admin
    .from("organizations").select("id,name").eq("id", membership.organization_id).maybeSingle();
  if (orgError || !organization) throw new Error("The selected company could not be verified.");

  const { data: existing, error: existingError } = await admin
    .from("candidate_portal_invitations").select("id")
    .eq("organization_id", membership.organization_id).eq("invited_email", email)
    .is("revoked_at", null).gt("expires_at", new Date().toISOString())
    .limit(1).maybeSingle();
  if (existingError) throw new Error("Could not verify existing candidate invitations.");
  if (existing) throw new Error("An active candidate invitation already exists for this email.");

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data: invitation, error: insertError } = await admin
    .from("candidate_portal_invitations").insert({
      organization_id: membership.organization_id,
      invited_email: email,
      token_hash: tokenHash,
      invited_by: user.id,
    }).select("id").single();
  if (insertError || !invitation) throw new Error("Could not create the candidate invitation.");

  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://www.unionlinkware.com";
  const invitationUrl = `${origin}/candidate-invitations/accept?token=${token}`;
  try {
    if (!process.env.RESEND_API_KEY) throw new Error("Invitation email service is not configured.");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "UnionLinkWare <invitations@unionlinkware.com>",
      to: [email],
      subject: `${organization.name}: invitation to the candidate portal`,
      text: [
        `You have been invited by a member of ${organization.name} to access its candidate portal on UnionLinkWare.`,
        "",
        "Accept the invitation, create your personal ULW account or sign in, and then access the company's candidate portal.",
        "",
        invitationUrl,
        "",
        "This invitation expires in 7 days. Candidate access does not grant employee permissions.",
      ].join("\n"),
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:32px;color:#1e293b"><h1>UnionLinkWare</h1><h2>Candidate portal invitation</h2><p>A member of <strong>${organization.name}</strong> invited you to its candidate portal.</p><p>Create your personal ULW account or sign in to accept the invitation and continue to the company's candidate portal.</p><p><a href="${invitationUrl}" style="display:inline-block;background:#1d4ed8;color:white;padding:14px 22px;border-radius:8px;text-decoration:none">Review invitation</a></p><p>This link expires in 7 days. Candidate access does not make you an employee or grant employee permissions.</p></div>`,
    });
    if (error) throw new Error("Email delivery failed.");
  } catch {
    await admin.from("candidate_portal_invitations").delete().eq("id", invitation.id);
    throw new Error("The invitation was not sent. Check the email service configuration and try again.");
  }
  revalidatePath("/candidate-invitations");
}

export async function getCandidatePortalInvitation(token: string) {
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) return { success: false as const, error: "This invitation link is invalid." };
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("candidate_portal_invitations")
    .select("id,organization_id,invited_email,expires_at,accepted_at,revoked_at,organizations(name)")
    .eq("token_hash", tokenHash).maybeSingle();
  if (error || !data) return { success: false as const, error: "This invitation is invalid or unavailable." };
  if (data.accepted_at) return { success: false as const, error: "This invitation has already been accepted." };
  if (data.revoked_at) return { success: false as const, error: "This invitation has been revoked." };
  if (new Date(data.expires_at).getTime() <= Date.now()) return { success: false as const, error: "This invitation has expired." };
  const org = Array.isArray(data.organizations) ? data.organizations[0] : data.organizations;
  return { success: true as const, email: data.invited_email, organizationName: org?.name ?? "the company" };
}

export async function acceptCandidatePortalInvitation(token: string, fullName: string) {
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) return { success: false, error: "This invitation link is invalid." };
  const { user } = await getOrganizationContext();
  if (!user?.email) return { success: false, error: "Create your ULW account or sign in before accepting this invitation." };
  const cleanName = fullName.trim();
  if (cleanName.length < 2 || cleanName.length > 120) return { success: false, error: "Enter your full name (2–120 characters)." };
  if (!user.email_confirmed_at) return { success: false, error: "Verify your email address before accepting this invitation." };

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const admin = createSupabaseAdminClient();
  const { data: invitation, error: lookupError } = await admin.from("candidate_portal_invitations")
    .select("id,organization_id,invited_email,accepted_at,revoked_at,expires_at")
    .eq("token_hash", tokenHash).maybeSingle();
  if (lookupError || !invitation) return { success: false, error: "This invitation is invalid or unavailable." };
  if (invitation.invited_email !== user.email.toLowerCase()) return { success: false, error: "Sign in with the email address that received this invitation." };
  if (invitation.accepted_at || invitation.revoked_at || new Date(invitation.expires_at).getTime() <= Date.now()) {
    return { success: false, error: "This invitation is no longer active." };
  }

  const { data: existingProfile, error: profileLookupError } = await admin
    .from("profiles").select("id,full_name").eq("id", user.id).maybeSingle();
  if (profileLookupError) return { success: false, error: "Your account profile could not be verified. Contact support." };
  if (!existingProfile) {
    const { error: profileInsertError } = await admin.from("profiles").insert({
      id: user.id,
      full_name: cleanName,
      work_email: user.email.toLowerCase(),
    });
    if (profileInsertError) return { success: false, error: "Your account profile could not be initialized. Contact support." };
  } else if (!existingProfile.full_name) {
    const { error: profileUpdateError } = await admin.from("profiles")
      .update({ full_name: cleanName }).eq("id", user.id);
    if (profileUpdateError) return { success: false, error: "Your account profile could not be initialized. Contact support." };
  }

  const { data: accepted, error: updateError } = await admin.from("candidate_portal_invitations").update({
    accepted_by: user.id,
    accepted_at: new Date().toISOString(),
  }).eq("id", invitation.id).is("accepted_at", null).is("revoked_at", null)
    .gt("expires_at", new Date().toISOString()).select("id").maybeSingle();
  if (updateError || !accepted) return { success: false, error: "This invitation has already been accepted or is no longer active. Refresh and verify its status." };

  revalidatePath("/candidate-portal");
  redirect("/candidate-portal");
}


export async function revokeCandidatePortalInvitation(formData: FormData) {
  const { user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !senderRoles.includes(membership.role as (typeof senderRoles)[number])) {
    throw new Error("Only an active company member can manage candidate invitations.");
  }
  const invitationId = String(formData.get("invitation_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) throw new Error("The invitation could not be identified.");
  const admin = createSupabaseAdminClient();
  const { data: updated, error } = await admin
    .from("candidate_portal_invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", invitationId)
    .eq("organization_id", membership.organization_id)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();
  if (error || !updated) throw new Error("The invitation could not be revoked. Refresh and check its current status.");
  revalidatePath("/organization-admin/candidates");
  revalidatePath("/candidate-portal");
}
