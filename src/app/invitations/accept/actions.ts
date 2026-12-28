
"use server";

import { createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../../../lib/supabase/server";
import { createSupabaseAdminClient } from "../../../../lib/supabase/admin";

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
