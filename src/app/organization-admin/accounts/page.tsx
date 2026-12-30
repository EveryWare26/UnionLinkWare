import { redirect } from "next/navigation";

/**
 * Account Management is the organization-facing entry point for account
 * activation, deactivation, and role controls. Keep one implementation of
 * those controls in the Member Directory to avoid divergent authorization.
 */
export default function AccountManagementPage() {
  redirect("/organization-admin/members");
}
