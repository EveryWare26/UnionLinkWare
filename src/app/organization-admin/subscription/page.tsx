import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export default async function SubscriptionPage() {
  const { supabase, user, membership: actor } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!actor) redirect("/");
  if (!["owner", "admin"].includes(actor.role)) redirect("/leadership");

  const [{ data: subscription, error: subscriptionError }, { data: assignments, error: assignmentsError }] = await Promise.all([
    supabase.from("organization_subscriptions").select("id,status,included_seats,additional_seats,current_period_end,cancel_at_period_end,subscription_plans(name,billing_interval,price)").eq("organization_id", actor.organization_id).maybeSingle(),
    supabase.from("organization_license_assignments").select("id,user_id,status,assigned_at,released_at").eq("organization_id", actor.organization_id),
  ]);
  if (subscriptionError) throw new Error(subscriptionError.message);
  if (assignmentsError) throw new Error(assignmentsError.message);

  const assignmentUserIds = [...new Set((assignments ?? []).map((item) => item.user_id))];
  const { data: profiles, error: profilesError } = assignmentUserIds.length
    ? await supabase.from("profiles").select("id,full_name,work_email,job_title").in("id", assignmentUserIds)
    : { data: [], error: null };
  if (profilesError) throw new Error(profilesError.message);
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  const active = (assignments ?? []).filter((item) => item.status === "assigned").length;
  const purchased = subscription ? subscription.included_seats + subscription.additional_seats : 0;
  const plan = Array.isArray(subscription?.subscription_plans) ? subscription.subscription_plans[0] : subscription?.subscription_plans;
  const stats = [{ label: "Purchased licenses", value: purchased }, { label: "Assigned licenses", value: active }, { label: "Available licenses", value: Math.max(0, purchased - active) }];

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <Link href="/organization-admin" className="text-sm text-sky-400 hover:text-sky-300">← Management Center</Link>
        <header className="mt-7">
          <p className="text-sm uppercase tracking-widest text-sky-400">UnionLinkWare</p>
          <h1 className="mt-2 text-3xl font-semibold">Subscription &amp; Licenses</h1>
          <p className="mt-3 text-slate-400">Review your organization subscription and employee license allocation.</p>
        </header>
        {!subscription ? (
          <section className="mt-8 rounded-2xl border border-amber-500/30 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Subscription not configured</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">The licensing system is ready, but this organization does not yet have a subscription record. No plan or billing amount has been selected or charged.</p>
          </section>
        ) : (
          <>
            <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Current plan</p>
              <h2 className="mt-1 text-2xl font-semibold">{plan?.name ?? "Configured plan"}</h2>
              <p className="mt-2 text-sm text-slate-400">{plan?.billing_interval ?? "Billing interval not set"}{plan?.price != null ? " · $" + Number(plan.price).toFixed(2) : ""}</p>
              <p className="mt-3 text-sm text-emerald-300">Status: {subscription.status.replaceAll("_", " ")}</p>
              {subscription.current_period_end && <p className="mt-2 text-sm text-slate-400">Current period ends {new Date(subscription.current_period_end).toLocaleDateString()}</p>}
              {subscription.cancel_at_period_end && <p className="mt-2 text-sm text-amber-300">Cancellation is scheduled for the end of the current period.</p>}
            </section>
            <section className="mt-5 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">{stat.label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{stat.value}</p></div>)}
            </section>
            <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-lg font-semibold">License assignment history</h2>
              <p className="mt-1 text-sm text-slate-400">Released assignments remain visible for audit history.</p>
              <div className="mt-4 space-y-3">
                {(assignments ?? []).length ? assignments!.map((item) => {
                  const profile = profileMap.get(item.user_id);
                  return <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 p-4"><div><p className="text-sm font-medium">{profile?.full_name || profile?.work_email || "Member record"}</p><p className="mt-1 text-xs text-slate-400">{profile?.work_email || "No work email provided"}{profile?.job_title ? " · " + profile.job_title : ""}</p><p className="mt-1 text-xs text-slate-500">Assigned {new Date(item.assigned_at).toLocaleDateString()}{item.released_at ? " · Released " + new Date(item.released_at).toLocaleDateString() : ""}</p></div><span className={item.status === "assigned" ? "text-sm text-emerald-300" : "text-sm text-slate-400"}>{item.status}</span></div>;
                }) : <p className="text-sm text-slate-400">No license assignments have been recorded.</p>}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}