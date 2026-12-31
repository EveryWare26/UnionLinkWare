
"use server";

import { createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";

export async function getInvitationDetails(token: string) {
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return {
      success: false,
      error: "This invitation link is invalid.",
    };
  }

  const tokenHash = createHash("sha256")
    .update(token)
    .digest("hex");

  const admin = createSupabaseAdminClient();

  const { data: invitation, error } = await admin
    .from("organization_invitations")
    .select(
      "invited_email, role, expires_at, accepted_at, revoked_at"
    )
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !invitation) {
    return {
      success: false,
      error: "This invitation is invalid or unavailable.",
    };
  }

  if (invitation.accepted_at) {
    return {
      success: false,
      error: "This invitation has already been accepted.",
    };
  }

  if (invitation.revoked_at) {
    return {
      success: false,
      error: "This invitation has been revoked.",
    };
  }

  if (new Date(invitation.expires_at).getTime() <= Date.now()) {
    return {
      success: false,
      error: "This invitation has expired.",
    };
  }

  return {
    success: true,
    email: invitation.invited_email,
    role: invitation.role,
  };
}

export async function acceptInvitation(token: string) {
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return {
      success: false,
      error: "This invitation link is invalid.",
    };
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) {
    return {
      success: false,
      error: "Please sign in before accepting this invitation.",
    };
  }

  if (!user.email_confirmed_at) {
    return {
      success: false,
      error: "Please verify your email before accepting this invitation.",
    };
  }

  const tokenHash = createHash("sha256")
    .update(token)
    .digest("hex");

  const admin = createSupabaseAdminClient();

  const { data, error } = await admin.rpc(
    "accept_organization_invitation",
    {
      p_token_hash: tokenHash,
      p_user_id: user.id,
      p_user_email: user.email,
    }
  );

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  if (!data) {
    return {
      success: false,
      error: "The invitation could not be accepted.",
    };
  }

  revalidatePath("/");
  revalidatePath("/organization-admin");

  return {
    success: true,
    membershipId: data,
  };
}
