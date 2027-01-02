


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
  Save,
  Sparkles,
  Globe2,
  BriefcaseBusiness
} from "lucide-react";
import { getOrganizationContext } from "../../lib/supabase/organization-context";
import { updateOrganizationProfile } from "./actions";

const sections = [
  { title: "Leadership & Structure", description: "Executive leadership, departments, management and reporting hierarchy.", href: "/leadership", icon: Users, tone: "violet" },
  { title: "Management Center", description: "Organization administration and controls.", href: "/organization-admin", icon: Settings2, tone: "blue" },
  { title: "Employee Directory", description: "Review employees, roles and organization accounts.", href: "/organization-admin/members", icon: Users, tone: "teal" },
  { title: "Invitations", description: "Invite employees and manage organization invitations.", href: "/organization-admin/invitations", icon: ShieldCheck, tone: "amber" },
  { title: "Employee Onboarding", description: "Manage onboarding programs and employee completion.", href: "/organization-admin/onboarding", icon: FileText, tone: "rose" },
  { title: "Subscription & Licenses", description: "View company subscription and seat allocation.", href: "/organization-admin/subscription", icon: Layers3, tone: "indigo" },
  { title: "Company Card Controls", description: "Review company card administration.", href: "/organization-admin/cards", icon: ShieldCheck, tone: "emerald" },
  { title: "Company Resources Hub", description: "Access company documents, policies and approved resources.", href: "/company-resources", icon: FileText, tone: "sky" },
  { title: "Career Pathways & Hire US", description: "Connect candidates, schools and employers with career opportunities.", href: "/hire-us", icon: Users, tone: "orange" },
  { title: "School & Student Workspace", description: "School verification, student seats, schedules, grades, lunch funds and student safety.", href: "/school", icon: Users, tone: "blue" },
  { title: "Company Locations", description: "Office locations and operating regions.", icon: MapPin, tone: "cyan" },
  { title: "Policies & Governance", description: "Company policies, approval rules and operating procedures.", icon: ShieldCheck, tone: "slate" }
];

