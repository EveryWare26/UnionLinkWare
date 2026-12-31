"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function selectOrganization(formData: FormData) {
  const organizationId = String(formData.get("organizationId") ?? "").trim();

  if (!organizationId) {
    throw new Error("Select an organization.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership, error } = await supabase
    .from("organization_memberships")
    .select("organization_id")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (error || !membership) {
    throw new Error("You do not have active access to that organization.");
  }

  const cookieStore = await cookies();
  cookieStore.set("ulw-organization-id", organizationId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect("/");
}
