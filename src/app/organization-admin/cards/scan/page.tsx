import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../../lib/supabase/organization-context";

export default async function CompanyCardScannerSetupPage() {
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

  return (
    <main className="min-h-screen bg-[#071426] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/organization-admin/cards" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">← Company Cards & Mobile Payments</Link>
        <section className="mt-8 rounded-3xl border border-cyan-200/15 bg-gradient-to-br from-[#102b4a] via-[#0b1e36] to-[#071426] p-6 shadow-2xl sm:p-9">
          <div className="grid h-14 w-14 place-items-center rounded-2xl border border-cyan-200/20 bg-cyan-200/10 text-3xl text-cyan-200">▣</div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[.22em] text-cyan-300">Financial security · Card enrollment</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Scan Existing Company Card</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300">UnionLinkWare is preparing a camera-assisted enrollment flow for company cards already issued by your bank. Before scanning can be enabled, your organization must connect an approved issuer or payment provider that can securely receive card data and return a tokenized reference.</p>
          <div className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4">
            <p className="text-sm font-semibold text-amber-100">Secure scanner connection required</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">The scanner is not active yet. This setup page does not request camera access and does not accept card numbers, expiry details, security codes, photos, or PINs. Do not enter or upload card details here.</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/[.04] p-4"><p className="text-xs font-semibold text-cyan-200">1 · Provider</p><p className="mt-2 text-xs leading-5 text-slate-400">Connect an approved issuer/payment provider.</p></div>
            <div className="rounded-xl border border-white/10 bg-white/[.04] p-4"><p className="text-xs font-semibold text-cyan-200">2 · Secure scan</p><p className="mt-2 text-xs leading-5 text-slate-400">Capture and tokenize card data within the provider's approved SDK or hosted flow.</p></div>
            <div className="rounded-xl border border-white/10 bg-white/[.04] p-4"><p className="text-xs font-semibold text-cyan-200">3 · Review & assign</p><p className="mt-2 text-xs leading-5 text-slate-400">Review safe metadata, confirm, then assign under finance permissions and card limits.</p></div>
          </div>
          <p className="mt-6 text-xs leading-5 text-slate-500">When enabled, the provider must retain sensitive card data in its PCI-compliant environment. ULW should receive only tokenized references and permitted display metadata, such as brand and last four digits. CVV must never be retained.</p>
          <Link href="/organization-admin/cards" className="mt-7 inline-flex rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-[#071426] hover:bg-cyan-200">Return to Company Cards</Link>
        </section>
      </div>
    </main>
  );
}
