
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import {
  createDepartment,
  updateDepartment,
  assignDepartmentHead,
  setDepartmentStatus,
} from "./actions";

export default async function DepartmentManagementPage({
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

  const [{ data: departments, error: departmentError }, { data: members }] =
    await Promise.all([
      supabase
        .from("organization_departments")
        .select(
          "id, name, description, department_head_user_id, active, created_at"
        )
        .eq("organization_id", organizationId)
        .order("name"),
      supabase
        .from("organization_memberships")
        .select("user_id, role, active")
        .eq("organization_id", organizationId)
        .eq("active", true)
        .order("role"),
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

  const activeDepartments = (departments ?? []).filter(
    (department) => department.active
  );

  const inactiveDepartments = (departments ?? []).filter(
    (department) => !department.active
  );

  const getMemberName = (userId: string | null) => {
    if (!userId) return "Not assigned";

    const profile = profileMap.get(userId);
    return profile?.full_name || profile?.work_email || "Organization member";
  };

  const messages: Record<string, string> = {
    "invalid-name": "Enter a department name of 100 characters or fewer.",
    "description-too-long": "Description must be 500 characters or fewer.",
    "duplicate-name": "A department with that name already exists.",
    "invalid-details": "Check the department details and try again.",
    "department-required": "Select a department.",
    "department-not-found": "That department could not be found.",
    "invalid-department-head": "The selected department head must be an active organization member.",
    "invalid-status": "The requested department status is invalid.",
    "not-authorized": "You are not authorized to manage departments.",
    created: "Department created successfully.",
    updated: "Department details updated successfully.",
    "head-updated": "Department head updated successfully.",
    "status-updated": "Department status updated successfully.",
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
              Department Management
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Create departments, assign department heads, and manage
              organizational structure.
            </p>
          </div>

          <Link
            href="/leadership"
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm hover:bg-slate-900"
          >
            View Leadership & Structure
          </Link>
        </div>

        {departmentError && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            Departments could not be loaded: {departmentError.message}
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
            <p className="text-sm text-slate-400">Total departments</p>
            <p className="mt-2 text-3xl font-bold">
              {(departments ?? []).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Active departments</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {activeDepartments.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Inactive departments</p>
            <p className="mt-2 text-3xl font-bold text-slate-400">
              {inactiveDepartments.length}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Create Department</h2>
          <p className="mt-1 text-sm text-slate-400">
            Add a new department to your organization.
          </p>

          <form action={createDepartment} className="mt-5 grid gap-4">
            <div>
              <label
                htmlFor="new-department-name"
                className="mb-2 block text-sm text-slate-300"
              >
                Department name
              </label>
              <input
                id="new-department-name"
                name="name"
                required
                maxLength={100}
                placeholder="Example: Human Resources"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label
                htmlFor="new-department-description"
                className="mb-2 block text-sm text-slate-300"
              >
                Description
              </label>
              <textarea
                id="new-department-description"
                name="description"
                maxLength={500}
                rows={3}
                placeholder="Describe this department's responsibilities."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              className="w-fit rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Create Department
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Active Departments</h2>
            <p className="mt-1 text-sm text-slate-400">
              Edit details, assign department heads, or deactivate a
              department.
            </p>
          </div>

          {activeDepartments.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No active departments yet.
            </div>
          ) : (
            activeDepartments.map((department) => (
              <article
                key={department.id}
                className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {department.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {department.description || "No description provided."}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Department head:{" "}
                      {getMemberName(department.department_head_user_id)}
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                    Active
                  </span>
                </div>

                <form
                  action={updateDepartment}
                  className="grid gap-3 border-t border-slate-800 pt-5"
                >
                  <input
                    type="hidden"
                    name="department_id"
                    value={department.id}
                  />
                  <label className="text-sm text-slate-300">
                    Edit department name
                    <input
                      name="name"
                      required
                      maxLength={100}
                      defaultValue={department.name}
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    />
                  </label>
                  <label className="text-sm text-slate-300">
                    Edit description
                    <textarea
                      name="description"
                      maxLength={500}
                      rows={2}
                      defaultValue={department.description ?? ""}
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-fit rounded-xl border border-cyan-500/50 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-500/10"
                  >
                    Save Department Details
                  </button>
                </form>

                <form
                  action={assignDepartmentHead}
                  className="grid gap-3 border-t border-slate-800 pt-5 sm:grid-cols-[1fr_auto]"
                >
                  <input
                    type="hidden"
                    name="department_id"
                    value={department.id}
                  />
                  <label className="text-sm text-slate-300">
                    Department head
                    <select
                      name="head_user_id"
                      defaultValue={department.department_head_user_id ?? ""}
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                    >
                      <option value="">No department head</option>
                      {(members ?? []).map((member) => {
                        const profile = profileMap.get(member.user_id);
                        return (
                          <option
                            key={member.user_id}
                            value={member.user_id}
                          >
                            {profile?.full_name ||
                              profile?.work_email ||
                              "Organization member"}{" "}
                            ({member.role})
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  <button
                    type="submit"
                    className="self-end rounded-xl border border-slate-600 px-4 py-3 text-sm hover:bg-slate-800"
                  >
                    Save Head
                  </button>
                </form>

                <form
                  action={setDepartmentStatus}
                  className="border-t border-slate-800 pt-5"
                >
                  <input
                    type="hidden"
                    name="department_id"
                    value={department.id}
                  />
                  <input type="hidden" name="active" value="false" />
                  <button
                    type="submit"
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
                  >
                    Deactivate Department
                  </button>
                </form>
              </article>
            ))
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Inactive Departments</h2>
            <p className="mt-1 text-sm text-slate-400">
              Reactivate departments when they are needed again.
            </p>
          </div>

          {inactiveDepartments.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              No inactive departments.
            </div>
          ) : (
            inactiveDepartments.map((department) => (
              <article
                key={department.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div>
                  <h3 className="font-semibold">{department.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {department.description || "No description provided."}
                  </p>
                </div>
                <form action={setDepartmentStatus}>
                  <input
                    type="hidden"
                    name="department_id"
                    value={department.id}
                  />
                  <input type="hidden" name="active" value="true" />
                  <button
                    type="submit"
                    className="rounded-xl border border-emerald-500/40 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/10"
                  >
                    Reactivate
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
