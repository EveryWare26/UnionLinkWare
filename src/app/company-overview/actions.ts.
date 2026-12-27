

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export async function updateOrganizationProfile(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (membershipError || !membership) {
    redirect("/company-overview?error=membership");
  }

  if (!["owner", "admin"].includes(membership.role)) {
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
    updated_at: new Date().toISOString(),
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

export async function assignDepartmentHead(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const departmentId = String(formData.get("department_id") ?? "");
  const headUserId = String(formData.get("head_user_id") ?? "");

  if (!departmentId) {
    redirect("/leadership?error=department-required");
  }

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    redirect("/leadership?error=not-authorized");
  }

  const { data: department } = await supabase
    .from("organization_departments")
    .select("id")
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!department) {
    redirect("/leadership?error=department-not-found");
  }

  if (headUserId) {
    const { data: activeMember } = await supabase
      .from("organization_memberships")
      .select("user_id")
      .eq("organization_id", membership.organization_id)
      .eq("user_id", headUserId)
      .eq("active", true)
      .maybeSingle();

    if (!activeMember) {
      redirect("/leadership?error=invalid-department-head");
    }
  }

  const { error } = await supabase
    .from("organization_departments")
    .update({
      department_head_user_id: headUserId || null,
    })
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(`/leadership?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/leadership");
  redirect("/leadership?department-head=updated");
}
