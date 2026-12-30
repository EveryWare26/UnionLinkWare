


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
  { title: "Leadership & Structure", description: "Executive leadership and reporting overview.", href: "/leadership", icon: Users },
  { title: "Management Center", description: "Organization-wide administration and controls.", href: "/organization-admin", icon: Settings2 },
  { title: "Employee Directory & Accounts", description: "View employees, manage roles and account access.", href: "/organization-admin/members", icon: Users },
  { title: "Administrator Access", description: "Review organization owners and administrator assignments.", href: "/organization-admin/administrators", icon: ShieldCheck },
  { title: "Permissions & Roles", description: "Review organization roles and access permissions.", href: "/organization-admin/permissions", icon: ShieldCheck },
  { title: "Department Management", description: "Manage departments and department heads.", href: "/organization-admin/departments", icon: Building2 },
  { title: "Reporting Structure", description: "Manage supervisors and employee reporting relationships.", href: "/organization-admin/reporting", icon: Users },
  { title: "Employee Onboarding", description: "Review onboarding programs and employee completion.", href: "/organization-admin/onboarding", icon: FileText },
  { title: "Invitations", description: "Invite people and manage organization invitations.", href: "/organization-admin/invitations", icon: ShieldCheck },
  { title: "Candidate Center", description: "Publish job opportunities and manage applicant pipelines.", href: "/organization-admin/candidates", icon: Users },
  { title: "Public Careers Board", description: "View published opportunities available to applicants.", href: "/careers", icon: FileText },
  { title: "Subscription & Licenses", description: "View company subscription and seat allocation.", href: "/organization-admin/subscription", icon: Layers3 },
  { title: "Company Card Controls", description: "Open company card administration.", href: "/organization-admin/cards", icon: ShieldCheck }
];

function showValue(value: string | null | undefined) {
  return value?.trim() || "Not provided yet";
}

export default async function CompanyOverview({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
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
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"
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
              <h1 className="text-2xl font-semibold text-slate-950">
                Company Overview
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500">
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

              <p className="mt-2 text-sm text-slate-500">
                Personalize your company's UnionLinkWare experience.
                Your organization name and details belong to your company.
              </p>

              <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-5" id="organization-profile">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Saved company information</p>
                    <h3 className="mt-1 text-xl font-semibold text-slate-950">{showValue(organization.name)}</h3>
                    <p className="mt-1 text-sm text-slate-600">{showValue(organization.description)}</p>
                  </div>
                  {canEdit && <a href="#edit-company-profile" className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Edit profile</a>}
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <p><span className="text-slate-500">Legal name</span><br/><strong>{showValue(organization.legal_name)}</strong></p>
                  <p><span className="text-slate-500">Business type</span><br/><strong>{showValue(organization.business_type)}</strong></p>
                  <p><span className="text-slate-500">Business email</span><br/><strong>{showValue(organization.email)}</strong></p>
                  <p><span className="text-slate-500">Business phone</span><br/><strong>{showValue(organization.phone)}</strong></p>
                  <p><span className="text-slate-500">Website</span><br/><strong>{showValue(organization.website)}</strong></p>
                  <p><span className="text-slate-500">Address</span><br/><strong>{showValue(address)}</strong></p>
                </div>
                <p className="mt-4 text-sm"><span className="font-semibold text-slate-700">Mission:</span> <span className="text-slate-600">{showValue(organization.mission)}</span></p>
              </div>
              {canEdit ? (
              <form id="edit-company-profile" action={updateOrganizationProfile} className="mt-6 space-y-5">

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
              ) : (
                <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">You have read-only access to this company profile. Contact an organization owner or administrator to request an update.</p>
              )}
            </section>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">
                Company Information Preview
              </h2>

              <h3 className="mt-4 text-xl font-semibold">
                {showValue(organization.name)}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                {showValue(organization.description)}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
                <p><strong>Owner:</strong> {showValue(ownerName)}</p>
                <p><strong>Business type:</strong> {showValue(organization.business_type)}</p>
                <p><strong>Email:</strong> {showValue(organization.email)}</p>
                <p><strong>Phone:</strong> {showValue(organization.phone)}</p>
                <p><strong>Website:</strong> {showValue(organization.website)}</p>
                <p><strong>Address:</strong> {showValue(address)}</p>
              </div>

              <div className="mt-5">
                <strong className="text-sm">Company Mission</strong>
                <p className="mt-2 text-sm text-slate-600">
                  {showValue(organization.mission)}
                </p>
              </div>
            </section>
          </>
        ) : null}

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-950">
            Organization Management
          </h2>

          <p className="mt-2 text-sm text-slate-500">Direct access to the company's working areas. These links open each function separately instead of nesting everything inside this overview.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(({ title, description, href, icon: Icon }) => (
              <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <Icon size={21} className="text-blue-700" />
                  <span className="text-blue-700 transition group-hover:translate-x-1">→</span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-5 text-slate-500">{description}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-blue-700">Open function →</p>
              </Link>
            ))}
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
