import { redirect } from "next/navigation";

export default function CompanyCardScannerSetupPage() {
  redirect("/organization-admin/cards#card-record-form");
}
