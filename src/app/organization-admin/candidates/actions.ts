"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export async function createCandidatePosting(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin", "manager", "employer"].includes(membership.role)) redirect("/");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const department = String(formData.get("department") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const employmentType = String(formData.get("employment_type") ?? "").trim();
  if (!title) throw new Error("A job title is required.");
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
