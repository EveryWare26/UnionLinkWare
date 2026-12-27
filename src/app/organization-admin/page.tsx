import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import {
  updateMemberRole,
  updateMemberStatus,
} from "./actions";

const roles = [
  "owner",
  "admin",
  "manager",
  "employee",
  "student",
  "employer",
  "counselor",
  "viewer",
];

const roleLabel = (role: string) =>
  role.charAt(0).toUpperCase() + role.slice(1);

export default async function OrganizationAdminPage() {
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

  const { data: memberships, error } = await supabase
    .from("organization_memberships")
    .select("id, user_id, role, active")
    .eq("organization_id", actor.organization_id)
    .order("role");

  if (error) throw new Error(error.message);

  const userIds = [
    ...new Set((memberships ?? []).map((member) => member.user_id)),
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
          href="/leadership"
          className="text-sm text-sky-400 hover:text-sky-300"
        >
          ← Leadership & Structure
        </Link>

        <div className="mt-6">
          <p className="text-sm uppercase tracking-[0.2em] text-sky-400">
            UnionLinkWare
          </p>

          <h1 className="mt-2 text-3xl font-semibold">
            Administrator Management Center
          </h1>

          <p className="mt-3 text-slate-400">
            Manage organization members, roles, and account access.
          </p>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Organization Members
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Review membership access and assigned roles.
              </p>
            </div>

            <div className="rounded-lg border border-slate-700 px-4 py-2">
              <p className="text-xs text-slate-400">Your access</p>
              <p className="font-semibold">
                {roleLabel(actor.role)}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {(memberships ?? []).map((member) => {
              const profile = profileMap.get(member.user_id);
              const isSelf = member.user_id === user.id;
              const isOwner = member.role === "owner";

              const canManageMember =
                !isSelf &&
                !isOwner &&
                !(actor.role === "admin" && member.role === "admin");

              const availableRoles =
                actor.role === "owner"
                  ? roles
                  : roles.filter(
                      (role) => !["owner", "admin"].includes(role)
                    );

              return (
                <div
                  key={member.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {profile?.full_name || "Name not provided"}
                        {isSelf ? " (You)" : ""}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {profile?.work_email || "No email provided"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {profile?.job_title || "No job title provided"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {roleLabel(member.role)}
                      </p>

                      <p
                        className={`mt-1 text-xs ${
                          member.active
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {member.active ? "Active" : "Inactive"}
                      </p>
                    </div>
                  </div>

                  {canManageMember && (
                    <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">

                      <form
                        action={updateMemberRole}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="hidden"
                          name="membershipId"
                          value={member.id}
                        />

                        <select
                          name="role"
                          defaultValue={member.role}
                          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white"
                        >
                          {availableRoles.map((role) => (
                            <option key={role} value={role}>
                              {roleLabel(role)}
                            </option>
                          ))}
                        </select>

                        <button
                          type="submit"
                          className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
                        >
                          Save Role
                        </button>
                      </form>

                      <form
                        action={updateMemberStatus}
                        className="flex items-center"
                      >
                        <input
                          type="hidden"
                          name="membershipId"
                          value={member.id}
                        />

                        <input
                          type="hidden"
                          name="active"
                          value={member.active ? "false" : "true"}
                        />

                        <button
                          type="submit"
                          className={`w-full rounded-lg border px-4 py-3 text-sm font-semibold ${
                            member.active
                              ? "border-red-500/50 text-red-300 hover:bg-red-500/10"
                              : "border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10"
                          }`}
                        >
                          {member.active
                            ? "Deactivate Account"
                            : "Reactivate Account"}
                        </button>
                      </form>
                    </div>
                  )}

                  {!canManageMember && (
                    <p className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-500">
                      {isSelf
                        ? "Your own account is protected from changes here."
                        : isOwner
                        ? "Owner account is protected."
                        : "Elevated administrator access is protected."}
                    </p>
                  )}
                </div>
              );
            })}

            {!memberships?.length && (
              <p className="text-sm text-slate-400">
                No organization members were found.
              </p>
            )}
          </div>
        </section>

        <p className="mt-6 text-xs text-slate-500">
          Role changes and account status updates are checked on the server.
          Owner access and your own account are protected.
        </p>
      </div>
    </main>
  );
}
