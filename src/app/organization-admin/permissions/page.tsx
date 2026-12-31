
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

const roleDetails = [
  {
    role: "Owner",
    description: "Highest organization authority and ownership control.",
    permissions: [
      "Manage organization administration",
      "Assign administrator roles",
      "Manage organization members",
      "Manage departments and reporting",
      "Control organization settings",
    ],
  },
  {
    role: "Admin",
    description: "Organization-wide administrative management.",
    permissions: [
      "Manage eligible organization members",
      "Update eligible membership roles",
      "Manage account activation",
      "Review organization structure",
    ],
  },
  {
    role: "Manager",
    description: "Supervisory and operational management.",
    permissions: [
      "Manage assigned team operations",
      "Review employee activity",
      "Support departmental workflows",
    ],
  },
  {
    role: "Employee",
    description: "Standard employee access.",
    permissions: [
      "Access authorized employee features",
      "Use assigned company resources",
      "Submit authorized requests",
    ],
  },
  {
    role: "Student",
    description: "Student and career development access.",
    permissions: [
      "Access career development resources",
      "View assigned opportunities",
      "Participate in approved programs",
    ],
  },
  {
    role: "Employer",
    description: "Employer and workforce opportunity access.",
    permissions: [
      "Manage approved employer information",
      "Review eligible opportunities",
      "Participate in workforce programs",
    ],
  },
  {
    role: "Counselor",
    description: "Student guidance and support access.",
    permissions: [
      "Access authorized student resources",
      "Support career development activities",
      "Assist with approved student programs",
    ],
  },
  {
    role: "Viewer",
    description: "Restricted read-only organizational access.",
    permissions: [
      "View explicitly authorized information",
      "Access permitted organizational resources",
    ],
  },
];

export default async function PermissionsPage() {
  const { supabase, user, membership: actor } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!actor) redirect("/");

  if (!actor || !["owner", "admin"].includes(actor.role)) {
    redirect("/leadership");
  }

  const { data: memberships, error } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("organization_id", actor.organization_id)
    .eq("active", true);

  if (error) throw new Error(error.message);

  const roleCounts = (memberships ?? []).reduce(
    (counts: Record<string, number>, member) => {
      counts[member.role] = (counts[member.role] || 0) + 1;
      return counts;
    },
    {}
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
            Permissions & Roles
          </h1>

          <p className="mt-3 text-slate-400">
            Review organizational roles, responsibilities,
            and administrative access boundaries.
          </p>
        </header>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Active Membership Overview
          </h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {roleDetails.map((item) => (
              <div
                key={item.role}
                className="rounded-xl border border-slate-800 bg-slate-950 p-4"
              >
                <p className="text-sm text-slate-400">
                  {item.role}
                </p>
                <p className="mt-2 text-2xl font-semibold">
                  {roleCounts[item.role.toLowerCase()] || 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Active members
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">
            Organizational Role Definitions
          </h2>

          <div className="mt-5 space-y-4">
            {roleDetails.map((item) => (
              <article
                key={item.role}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="text-lg font-semibold">
                  {item.role}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {item.description}
                </p>

                <div className="mt-4 border-t border-slate-800 pt-4">
                  <h4 className="text-sm font-medium text-sky-400">
                    Intended responsibilities
                  </h4>

                  <ul className="mt-3 space-y-2">
                    {item.permissions.map((permission) => (
                      <li
                        key={permission}
                        className="flex gap-2 text-sm text-slate-300"
                      >
                        <span className="text-emerald-400">✓</span>
                        {permission}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-amber-500/30 bg-slate-900 p-5">
          <h2 className="font-semibold text-amber-300">
            Security & Access Control
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            These role definitions describe intended responsibilities.
            Actual permissions must also be enforced by server-side
            authorization and Supabase Row Level Security policies.
            This page does not independently grant permissions.
          </p>
        </section>

        <div className="mt-6">
          <Link
            href="/organization-admin/members"
            className="inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
          >
            Manage Member Roles →
          </Link>
        </div>

        <div className="mt-6">
          <Link href="/organization-admin/travel-permissions" className="inline-flex rounded-lg border border-cyan-500/40 px-5 py-3 text-sm font-semibold text-cyan-300 hover:bg-cyan-500/10">
            Manage Travel Permissions →
          </Link>
        </div>

      </div>
    </main>
  );
}
