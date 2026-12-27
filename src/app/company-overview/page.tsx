

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Users,
  MapPin,
  ShieldCheck,
  Settings2,
  FileText,
  Layers3
} from "lucide-react";
import { createSupabaseServerClient } from "../../lib/supabase/server";

const sections = [
  {
    title: "Organization Profile",
    description: "Company name, identity, business information and organizational details.",
    icon: Building2
  },
  {
    title: "Leadership & Structure",
    description: "Executive leadership, departments, management and reporting hierarchy.",
    icon: Users
  },
  {
    title: "Company Locations",
    description: "Office locations, operating regions and organizational addresses.",
    icon: MapPin
  },
  {
    title: "Policies & Governance",
    description: "Company policies, permissions, approval rules and operating procedures.",
    icon: ShieldCheck
  },
  {
    title: "Platform Configuration",
    description: "Manage organizational settings and enabled UnionLinkWare modules.",
    icon: Settings2
  },
  {
    title: "Company Specifications",
    description: "Centralized company documentation and platform requirements.",
    icon: FileText
  }
];

function showValue(value: string | null | undefined) {
  return value?.trim() || "Not provided yet";
}

export default async function CompanyOverview() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  let organization: any = null;
  let ownerName = "";
  let loadError = "";

  if (user) {
    const { data: membership, error: membershipError } =
      await supabase
        .from("organization_memberships")
        .select("organization_id, role")
        .eq("user_id", user.id)
        .eq("active", true)
        .limit(1)
        .maybeSingle();

    if (membershipError) {
      loadError = `Membership error: ${membershipError.message} (Code: ${membershipError.code})`;
    } else if (membership) {
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", membership.organization_id)
        .maybeSingle();

      if (error) {
        loadError = "Unable to load company information.";
      } else {
        organization = data;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      ownerName = profile?.full_name || "";
    } else {
      loadError = "No active organization membership was found.";
    }
  } else {
    loadError = "Please sign in to view your organization.";
  }

  const address = organization
    ? [
        organization.address_line_1,
        organization.address_line_2,
        organization.city,
        organization.region,
        organization.postal_code,
        organization.country
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
          >
            <ArrowLeft size={17} />
            Back to Workspace
          </Link>

          <div className="mt-7 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700">
              <Building2 size={24} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">
                Organization
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                Company Overview
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500">
            Your central location for organizational identity, leadership,
            company operations, policies and UnionLinkWare platform specifications.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Layers3 size={18} className="text-blue-700" />
            Organization foundation
          </div>

          {loadError ? (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              {loadError}
            </p>
          ) : (
            <>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">
                {showValue(organization?.name)}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Organization account connected to Supabase.
              </p>
              <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                Organization record successfully loaded.
              </div>
            </>
          )}
        </div>

        {organization && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">
              Company information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Information currently stored in your organization record.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Organization name
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {showValue(organization.name)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Legal business name
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(organization.legal_name)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Organization owner
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {showValue(ownerName)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Business type
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(organization.business_type)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Email
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(organization.email)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Phone
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(organization.phone)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Website
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(organization.website)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Address
                </p>
                <p className="mt-1 text-sm text-slate-900">
                  {showValue(address)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold uppercase text-slate-400">
                Company description
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {showValue(organization.description)}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase text-slate-400">
                Company mission
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {showValue(organization.mission)}
              </p>
            </div>
          </section>
        )}

        <div className="mb-5 mt-9">
          <h2 className="text-lg font-semibold text-slate-950">
            Organization management
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Core areas of your company workspace.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {sections.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={19} />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {title}
                </h3>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                {description}
              </p>
              <div className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Configuration pending
              </div>
            </div>
          ))}
        </div>

        <footer className="mt-10 border-t border-slate-200 py-6 text-xs text-slate-400">
          UnionLinkWare · Organization Workspace
        </footer>
      </div>
    </main>
  );
}
