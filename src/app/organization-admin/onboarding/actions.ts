"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

async function requireAdmin() {
  const context = await getOrganizationContext();
  if (!context.user) redirect("/login");
  const membership = context.membership;
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  return { ...context, membership };
}

export async function createOnboardingProgram(formData: FormData) {
  const { supabase, user, membership } = await requireAdmin();
  if (!membership) throw new Error("An active organization is required.");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!title) throw new Error("A program title is required.");
  const { error } = await supabase.from("onboarding_programs").insert({
    organization_id: membership.organization_id,
    title,
    description: description || null,
    created_by: user.id,
  });
  if (error) throw new Error("Unable to create the onboarding program.");
  revalidatePath("/organization-admin/onboarding");
}

export async function createOnboardingItem(formData: FormData) {
  const { supabase, membership } = await requireAdmin();
  if (!membership) throw new Error("An active organization is required.");
  const programId = String(formData.get("program_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const itemType = String(formData.get("item_type") ?? "acknowledgment");
  const allowed = ["training_video", "document", "presentation", "acknowledgment", "checklist"];
  if (!programId || !title || !allowed.includes(itemType)) throw new Error("Check the onboarding item details.");
  const { data: program } = await supabase.from("onboarding_programs")
    .select("id").eq("id", programId).eq("organization_id", membership.organization_id).maybeSingle();
  if (!program) throw new Error("That onboarding program is not available.");
  const { error } = await supabase.from("onboarding_items").insert({
    organization_id: membership.organization_id,
    program_id: programId,
    title,
    instructions: instructions || null,
    item_type: itemType,
    required: formData.get("required") === "on",
  });
  if (error) throw new Error("Unable to add the onboarding requirement.");
  revalidatePath("/organization-admin/onboarding");
}

export async function assignOnboardingProgram(formData: FormData) {
  const { supabase, user, membership } = await requireAdmin();
  if (!membership) throw new Error("An active organization is required.");
  const programId = String(formData.get("program_id") ?? "");
  const employeeId = String(formData.get("user_id") ?? "");
  const dueValue = String(formData.get("due_at") ?? "");
  if (!programId || !employeeId) throw new Error("Choose a program and employee.");
  const [{ data: program }, { data: employee }] = await Promise.all([
    supabase.from("onboarding_programs").select("id").eq("id", programId)
      .eq("organization_id", membership.organization_id).maybeSingle(),
    supabase.from("organization_memberships").select("user_id").eq("organization_id", membership.organization_id)
      .eq("user_id", employeeId).eq("active", true).maybeSingle(),
  ]);
  if (!program || !employee) throw new Error("The selected program or active employee could not be verified.");
  const { error } = await supabase.from("onboarding_assignments").upsert({
    organization_id: membership.organization_id,
    program_id: programId,
    user_id: employeeId,
    assigned_by: user.id,
    due_at: dueValue ? new Date(dueValue).toISOString() : null,
  }, { onConflict: "program_id,user_id" });
  if (error) throw new Error("Unable to assign this onboarding program.");
  revalidatePath("/organization-admin/onboarding");
}
