import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../../lib/supabase/organization-context";
import MaskedCompanyCardScanner from "./masked-company-card-scanner";

export default async function CompanyCardScannerPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");

  const { data: permissions } = await supabase
    .from("organization_permissions")
    .select("permission_key")
    .eq("organization_id", membership.organization_id)
    .eq("user_id", user.id);

  const financeAccess =
    ["owner", "admin"].includes(membership.role) ||
    (permissions ?? []).some((item) => item.permission_key === "finance.manage");

  if (!financeAccess) redirect("/organization-admin/cards");

  return <MaskedCompanyCardScanner />;
}
