


import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Users,
  MapPin,
  ShieldCheck,
  Settings2,
  FileText,
  Layers3,
  Save
} from "lucide-react";
import { getOrganizationContext } from "../../lib/supabase/organization-context";
import { updateOrganizationProfile } from "./actions";

const sections = [
  { title: "Leadership & Structure", description: "Executive leadership, departments, management and reporting hierarchy.", href: "/leadership", icon: Users },
  { title: "Management Center", description: "Organization administration and controls.", href: "/organization-admin", icon: Settings2 },
  { title: "Employee Directory", description: "Review employees, roles and organization accounts.", href: "/organization-admin/members", icon: Users },
  { title: "Invitations", description: "Invite employees and manage organization invitations.", href: "/organization-admin/invitations", icon: ShieldCheck },
  { title: "Employee Onboarding", description: "Manage onboarding programs and employee completion.", href: "/organization-admin/onboarding", icon: FileText },
  { title: "Subscription & Licenses", description: "View company subscription and seat allocation.", href: "/organization-admin/subscription", icon: Layers3 },
  { title: "Company Card Controls", description: "Review company card administration.", href: "/organization-admin/cards", icon: ShieldCheck },
  { title: "Company Resources Hub", description: "Access company documents, policies and approved resources.", href: "/company-resources", icon: FileText },
  { title: "Career Pathways & Hire US", description: "Connect students, schools and employers with career opportunities.", href: "/hire-us", icon: Users },
  { title: "Company Locations", description: "Office locations and operating regions.", icon: MapPin },
  { title: "Policies & Governance", description: "Company policies, approval rules and operating procedures.", icon: ShieldCheck }
];

function showValue(value: string | null | undefined) {
  return value?.trim() || "Not provided yet";
}

