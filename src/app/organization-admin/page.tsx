import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

const modules = [
  {
    title: "Member Directory",
    description: "View organization members, roles, and membership information.",
    href: "/organization-admin/members",
    icon: "👥",
  },
  {
    title: "Administrator Access",
    description: "Assign and manage organization administrator access.",
    href: "/organization-admin/administrators",
    icon: "🛡️",
  },
  {
    title: "Permissions & Roles",
    description: "Manage organizational roles and access permissions.",
    href: "/organization-admin/permissions",
    icon: "🔐",
  },
  {
    title: "Department Management",
    description: "Manage departments, department heads, and assignments.",
    href: "/organization-admin/departments",
    icon: "🏢",
  },
  {
    title: "Reporting Structure",
    description: "Manage supervisors and employee reporting relationships.",
    href: "/organization-admin/reporting",
    icon: "🌐",
  },
  {
    title: "Account Management",
    description: "Manage account activation and access status.",
    href: "/organization-admin/accounts",
    icon: "⚙️",
  },
  {
    title: "Employee Onboarding",
    description: "Create training programs, required checklists, and employee assignments.",
    href: "/organization-admin/onboarding",
    icon: "🎓",
  },
  {
    title: "Community Storefront",
    description: "Publish your company community profile and products for local supporters.",
    href: "/organization-admin/community-storefront",
    icon: "🛍️",
  },
  {
    title: "Community Impact",
    description: "View verified local hiring and active employee support indicators.",
    href: "/organization-admin/community-impact",
    icon: "🌱",
  },
  {
    title: "Candidate Center",
    description: "Publish job opportunities and manage the candidate pipeline.",
    href: "/organization-admin/candidates",
    icon: "🧑‍💼",
  },
  {
    title: "Company Cards",
    description: "Manage company-card visibility, spending controls, transaction oversight, and future mobile wallet provisioning.",
    href: "/organization-admin/cards",
    icon: "💳",
  },
  {
    title: "Subscription & Licenses",
    description: "Review company subscription status and purchased, assigned, and available licenses.",
    href: "/organization-admin/subscription",
    icon: "💳",
  },
  {
    title: "Company Profile",
    description: "View and update saved company identity and contact information.",
    href: "/company-overview",
    icon: "🏢",
  },
];

export default async function OrganizationAdminPage() {
  const { supabase, user, membership: actor } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!actor) redirect("/");

  if (!actor || !["owner", "admin"].includes(actor.role)) {
    redirect("/leadership");
  }



  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/leadership"
          className="text-sm text-sky-400 hover:text-sky-300"
        >
          ← Leadership & Structure
        </Link>

        <header className="mt-8">
          <p className="text-sm uppercase tracking-[0.2em] text-sky-400">
            UnionLinkWare
          </p>

          <h1 className="mt-2 text-3xl font-semibold">
            Management Center
          </h1>

          <p className="mt-3 text-slate-400">
            Centralized organization administration,
            access management, and operational controls.
          </p>

          <div className="mt-5 inline-flex rounded-lg border border-slate-700 px-4 py-2">
            <span className="text-sm text-slate-400">
              Your access:{" "}
            </span>
            <span className="ml-2 text-sm font-semibold text-emerald-400">
              {actor.role.toUpperCase()}
            </span>
          </div>
        </header>

        <section className="mt-9">
          <h2 className="text-xl font-semibold">
            Administrative Modules
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Select a management area to continue.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-sky-500 hover:bg-slate-800"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">
                    {item.icon}
                  </span>

                  <span className="text-xl text-sky-400 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>

                <p className="mt-4 text-sm font-medium text-sky-400">
                  Open Management →
                </p>
              </Link>
            ))}
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-800 pt-5 text-xs text-slate-500">
          UnionLinkWare Administrative Management
        </footer>

      </div>
    </main>
  );
}
