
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

function refreshReportingPages() {
  revalidatePath("/organization-admin");
  revalidatePath("/organization-admin/reporting");
  revalidatePath("/leadership");
}

async function validateReportingDetails(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  organizationId: string,
  employeeId: string,
  managerId: string,
  departmentId: string
) {
  if (!employeeId || !managerId || employeeId === managerId) {
    redirect("/organization-admin/reporting?error=invalid-members");
  }

  const { data: members, error: memberError } = await supabase
    .from("organization_memberships")
    .select("user_id")
    .eq("organization_id", organizationId)
    .eq("active", true)
    .in("user_id", [employeeId, managerId]);

  if (memberError) {
    redirect("/organization-admin/reporting?error=member-check");
  }

  const validIds = new Set((members ?? []).map((member) => member.user_id));

  if (!validIds.has(employeeId) || !validIds.has(managerId)) {
    redirect("/organization-admin/reporting?error=invalid-members");
  }

  if (departmentId) {
    const { data: department } = await supabase
      .from("organization_departments")
      .select("id")
      .eq("id", departmentId)
      .eq("organization_id", organizationId)
      .eq("active", true)
      .maybeSingle();

    if (!department) {
      redirect("/organization-admin/reporting?error=invalid-department");
    }
  }
}

async function checkDuplicateRelationship(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  organizationId: string,
  employeeId: string,
  excludeId?: string
) {
  let query = supabase
    .from("employee_reporting_relationships")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("employee_user_id", employeeId)
    .eq("active", true);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    redirect("/organization-admin/reporting?error=relationship-check");
  }

  if (data) {
    redirect("/organization-admin/reporting?error=employee-already-assigned");
  }
}

export async function createReportingRelationship(formData: FormData) {
  const { supabase, user, membership } =
    await getAuthorizedContext();

  const employeeId = String(formData.get("employee_user_id") ?? "");
  const managerId = String(formData.get("manager_user_id") ?? "");
  const departmentId = String(formData.get("department_id") ?? "");

  await validateReportingDetails(
    supabase,
    membership.organization_id,
    employeeId,
    managerId,
    departmentId
  );

  await checkDuplicateRelationship(
    supabase,
    membership.organization_id,
    employeeId
  );

  const { error } = await supabase
    .from("employee_reporting_relationships")
    .insert({
      organization_id: membership.organization_id,
      employee_user_id: employeeId,
      manager_user_id: managerId,
      department_id: departmentId || null,
      created_by: user.id,
    });

  if (error) {
    redirect(
      `/organization-admin/reporting?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshReportingPages();
  redirect("/organization-admin/reporting?success=created");
}

export async function updateReportingRelationship(formData: FormData) {
  const { supabase, membership } = await getAuthorizedContext();

  const relationshipId = String(formData.get("relationship_id") ?? "");
  const employeeId = String(formData.get("employee_user_id") ?? "");
  const managerId = String(formData.get("manager_user_id") ?? "");
  const departmentId = String(formData.get("department_id") ?? "");

  if (!relationshipId) {
    redirect("/organization-admin/reporting?error=invalid-relationship");
  }

  const { data: relationship } = await supabase
    .from("employee_reporting_relationships")
    .select("id")
    .eq("id", relationshipId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!relationship) {
    redirect("/organization-admin/reporting?error=relationship-not-found");
  }

  await validateReportingDetails(
    supabase,
    membership.organization_id,
    employeeId,
    managerId,
    departmentId
  );

  await checkDuplicateRelationship(
    supabase,
    membership.organization_id,
    employeeId,
    relationshipId
  );

  const { error } = await supabase
    .from("employee_reporting_relationships")
    .update({
      employee_user_id: employeeId,
      manager_user_id: managerId,
      department_id: departmentId || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", relationshipId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(
      `/organization-admin/reporting?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshReportingPages();
  redirect("/organization-admin/reporting?success=updated");
}

export async function setReportingRelationshipStatus(formData: FormData) {
  const { supabase, membership } = await getAuthorizedContext();

  const relationshipId = String(formData.get("relationship_id") ?? "");
  const activeValue = String(formData.get("active") ?? "");

  if (
    !relationshipId ||
    !["true", "false"].includes(activeValue)
  ) {
    redirect("/organization-admin/reporting?error=invalid-status");
  }

  const { data: relationship } = await supabase
    .from("employee_reporting_relationships")
    .select("id")
    .eq("id", relationshipId)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (!relationship) {
    redirect("/organization-admin/reporting?error=relationship-not-found");
  }

  if (activeValue === "true") {
    const { data: existing } = await supabase
      .from("employee_reporting_relationships")
      .select("id")
      .eq("organization_id", membership.organization_id)
      .eq("employee_user_id", String(formData.get("employee_user_id") ?? ""))
      .eq("active", true)
      .neq("id", relationshipId)
      .maybeSingle();

    if (existing) {
      redirect("/organization-admin/reporting?error=employee-already-assigned");
    }
  }

  const { error } = await supabase
    .from("employee_reporting_relationships")
    .update({
      active: activeValue === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", relationshipId)
    .eq("organization_id", membership.organization_id);

  if (error) {
    redirect(
      `/organization-admin/reporting?error=${encodeURIComponent(error.message)}`
    );
  }

  refreshReportingPages();
  redirect("/organization-admin/reporting?success=status-updated");
}
