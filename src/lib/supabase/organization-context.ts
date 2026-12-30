import "server-only";

import { cookies } from "next/headers";
import { createSupabaseServerClient } from "./server";

export async function getOrganizationContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      memberships: [],
      membership: null,
      requiresSelection: false,
    };
  }

  const { data: memberships, error } = await supabase
    .from("organization_memberships")
    .select("organization_id, role, active")
    .eq("user_id", user.id)
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Unable to load organization memberships.");
  }

  const activeMemberships = memberships ?? [];
  const cookieStore = await cookies();
  const selectedOrganizationId = cookieStore.get("ulw-organization-id")?.value;

  const selectedMembership = selectedOrganizationId
    ? activeMemberships.find(
        (item) => item.organization_id === selectedOrganizationId
      ) ?? null
    : null;

  const membership =
    selectedMembership ??
    (activeMemberships.length === 1 ? activeMemberships[0] : null);

  return {
    supabase,
    user,
    memberships: activeMemberships,
    membership,
    requiresSelection: activeMemberships.length > 1 && !membership,
  };
}
