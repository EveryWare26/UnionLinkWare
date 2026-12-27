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
}
