"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

const hiringRoles = ["owner", "admin", "manager", "employer"];
const applicationStatuses = ["submitted", "under_review", "interview", "offer", "hired", "declined"] as const;

export async function createCandidatePosting(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !hiringRoles.includes(membership.role)) redirect("/");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const department = String(formData.get("department") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const employmentType = String(formData.get("employment_type") ?? "").trim();
  if (!title || title.length > 160) throw new Error("Enter a job title of 1–160 characters.");
  if (description.length > 8000) throw new Error("The job description is too long.");
  const { error } = await supabase.from("candidate_postings").insert({
    organization_id: membership.organization_id,
    title,
    description: description || null,
    department: department || null,
    location: location || null,
    employment_type: employmentType || null,
    active: true,
    published_at: formData.get("publish") === "on" ? new Date().toISOString() : null,
    created_by: user.id,
  });
  if (error) throw new Error("Unable to create the candidate posting.");
  revalidatePath("/organization-admin/candidates");
  revalidatePath("/careers");
}

export async function updateCandidateApplicationStatus(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !hiringRoles.includes(membership.role)) redirect("/");

  const applicationId = String(formData.get("application_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!applicationId || !applicationStatuses.includes(status as (typeof applicationStatuses)[number])) {
    throw new Error("Invalid application update.");
  }

  const { error } = await supabase.from("candidate_applications").update({
    status,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", applicationId).eq("organization_id", membership.organization_id);

  if (error) throw new Error("Unable to update this application. Verify the candidate database migration and permissions.");
  revalidatePath("/organization-admin/candidates");
}

export async function hireCandidate(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !hiringRoles.includes(membership.role)) redirect("/");

  const applicationId = String(formData.get("application_id") ?? "");
  const programId = String(formData.get("program_id") ?? "");
  if (!applicationId || !programId) throw new Error("Choose an application and onboarding program.");

  const { data: program, error: programError } = await supabase.from("onboarding_programs")
    .select("id").eq("id", programId).eq("organization_id", membership.organization_id)
    .eq("active", true).maybeSingle();
  if (programError || !program) throw new Error("Choose an active onboarding program belonging to this company.");

  const { error } = await supabase.rpc("hire_candidate_and_assign_onboarding", {
    target_application_id: applicationId,
    target_program_id: programId,
  });
  if (error) throw new Error(error.message || "Unable to complete the secure hiring workflow.");

  revalidatePath("/organization-admin/candidates");
  revalidatePath("/organization-admin/onboarding");
  revalidatePath("/onboarding");
}
