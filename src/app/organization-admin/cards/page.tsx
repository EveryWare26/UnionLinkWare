import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export default async function CompanyCardsPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const [{ data: cards, error: cardsError }, { data: transactions, error: transactionsError }] = await Promise.all([
    supabase.from("company_payment_cards").select("id, cardholder_user_id, brand, last4, exp_month, exp_year, status, created_at").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
    supabase.from("financial_transactions").select("id, amount, currency, status, merchant_name, authorized_cardholder_user_id, occurred_at").eq("organization_id", membership.organization_id).order("occurred_at", { ascending: false }).limit(25),
  ]);
  return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-900"><div className="mx-auto max-w-5xl">
    <Link href="/organization-admin" className="text-sm text-blue-700">← Management Center</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">Financial security</p><h1 className="mt-2 text-3xl font-semibold">Company Cards & Transactions</h1>
    <p className="mt-3 text-slate-600">Review assigned company cards and transaction records. Card credentials are held by a PCI-compliant payment processor; ULW stores token references and limited display metadata only.</p>
    {cardsError && <div role="alert" className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Company card records are not configured in this environment. Card provisioning and processor integration are not active; no payment credentials should be entered here.</div>}
    {transactionsError && <div role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Transaction records could not be loaded. Verify the financial transaction table and organization access policies.</div>}
    <h2 className="mt-8 text-lg font-semibold">Company cards</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{(cards ?? []).map((card: any) => <article key={card.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex justify-between"><span className="font-semibold">{card.brand ?? "Company card"}</span><span className="text-xs text-slate-500">{card.status}</span></div><p className="mt-3 text-xl font-semibold">•••• {card.last4 ?? "----"}</p><p className="mt-2 text-xs text-slate-500">Cardholder ID: {card.cardholder_user_id}</p><p className="text-xs text-slate-500">Expires {card.exp_month ?? "--"}/{card.exp_year ?? "----"}</p></article>)}{!cards?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-sm text-slate-500">No company cards have been provisioned.</div>}</div>
    <h2 className="mt-9 text-lg font-semibold">Recent transactions</h2><div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">Merchant</th><th className="p-3">Cardholder</th><th className="p-3">Date</th><th className="p-3">Amount</th><th className="p-3">Status</th></tr></thead><tbody>{(transactions ?? []).map((t: any) => <tr key={t.id} className="border-t border-slate-100"><td className="p-3">{t.merchant_name ?? "Merchant pending"}</td><td className="p-3 text-xs">{t.authorized_cardholder_user_id ?? "—"}</td><td className="p-3 text-xs">{t.occurred_at ? new Date(t.occurred_at).toLocaleString() : "—"}</td><td className="p-3">{new Intl.NumberFormat(undefined,{style:"currency",currency:t.currency ?? "USD"}).format(Number(t.amount))}</td><td className="p-3">{t.status}</td></tr>)}</tbody></table>{!transactions?.length && <p className="p-6 text-sm text-slate-500">No transaction records are available yet.</p>}</div>
    <p className="mt-6 text-xs text-slate-400">Processor connection, card provisioning, freezing, and provider-side revocation are not yet enabled. Do not enter card numbers or CVVs into ULW.</p>
  </div></main>;
}
