
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

async function getAuthorizedContext() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    redirect("/organization-admin?error=not-authorized");
  }

  return { supabase, user, membership };
}

function refreshDepartmentPages() {
  revalidatePath("/organization-admin");
  revalidatePath("/organization-admin/departments");
  revalidatePath("/leadership");
  revalidatePath("/company-overview");
}

async function departmentNameExists(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  organizationId: string,
  name: string,
  excludeId?: string
) {
  const { data: departments, error } = await supabase
    .from("organization_departments")
    .select("id, name")
    .eq("organization_id", organizationId);

  if (error) throw new Error(error.message);

  return (departments ?? []).some(
    (department) =>
      department.id !== excludeId &&
      department.name.trim().toLowerCase() === name.toLowerCase()
  );
}

export async function createDepartment(formData: FormData) {
  const { supabase, user, membership } =
    await getAuthorizedContext();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name || name.length > 100) {
    redirect("/organization-admin/departments?error=invalid-name");
  }

  if (description.length > 500) {
    redirect("/organization-admin/departments?error=description-too-long");
  }

  if (
    await departmentNameExists(
      supabase,
      membership.organization_id,
      name
    )
  ) {
    redirect("/organization-admin/departments?error=duplicate-name");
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
      `/organization-admin/departments?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshDepartmentPages();
  redirect("/organization-admin/departments?success=created");
}

export async function updateDepartment(formData: FormData) {
  const { supabase, membership } = await getAuthorizedContext();

  const departmentId = String(formData.get("department_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!departmentId || !name || name.length > 100) {
    redirect("/organization-admin/departments?error=invalid-details");
  }

  if (description.length > 500) {
    redirect("/organization-admin/departments?error=description-too-long");
  }

  const { data: department } = await supabase
    .from("organization_departments")
    .select("id")
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!department) {
    redirect("/organization-admin/departments?error=department-not-found");
  }

  if (
    await departmentNameExists(
      supabase,
      membership.organization_id,
      name,
      departmentId
    )
  ) {
    redirect("/organization-admin/departments?error=duplicate-name");
  }

  const { error } = await supabase
    .from("organization_departments")
    .update({
      name,
      description: description || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(
      `/organization-admin/departments?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshDepartmentPages();
  redirect("/organization-admin/departments?success=updated");
}

export async function assignDepartmentHead(formData: FormData) {
  const { supabase, membership } = await getAuthorizedContext();

  const departmentId = String(formData.get("department_id") ?? "");
  const headUserId = String(formData.get("head_user_id") ?? "");

  if (!departmentId) {
    redirect("/organization-admin/departments?error=department-required");
  }

  const { data: department } = await supabase
    .from("organization_departments")
    .select("id")
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!department) {
    redirect("/organization-admin/departments?error=department-not-found");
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
      redirect("/organization-admin/departments?error=invalid-department-head");
    }
  }

  const { error } = await supabase
    .from("organization_departments")
    .update({
      department_head_user_id: headUserId || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(
      `/organization-admin/departments?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshDepartmentPages();
  redirect("/organization-admin/departments?success=head-updated");
}

export async function setDepartmentStatus(formData: FormData) {
  const { supabase, membership } = await getAuthorizedContext();

  const departmentId = String(formData.get("department_id") ?? "");
  const activeValue = String(formData.get("active") ?? "");

  if (
    !departmentId ||
    !["true", "false"].includes(activeValue)
  ) {
    redirect("/organization-admin/departments?error=invalid-status");
  }

  const { data: department } = await supabase
    .from("organization_departments")
    .select("id")
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!department) {
    redirect("/organization-admin/departments?error=department-not-found");
  }

  const { error } = await supabase
    .from("organization_departments")
    .update({
      active: activeValue === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", departmentId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(
      `/organization-admin/departments?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshDepartmentPages();
  redirect("/organization-admin/departments?success=status-updated");
}
