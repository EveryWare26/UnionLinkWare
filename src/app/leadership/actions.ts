"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export async function createDepartment(formData: FormData) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    redirect("/leadership?error=department-name-required");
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

  const { error } = await supabase
    .from("organization_departments")
    .insert({
      organization_id: membership.organization_id,
      name,
      description: description || null,
      created_by: user.id,
    });

  if (error) {
    redirect(
      `/leadership?error=${encodeURIComponent(error.message)}`
    );
  }

  revalidatePath("/leadership");
  revalidatePath("/company-overview");

  redirect("/leadership?department=created");
}export async function assignDepartmentHead(formData: FormData) {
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
    redirect("/leadership?error=save");
  }

  revalidatePath("/leadership");
  redirect("/leadership?department-head=updated");
}