const toneStyles: Record<string, { icon: string; edge: string; wash: string; label: string }> = {
  violet: { icon: "bg-violet-100 text-violet-700", edge: "hover:border-violet-300", wash: "from-violet-50 to-white", label: "text-violet-700" },
  blue: { icon: "bg-blue-100 text-blue-700", edge: "hover:border-blue-300", wash: "from-blue-50 to-white", label: "text-blue-700" },
  teal: { icon: "bg-teal-100 text-teal-700", edge: "hover:border-teal-300", wash: "from-teal-50 to-white", label: "text-teal-700" },
  amber: { icon: "bg-amber-100 text-amber-700", edge: "hover:border-amber-300", wash: "from-amber-50 to-white", label: "text-amber-700" },
  rose: { icon: "bg-rose-100 text-rose-700", edge: "hover:border-rose-300", wash: "from-rose-50 to-white", label: "text-rose-700" },
  indigo: { icon: "bg-indigo-100 text-indigo-700", edge: "hover:border-indigo-300", wash: "from-indigo-50 to-white", label: "text-indigo-700" },
  emerald: { icon: "bg-emerald-100 text-emerald-700", edge: "hover:border-emerald-300", wash: "from-emerald-50 to-white", label: "text-emerald-700" },
  sky: { icon: "bg-sky-100 text-sky-700", edge: "hover:border-sky-300", wash: "from-sky-50 to-white", label: "text-sky-700" },
  orange: { icon: "bg-orange-100 text-orange-700", edge: "hover:border-orange-300", wash: "from-orange-50 to-white", label: "text-orange-700" },
  cyan: { icon: "bg-cyan-100 text-cyan-700", edge: "hover:border-cyan-300", wash: "from-cyan-50 to-white", label: "text-cyan-700" },
  slate: { icon: "bg-slate-200 text-slate-700", edge: "hover:border-slate-300", wash: "from-slate-100 to-white", label: "text-slate-700" }
};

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
    <main className="min-h-screen bg-[linear-gradient(180deg,#e8f1ff_0%,#edf0ff_30%,#e8f7fb_66%,#eeeaff_100%)] text-slate-950">
      <header className="relative overflow-hidden bg-[#101d3a] px-5 pb-8 pt-5 text-white md:px-10 md:pb-11">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl"/>
        <div className="pointer-events-none absolute -bottom-36 left-1/3 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl"/>
        <div className="relative mx-auto max-w-6xl">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 transition hover:text-white">
            <ArrowLeft size={17}/> Back to Workspace
          </Link>
          <div className="mt-7 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1b3764] via-[#18345a] to-[#26345f] shadow-2xl shadow-slate-950/20">
            <div className="grid lg:grid-cols-[1.1fr_.9fr]">
              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-200/25 bg-cyan-200/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-cyan-100">
                  <Sparkles size={13}/> Your organization at a glance
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-cyan-100 ring-1 ring-white/15"><Building2 size={25}/></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[.24em] text-blue-200">UnionLinkWare · Organization</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Company Overview</h1>
                  </div>
                </div>
                <p className="mt-5 max-w-xl text-sm leading-7 text-blue-50/85">A clear view of your company, your people and the tools that bring your organization together. Make this space your own.</p>
                <div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white"><Users size={15} className="text-cyan-200"/> People & leadership</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white"><ShieldCheck size={15} className="text-emerald-200"/> Operations & access</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white"><Globe2 size={15} className="text-amber-200"/> Company resources</span>
                </div>
              </div>
              <div className="relative min-h-[220px] overflow-hidden lg:min-h-[340px]">
                <img src="https://actiucdn.net/cdn-cgi/image/width%3D9999%2Cheight%3D800%2Cfit%3Dcontain%2Cformat%3Dauto%2Cquality%3D95/uploads/images/proyectos/OCAGLOBAL_06.jpg" alt="Bright contemporary corporate headquarters atrium with glass meeting rooms and open workspaces" className="absolute inset-0 h-full w-full object-cover"/>
                <div className="absolute inset-0 bg-gradient-to-r from-[#1b3764]/80 via-[#1b3764]/15 to-transparent lg:bg-gradient-to-r"/>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101d3a]/65 to-transparent"/>
                <div className="absolute bottom-5 right-5 rounded-2xl border border-white/20 bg-white/15 px-4 py-3 text-right shadow-lg backdrop-blur-md">
                  <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-100">Built around people</p>
                  <p className="mt-1 text-sm font-semibold text-white">One connected workplace</p>
                </div>
              </div>
            </div>
          </div>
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
            <section className="overflow-hidden rounded-3xl border border-white bg-white p-6 shadow-[0_18px_55px_-35px_rgba(30,64,175,.35)] ring-1 ring-slate-200/80 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-700"><Layers3 size={21} /></span>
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

            <section className="mt-6 overflow-hidden rounded-3xl border border-white bg-white p-6 shadow-[0_18px_55px_-35px_rgba(30,64,175,.35)] ring-1 ring-slate-200/80 sm:p-7">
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

              <div className="mt-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100"><BriefcaseBusiness size={26}/></div>
                  <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">Your company</p>
                    <h3 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950">{showValue(organization.name)}</h3>
              <p className="mt-1 text-sm font-medium text-slate-600">{showValue(organization.legal_name)}</p></div></div></div>

              <p className="mt-2 text-sm leading-6 text-slate-800">
                {showValue(organization.description)}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Primary contact</strong><span className="mt-1 block font-medium text-slate-900">{showValue(ownerName)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Legal business name</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.legal_name)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Business type</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.business_type)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Email</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.email)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Phone</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.phone)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Website</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.website)}</span></p>
                <p><strong>Business type:</strong> {showValue(organization.business_type)}</p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Country</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(organization.country)}</span></p>
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4"><strong className="block text-[10px] uppercase tracking-wider text-slate-500">Address</strong><span className="mt-1 block break-words font-medium text-slate-900">{showValue(address)}</span></p>
              </div>

              <div className="mt-5 rounded-2xl border border-amber-100 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
                <div className="flex items-center gap-2"><Sparkles size={16} className="text-amber-700"/><strong className="text-sm text-amber-950">Company Mission</strong></div>
                <p className="mt-2 text-sm leading-6 text-slate-700">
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
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Your company workspace</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Organization Management</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Everything your organization needs, thoughtfully brought together in one place.</p>
            </div>
            <span className="rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 shadow-sm">{sections.length} workspace areas</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(({ title, description, href, icon: Icon, tone }) => {
              const style = toneStyles[tone] || toneStyles.blue;
              const card = <><div className="flex items-start justify-between gap-3"><span className={`grid h-12 w-12 place-items-center rounded-2xl ${style.icon}`}><Icon size={22}/></span>{href ? <span className={`rounded-full bg-white/80 px-2.5 py-1 text-xs font-bold ${style.label}`}>Explore ↗</span> : <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold uppercase text-slate-600">In development</span>}</div><h3 className="mt-5 font-bold text-slate-950">{title}</h3><p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-600">{description}</p><div className={`mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold uppercase tracking-wide ${style.label}`}><span>{href ? "Open workspace" : "Coming soon"}</span>{href ? <span className="text-base transition group-hover:translate-x-1">→</span> : <span>•</span>}</div></>;
              return href ? <Link key={title} href={href} className={`group rounded-2xl border border-slate-200 bg-gradient-to-br ${style.wash} p-5 shadow-[0_10px_30px_-24px_rgba(15,23,42,.4)] transition duration-200 hover:-translate-y-1 hover:shadow-lg ${style.edge}`}>{card}</Link> : <div key={title} className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 opacity-85">{card}</div>;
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
