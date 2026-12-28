
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import {
  createReportingRelationship,
  updateReportingRelationship,
  setReportingRelationshipStatus,
} from "./actions";

export default async function ReportingManagementPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    redirect("/organization-admin?error=not-authorized");
  }

  const organizationId = membership.organization_id;

  const [
    { data: relationships, error: relationshipError },
    { data: members },
    { data: departments },
  ] = await Promise.all([
    supabase
      .from("employee_reporting_relationships")
      .select(
        "id, employee_user_id, manager_user_id, department_id, active, created_at"
      )
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false }),
    supabase
      .from("organization_memberships")
      .select("user_id, role")
      .eq("organization_id", organizationId)
      .eq("active", true)
      .order("role"),
    supabase
      .from("organization_departments")
      .select("id, name")
      .eq("organization_id", organizationId)
      .eq("active", true)
      .order("name"),
  ]);

  const memberIds = (members ?? []).map((member) => member.user_id);

  const { data: profiles } = memberIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, work_email, job_title")
        .in("id", memberIds)
    : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  const departmentMap = new Map(
    (departments ?? []).map((department) => [
      department.id,
      department.name,
    ])
  );

  const activeRelationships = (relationships ?? []).filter(
    (relationship) => relationship.active
  );

  const inactiveRelationships = (relationships ?? []).filter(
    (relationship) => !relationship.active
  );

  const getMemberName = (userId: string) => {
    const profile = profileMap.get(userId);
    return (
      profile?.full_name ||
      profile?.work_email ||
      "Organization member"
    );
  };

  const messages: Record<string, string> = {
    "invalid-members": "Select two different active organization members.",
    "member-check": "Unable to verify the selected organization members.",
    "invalid-department": "Select an active department belonging to this organization.",
    "invalid-relationship": "The reporting relationship is invalid.",
    "relationship-not-found": "The reporting relationship could not be found.",
    "relationship-check": "Unable to verify existing reporting assignments.",
    "employee-already-assigned": "This employee already has an active manager assignment.",
    "invalid-status": "The requested status is invalid.",
    created: "Reporting relationship created successfully.",
    updated: "Reporting relationship updated successfully.",
    "status-updated": "Reporting relationship status updated.",
  };

  const message = params.error
    ? messages[params.error] || "Something went wrong. Please try again."
    : params.success
      ? messages[params.success]
      : null;

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/organization-admin"
              className="text-sm text-cyan-400 hover:text-cyan-300"
            >
              ← Management Center
            </Link>
            <h1 className="mt-3 text-3xl font-bold">
              Employee Reporting & Hierarchy
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage employee-to-manager relationships and department
              reporting assignments.
            </p>
          </div>

          <Link
            href="/leadership"
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm hover:bg-slate-900"
          >
            View Leadership & Structure
          </Link>
        </div>

        {relationshipError && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            Reporting relationships could not be loaded:{" "}
            {relationshipError.message}
          </div>
        )}

        {message && (
          <div
            className={`rounded-xl border p-4 text-sm ${
              params.error
                ? "border-red-500/40 bg-red-500/10 text-red-300"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {message}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total relationships</p>
            <p className="mt-2 text-3xl font-bold">
              {(relationships ?? []).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Active relationships</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {activeRelationships.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Inactive relationships</p>
            <p className="mt-2 text-3xl font-bold text-slate-400">
              {inactiveRelationships.length}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">
            Assign Employee to Manager
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Each employee can have one active manager assignment.
          </p>

          <form
            action={createReportingRelationship}
            className="mt-5 grid gap-4"
          >
            <label className="text-sm text-slate-300">
              Employee
              <select
                name="employee_user_id"
                required
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              >
                <option value="" disabled>
                  Select employee
                </option>
                {(members ?? []).map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {getMemberName(member.user_id)} ({member.role})
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm text-slate-300">
              Manager
              <select
                name="manager_user_id"
                required
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              >
                <option value="" disabled>
                  Select manager
                </option>
                {(members ?? []).map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {getMemberName(member.user_id)} ({member.role})
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm text-slate-300">
              Department
              <select
                name="department_id"
                defaultValue=""
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
              >
                <option value="">No department selected</option>
                {(departments ?? []).map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="w-fit rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Create Reporting Assignment
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">
              Active Reporting Relationships
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Review and update current reporting assignments.
            </p>
          </div>

          {activeRelationships.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No active reporting relationships yet.
            </div>
          ) : (
            activeRelationships.map((relationship) => (
              <article
                key={relationship.id}
                className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Employee
                    </p>
                    <h3 className="text-lg font-semibold">
                      {getMemberName(relationship.employee_user_id)}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Reports to:{" "}
                      {getMemberName(relationship.manager_user_id)}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Department:{" "}
                      {relationship.department_id
                        ? departmentMap.get(relationship.department_id) ||
                          "Inactive or unavailable department"
                        : "Not assigned"}
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                    Active
                  </span>
                </div>

                <form
                  action={updateReportingRelationship}
                  className="grid gap-3 border-t border-slate-800 pt-5"
                >
                  <input
                    type="hidden"
                    name="relationship_id"
                    value={relationship.id}
                  />

                  <label className="text-sm text-slate-300">
                    Employee
                    <select
                      name="employee_user_id"
                      defaultValue={relationship.employee_user_id}
                      required
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    >
                      {(members ?? []).map((member) => (
                        <option key={member.user_id} value={member.user_id}>
                          {getMemberName(member.user_id)} ({member.role})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm text-slate-300">
                    Manager
                    <select
                      name="manager_user_id"
                      defaultValue={relationship.manager_user_id}
                      required
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    >
                      {(members ?? []).map((member) => (
                        <option key={member.user_id} value={member.user_id}>
                          {getMemberName(member.user_id)} ({member.role})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm text-slate-300">
                    Department
                    <select
                      name="department_id"
                      defaultValue={relationship.department_id ?? ""}
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    >
                      <option value="">No department selected</option>
                      {(departments ?? []).map((department) => (
                        <option key={department.id} value={department.id}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="submit"
                    className="w-fit rounded-xl border border-cyan-500/50 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-500/10"
                  >
                    Save Changes
                  </button>
                </form>

                <form
                  action={setReportingRelationshipStatus}
                  className="border-t border-slate-800 pt-5"
                >
                  <input
                    type="hidden"
                    name="relationship_id"
                    value={relationship.id}
                  />
                  <input
                    type="hidden"
                    name="employee_user_id"
                    value={relationship.employee_user_id}
                  />
                  <input type="hidden" name="active" value="false" />
                  <button
                    type="submit"
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
                  >
                    Deactivate Assignment
                  </button>
                </form>
              </article>
            ))
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            Inactive Reporting Relationships
          </h2>

          {inactiveRelationships.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No inactive reporting relationships.
            </div>
          ) : (
            inactiveRelationships.map((relationship) => (
              <article
                key={relationship.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div>
                  <h3 className="font-semibold">
                    {getMemberName(relationship.employee_user_id)}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Previous manager:{" "}
                    {getMemberName(relationship.manager_user_id)}
                  </p>
                </div>

                <form action={setReportingRelationshipStatus}>
                  <input
                    type="hidden"
                    name="relationship_id"
                    value={relationship.id}
                  />
                  <input
                    type="hidden"
                    name="employee_user_id"
                    value={relationship.employee_user_id}
                  />
                  <input type="hidden" name="active" value="true" />
                  <button
                    type="submit"
                    className="rounded-xl border border-emerald-500/40 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/10"
                  >
                    Reactivate Assignment
                  </button>
                </form>
              </article>
            ))
          )}
        </section>

        <div className="border-t border-slate-800 pt-5">
          <Link
            href="/organization-admin"
            className="text-sm text-cyan-400 hover:text-cyan-300"
          >
            ← Back to Management Center
          </Link>
        </div>
      </div>
    </main>
  );
}