export default async function CompanyOverview({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string; edit?: string }>;
}) {
  const params = await searchParams;
  const isEditing = params.edit === "1";
  const { supabase, user, membership } = await getOrganizationContext();

  let organization: any = null;
  let ownerName = "";
  let loadError = "";

  if (user && membership) {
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
  } else if (!user) {
    loadError = "Please sign in to view your organization.";
  } else {
    loadError = "Choose an organization from your workspace dashboard.";
  }

  const address = organization
    ? [
        organization.address_line_1,
        organization.address_line_2,
        organization.city,
        organization.region,
        organization.postal_code,
        organization.country
      ].filter(Boolean).join(", ")
    : "";

  const canEdit = Boolean(user && membership && ["owner", "admin"].includes(membership.role));

  return (
    <main className="min-h-screen bg-[#f3f6fb] text-slate-950">
      <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Workspace
          </Link>

          <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_.72fr] lg:items-center"><div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700">
              <Building2 size={24} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">
                Organization
              </div>
              <h1 className="text-2xl font-semibold text-slate-950">
                Company Overview
              </h1>
            </div><div className="relative hidden h-36 overflow-hidden rounded-2xl lg:block"><img src="https://images.unsplash.com/photo-1758873268631-fa944fc5cad2?auto=format&fit=crop&fm=jpg&q=85&w=1800" alt="A diverse team of young professionals smiling together in a modern workplace" className="h-full w-full object-cover"/></div></div>

          <p className="mt-4 max-w-2xl text-sm font-medium leading-6 text-slate-700">
            Manage your company's identity, leadership, operations,
            policies and UnionLinkWare settings.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">

        {params.saved === "1" && (
          <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800">
            Company profile successfully saved.
          </div>
        )}

        {params.error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
            {params.error === "membership" && "Organization membership could not be verified."}
            {params.error === "unauthorized" && "You do not have permission to edit this organization."}
            {params.error === "name" && "Organization name is required."}
            {params.error === "save" && "Unable to save company information. Please try again."}
          </div>
        )}

        {loadError ? (
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            {loadError}
          </div>
        ) : organization ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Layers3 className="text-blue-700" size={20} />
                <h2 className="text-lg font-semibold text-slate-950">
                  Organization Profile
                </h2>
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-700">
                Personalize your company's UnionLinkWare experience.
                Your organization name and details belong to your company.
              </p>

              {isEditing && canEdit ? (
              <form action={updateOrganizationProfile} className="mt-6 space-y-5">

                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-semibold text-slate-900">
                    Company Identity
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Organization Name" name="name" value={organization.name} required />
                  <Field label="Legal Business Name" name="legal_name" value={organization.legal_name} />
                  <Field label="Business Type" name="business_type" value={organization.business_type} placeholder="e.g. Technology, Healthcare, Retail" />
                  <Field label="Company Website" name="website" value={organization.website} />
                </div>

                <div className="border-b border-slate-100 pb-3 pt-3">
                  <h3 className="font-semibold text-slate-900">
                    Contact Information
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Business Email" name="email" value={organization.email} type="email" />
                  <Field label="Business Phone" name="phone" value={organization.phone} />
                  <Field label="Company Logo URL" name="logo_url" value={organization.logo_url} />
                </div>

                <div className="border-b border-slate-100 pb-3 pt-3">
                  <h3 className="font-semibold text-slate-900">
                    Business Address
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Address Line 1" name="address_line_1" value={organization.address_line_1} />
                  <Field label="Address Line 2" name="address_line_2" value={organization.address_line_2} />
                  <Field label="City" name="city" value={organization.city} />
                  <Field label="State / Region" name="region" value={organization.region} />
                  <Field label="ZIP / Postal Code" name="postal_code" value={organization.postal_code} />
                  <Field label="Country" name="country" value={organization.country} />
                </div>

                <div className="border-b border-slate-100 pb-3 pt-3">
                  <h3 className="font-semibold text-slate-900">
                    Company Description & Mission
                  </h3>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Company Description
                  </label>
                  <textarea
                    name="description"
                    defaultValue={organization.description || ""}
                    rows={4}
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                    placeholder="Tell customers and employees about your company."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Company Mission
                  </label>
                  <textarea
                    name="mission"
                    defaultValue={organization.mission || ""}
                    rows={4}
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                    placeholder="Describe your company's mission and values."
                  />
                </div>

                <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                  Changes will update your organization's profile in Supabase.
                  Only authorized owners and administrators can save changes.
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-4 font-semibold text-white hover:bg-blue-800"
                >
                  <Save size={18} />
                  Save Company Profile
                </button>

              </form>
              ) : null}
            </section>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Company Information</h2>
                  <p className="mt-1 text-sm font-medium text-slate-700">Saved information for the currently selected organization.</p>
                </div>
                {canEdit && !isEditing && (
                  <Link href="/company-overview?edit=1" className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
                    <Settings2 size={16} /> Edit Company Information
                  </Link>
                )}
                {canEdit && isEditing && (
                  <Link href="/company-overview" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel editing</Link>
                )}
              </div>

              <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">{showValue(organization.name)}</h3>
              <p className="mt-1 text-sm font-medium text-slate-700">{showValue(organization.legal_name)}</p>

              <p className="mt-2 text-sm leading-6 text-slate-800">
                {showValue(organization.description)}
              </p>

              <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-900 sm:grid-cols-2">
                <p><strong>Primary contact:</strong> {showValue(ownerName)}</p>
                <p><strong>Legal business name:</strong> {showValue(organization.legal_name)}</p>
                <p><strong>Business type:</strong> {showValue(organization.business_type)}</p>
                <p><strong>Email:</strong> {showValue(organization.email)}</p>
                <p><strong>Phone:</strong> {showValue(organization.phone)}</p>
                <p><strong>Website:</strong> {showValue(organization.website)}</p>
                <p><strong>Business type:</strong> {showValue(organization.business_type)}</p>
                <p><strong>Country:</strong> {showValue(organization.country)}</p>
                <p><strong>Address:</strong> {showValue(address)}</p>
              </div>

              <div className="mt-5">
                <strong className="text-sm">Company Mission</strong>
                <p className="mt-2 text-sm text-slate-600">
                  {showValue(organization.mission)}
                </p>
              </div>
              {isEditing && !canEdit && (
                <p className="mt-4 text-sm text-amber-700">Only organization owners and administrators can edit company information.</p>
              )}
            </section>
          </>
        ) : null}

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-950">Organization Management</h2>
          <p className="mt-2 text-sm text-slate-500">Direct access to company workspaces. Items without an active route are clearly marked as under development.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(({ title, description, href, icon: Icon }) => {
              const card = <><div className="flex items-center justify-between"><Icon size={20} className="text-blue-700"/>{href ? <span className="text-blue-700">→</span> : <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold uppercase text-slate-500">In development</span>}</div><h3 className="mt-4 font-semibold text-slate-900">{title}</h3><p className="mt-2 text-sm text-slate-500">{description}</p><p className="mt-4 text-xs font-bold uppercase tracking-wide text-blue-800">{href ? "Open workspace →" : "Coming soon"}</p></>;
              return href ? <Link key={title} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg">{card}</Link> : <div key={title} className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">{card}</div>;
            })}
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 py-6 text-xs text-slate-400">
          UnionLinkWare · Organization Workspace
        </footer>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  value,
  type = "text",
  placeholder,
  required = false
}: {
  label: string;
  name: string;
  value: string | null;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        name={name}
        type={type}
        defaultValue={value || ""}
        placeholder={placeholder || label}
        required={required}
        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"
      />
    </div>
  );
}
