
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export async function updateOrganizationProfile(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } =
    await supabase
      .from("organization_memberships")
      .select("organization_id, role")
      .eq("user_id", user.id)
      .eq("active", true)
      .limit(1)
      .maybeSingle();

  if (membershipError || !membership) {
    redirect("/company-overview?error=membership");
  }

  if (
    membership.role !== "owner" &&
    membership.role !== "admin"
  ) {
    redirect("/company-overview?error=unauthorized");
  }

  const name = String(formData.get("name") || "").trim();

  if (!name) {
    redirect("/company-overview?error=name");
  }

  const profile = {
    name,
    legal_name: String(formData.get("legal_name") || "").trim() || null,
    business_type: String(formData.get("business_type") || "").trim() || null,
    email: String(formData.get("email") || "").trim() || null,
    phone: String(formData.get("phone") || "").trim() || null,
    website: String(formData.get("website") || "").trim() || null,
    logo_url: String(formData.get("logo_url") || "").trim() || null,
    address_line_1: String(formData.get("address_line_1") || "").trim() || null,
    address_line_2: String(formData.get("address_line_2") || "").trim() || null,
    city: String(formData.get("city") || "").trim() || null,
    region: String(formData.get("region") || "").trim() || null,
    postal_code: String(formData.get("postal_code") || "").trim() || null,
    country: String(formData.get("country") || "").trim() || null,
    description: String(formData.get("description") || "").trim() || null,
    mission: String(formData.get("mission") || "").trim() || null,
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase
    .from("organizations")
    .update(profile)
    .eq("id", membership.organization_id);

  if (error) {
    redirect("/company-overview?error=save");
  }

  revalidatePath("/company-overview");
  redirect("/company-overview?saved=1");
}
