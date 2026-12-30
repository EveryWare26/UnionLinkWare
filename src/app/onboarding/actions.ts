"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

export async function completeOnboardingItem(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) throw new Error("Select an active organization first.");

  const assignmentId = String(formData.get("assignment_id") ?? "");
  const itemId = String(formData.get("item_id") ?? "");
  if (!assignmentId || !itemId) throw new Error("The onboarding item could not be identified.");

  const { data: assignment, error: assignmentError } = await supabase
    .from("onboarding_assignments")
    .select("id, program_id, organization_id, user_id")
    .eq("id", assignmentId)
    .eq("organization_id", membership.organization_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (assignmentError || !assignment) {
    throw new Error("This onboarding assignment is not available to your account.");
  }

  const { data: item, error: itemError } = await supabase
    .from("onboarding_items")
    .select("id, program_id, organization_id")
    .eq("id", itemId)
    .eq("program_id", assignment.program_id)
    .eq("organization_id", assignment.organization_id)
    .maybeSingle();

  if (itemError || !item) throw new Error("This item does not belong to the assigned program.");

  const { error } = await supabase.from("onboarding_item_completions").upsert({
    organization_id: assignment.organization_id,
    assignment_id: assignment.id,
    item_id: item.id,
    completed_by: user.id,
  }, { onConflict: "assignment_id,item_id", ignoreDuplicates: true });

  if (error) throw new Error("Unable to record completion. Please try again.");
  revalidatePath("/onboarding");
  revalidatePath("/organization-admin/onboarding");
}
