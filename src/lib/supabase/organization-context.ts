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
  const organizationIds = activeMemberships.map((item) => item.organization_id);
  const { data: organizations, error: organizationError } = organizationIds.length
    ? await supabase
        .from("organizations")
        .select("id, name")
        .in("id", organizationIds)
    : { data: [], error: null };

  if (organizationError) {
    throw new Error("Unable to load organization names.");
  }

  const organizationNames = new Map(
    (organizations ?? []).map((organization) => [organization.id, organization.name])
  );
  const membershipsWithNames = activeMemberships.map((item) => ({
    ...item,
    organization_name: organizationNames.get(item.organization_id) ?? "Organization",
  }));

  const cookieStore = await cookies();
  const selectedOrganizationId = cookieStore.get("ulw-organization-id")?.value;

  const selectedMembership = selectedOrganizationId
    ? membershipsWithNames.find(
        (item) => item.organization_id === selectedOrganizationId
      ) ?? null
    : null;

  const membership =
    selectedMembership ??
    (membershipsWithNames.length === 1 ? membershipsWithNames[0] : null);

  // The onboarding gate is activated after its database migration is deployed.
  const onboardingBlocked = false;

  return {
    supabase,
    user,
    memberships: membershipsWithNames,
    membership,
    requiresSelection: membershipsWithNames.length > 1 && !membership,
    onboardingBlocked,
  };
}
