import Link from "next/link";
import { createDepartment } from "./actions";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

export default async function LeadershipPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");

  if (!membership) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <h1 className="text-2xl font-semibold">Leadership & Structure</h1>
        <p className="mt-3 text-slate-400">
          No active organization membership was found.
        </p>
      </main>
    );
  }

  const organizationId = membership.organization_id;

  const [
    { data: organization },
    { data: departments },
    { data: memberships },
    { data: reporting },
  ] = await Promise.all([
    supabase
      .from("organizations")
      .select("name")
      .eq("id", organizationId)
      .maybeSingle(),

    supabase
      .from("organization_departments")
      .select("id, name, description, department_head_user_id, active")
      .eq("organization_id", organizationId)
      .eq("active", true)
      .order("name"),

    supabase
      .from("organization_memberships")
      .select("user_id, role, department, active")
      .eq("organization_id", organizationId)
      .eq("active", true),

    supabase
      .from("employee_reporting_relationships")
      .select("employee_user_id, manager_user_id, department_id, active")
      .eq("organization_id", organizationId)
      .eq("active", true),
  ]);

  const userIds = [
    ...new Set([
      ...(memberships ?? []).map((item) => item.user_id),
      ...(departments ?? [])
        .map((item) => item.department_head_user_id)
        .filter((id): id is string => Boolean(id)),
    ]),
  ];

  const { data: profiles } = userIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, work_email, job_title, work_phone")
        .in("id", userIds)
    : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  const roleLabel = (role: string) =>
    role.charAt(0).toUpperCase() + role.slice(1);

  const canManage = ["owner", "admin"].includes(membership.role);
  const { data: myReportingHistory } = await supabase
    .from("employee_reporting_relationships")
    .select("id, manager_user_id, department_id, active, created_at")
    .eq("organization_id", organizationId)
    .eq("employee_user_id", user.id)
    .order("created_at", { ascending: false });

  const historyManagerIds = [...new Set((myReportingHistory ?? []).map((row) => row.manager_user_id))];
  const { data: historyManagers } = historyManagerIds.length
    ? await supabase.from("profiles").select("id, full_name, work_email").in("id", historyManagerIds)
    : { data: [] };
  const historyManagerMap = new Map((historyManagers ?? []).map((profile) => [profile.id, profile]));

  const { data: historyDepartments } = await supabase
    .from("organization_departments").select("id, name").eq("organization_id", organizationId);
  const historyDepartmentMap = new Map((historyDepartments ?? []).map((department) => [department.id, department.name]));


  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/company-overview"
          className="text-sm text-sky-400 hover:text-sky-300"
        >
          ← Company Overview
        </Link>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-400">
              Organization Management
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Leadership & Structure
            </h1>
            <p className="mt-2 text-slate-400">
              {organization?.name ?? "Your Organization"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
            <p className="text-xs text-slate-400">Your access level</p>
            <p className="mt-1 font-medium">{roleLabel(membership.role)}</p>
          </div>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Active Members",
              value: memberships?.length ?? 0,
            },
            {
              label: "Departments",
              value: departments?.length ?? 0,
            },
            {
              label: "Reporting Assignments",
              value: reporting?.length ?? 0,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold">{item.value}</p>
            </div>
          ))}
        </section>
{canManage && (
  <form
    action={createDepartment}
    className="mt-6 space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-5"
  >
    <h3 className="font-semibold">Create a Department</h3>

    <div>
      <label className="mb-2 block text-sm text-slate-300">
        Department Name
      </label>
      <input
        name="name"
        required
        maxLength={100}
        placeholder="Example: Human Resources"
        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      />
    </div>

    <div>
      <label className="mb-2 block text-sm text-slate-300">
        Description
      </label>
      <textarea
        name="description"
        maxLength={500}
        placeholder="Describe this department's responsibilities."
        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      />
    </div>

    <button
      type="submit"
      className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500"
    >
      Create Department
    </button>
  </form>
)}
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Departments</h2>
              <p className="mt-1 text-sm text-slate-400">
                Organization departments and assigned department heads.
              </p>
            </div>
            {canManage && (
  <a
    href="/organization-admin"
    className="rounded-lg border border-blue-500 bg-blue-600/10 px-4 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-600/20"
  >
    Administrator Access →
  </a>
)}
          </div>

          {departments?.length ? (
            <div className="mt-5 divide-y divide-slate-800">
              {departments.map((department) => {
                const head = department.department_head_user_id
                  ? profileMap.get(department.department_head_user_id)
                  : null;

                return (
                  <div
                    key={department.id}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <h3 className="font-medium">{department.name}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {department.description || "No description provided."}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Department Head: {head?.full_name || "Not assigned"}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-slate-950 p-4 text-sm text-slate-400">
              No departments have been created yet.
            </p>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Organization Directory</h2>
          <p className="mt-1 text-sm text-slate-400">
            Active organization members and their assigned roles.
          </p>

          {memberships?.length ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700 text-slate-400">
                  <tr>
                    <th className="px-3 py-3 font-medium">Name</th>
                    <th className="px-3 py-3 font-medium">Title</th>
                    <th className="px-3 py-3 font-medium">Role</th>
                    <th className="px-3 py-3 font-medium">Department</th>
                  </tr>
                </thead>
                <tbody>
                  {memberships.map((member) => {
                    const profile = profileMap.get(member.user_id);

                    return (
                      <tr
                        key={member.user_id}
                        className="border-b border-slate-800 last:border-0"
                      >
                        <td className="px-3 py-4 font-medium">
                          {profile?.full_name || "Name not provided"}
                        </td>
                        <td className="px-3 py-4 text-slate-400">
                          {profile?.job_title || "—"}
                        </td>
                        <td className="px-3 py-4">
                          {roleLabel(member.role)}
                        </td>
                        <td className="px-3 py-4 text-slate-400">
                          {member.department || "Unassigned"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-400">
              No active members found.
            </p>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">My Reporting Relationship History</h2>
          <p className="mt-1 text-sm text-slate-400">Your current assignment and previous reporting relationships. Historical entries are read-only and do not grant access to former departments or managers' resources.</p>
          {myReportingHistory?.length ? (
            <div className="mt-5 space-y-3">
              {myReportingHistory.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{item.active ? "Current reporting relationship" : "Previous reporting relationship"}</p>
                    <span className={item.active ? "rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300" : "rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400"}>{item.active ? "Active" : "Historical · Read only"}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">Manager: {historyManagerMap.get(item.manager_user_id)?.full_name || historyManagerMap.get(item.manager_user_id)?.work_email || "Former manager"}</p>
                  <p className="mt-1 text-sm text-slate-400">Department: {item.department_id ? historyDepartmentMap.get(item.department_id) || "Former department" : "Not assigned"}</p>
                  <p className="mt-2 text-xs text-slate-500">Recorded {new Date(item.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          ) : <p className="mt-5 text-sm text-slate-400">No reporting relationship history is available yet.</p>}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Reporting Structure</h2>
          <p className="mt-1 text-sm text-slate-400">
            Active manager-to-employee reporting assignments.
          </p>

          {reporting?.length ? (
            <div className="mt-5 space-y-3">
              {reporting.map((assignment) => {
                const employee = profileMap.get(
                  assignment.employee_user_id
                );
                const manager = profileMap.get(
                  assignment.manager_user_id
                );

                return (
                  <div
                    key={assignment.employee_user_id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <p className="font-medium">
                      {employee?.full_name || "Employee"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Reports to: {manager?.full_name || "Manager"}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-slate-950 p-4 text-sm text-slate-400">
              No reporting relationships have been assigned yet.
            </p>
          )}
        </section>

        <p className="mt-8 text-xs text-slate-500">
          {canManage
            ? "Organization-wide management tools will be added in the next development step."
            : "Directory information is limited by your organization access permissions."}
        </p>
      </div>
    </main>
  );
}
