
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export default async function AdministratorsPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: actor } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!actor || !["owner", "admin"].includes(actor.role)) {
    redirect("/leadership");
  }

  const { data: administrators, error } = await supabase
    .from("organization_memberships")
    .select("id, user_id, role, active")
    .eq("organization_id", actor.organization_id)
    .in("role", ["owner", "admin"])
    .order("role");

  if (error) throw new Error(error.message);

  const userIds = [
    ...new Set(
      (administrators ?? []).map((member) => member.user_id)
    ),
  ];

  const { data: profiles } = userIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, work_email, job_title")
        .in("id", userIds)
    : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/organization-admin"
          className="text-sm text-sky-400 hover:text-sky-300"
        >
          ← Management Center
        </Link>

        <header className="mt-8">
          <p className="text-sm uppercase tracking-widest text-sky-400">
            UnionLinkWare
          </p>

          <h1 className="mt-2 text-3xl font-semibold">
            Administrator Access
          </h1>

          <p className="mt-3 text-slate-400">
            Review organization ownership and administrator assignments.
          </p>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Organization Owners
            </p>
            <p className="mt-2 text-3xl font-semibold">
              {(administrators ?? []).filter(
                (member) => member.role === "owner"
              ).length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Administrators
            </p>
            <p className="mt-2 text-3xl font-semibold">
              {(administrators ?? []).filter(
                (member) => member.role === "admin"
              ).length}
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Authorized Leadership
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Current owner and administrator accounts.
          </p>

          <div className="mt-5 space-y-4">
            {(administrators ?? []).map((member) => {
              const profile = profileMap.get(member.user_id);

              return (
                <div
                  key={member.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {profile?.full_name || "Name not provided"}
                        {member.user_id === user.id ? " (You)" : ""}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {profile?.work_email || "No email provided"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {profile?.job_title || "No job title provided"}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                        member.role === "owner"
                          ? "border-amber-500/40 text-amber-300"
                          : "border-sky-500/40 text-sky-300"
                      }`}>
                        {member.role.toUpperCase()}
                      </span>

                      <p className={`mt-3 text-xs ${
                        member.active
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}>
                        {member.active ? "Active" : "Inactive"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {!administrators?.length && (
              <p className="text-sm text-slate-400">
                No administrator accounts were found.
              </p>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-lg font-semibold">
            Manage Administrator Assignments
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Administrator role assignments and removals are managed
            through the Member Directory.
          </p>

          <Link
            href="/organization-admin/members"
            className="mt-4 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
          >
            Open Member Directory →
          </Link>
        </section>

      </div>
    </main>
  );
}
