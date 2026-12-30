import Link from "next/link";
import {
  ArrowLeft, BookOpen, BriefcaseBusiness, Building2, FileCheck2,
  FolderOpen, GraduationCap, HeartHandshake, LifeBuoy, LockKeyhole,
  Search, ShieldCheck, Users
} from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

const collections = [
  {
    title: "Company Policies",
    description: "Workplace policies, standards of conduct, privacy guidance and company procedures.",
    icon: ShieldCheck,
    audience: "All employees",
  },
  {
    title: "Benefits & People",
    description: "Benefits information, leave guidance, employee support and people operations resources.",
    icon: HeartHandshake,
    audience: "Employees",
  },
  {
    title: "Training & Onboarding",
    description: "New-hire learning paths, training materials, acknowledgments and required checklists.",
    icon: GraduationCap,
    audience: "Assigned employees",
  },
  {
    title: "Operations & Safety",
    description: "Operating procedures, emergency guidance, site information and safety references.",
    icon: BriefcaseBusiness,
    audience: "Role-based access",
  },
  {
    title: "Forms & Documents",
    description: "Approved forms, templates, reference documents and downloadable company materials.",
    icon: FileCheck2,
    audience: "Role-based access",
  },
  {
    title: "Help & Support",
    description: "Internal support contacts, system guidance and answers to common workplace questions.",
    icon: LifeBuoy,
    audience: "All employees",
  },
];

export default async function CompanyResourcesPage() {
  const { user, membership, requiresSelection } = await getOrganizationContext();

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8">
          <LockKeyhole className="text-blue-700" size={28} />
          <h1 className="mt-4 text-2xl font-semibold text-slate-950">Company Resources Hub</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in to access your organization’s resource center.</p>
          <Link href="/login" className="mt-5 inline-flex rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Sign in</Link>
        </div>
      </main>
    );
  }

  const needsOrganization = !membership || requiresSelection;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-6 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700">
            <ArrowLeft size={17} /> Back to Workspace
          </Link>
          <div className="mt-7 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><FolderOpen size={24} /></div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">Organization workspace</div>
              <h1 className="text-2xl font-semibold text-slate-950">Company Resources Hub</h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
            One organized place for company policies, employee information, training, forms and operational guidance.
          </p>
          <p className="mt-2 text-xs font-semibold tracking-[.14em] text-blue-700">Connecting Companies to Communities.</p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
        {needsOrganization ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold"><Building2 size={18} /> Select an organization</div>
            <p className="mt-2">Choose an active organization from your workspace dashboard to view its resource collections.</p>
            <Link href="/" className="mt-4 inline-flex font-semibold underline underline-offset-4">Return to dashboard</Link>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-950"><BookOpen size={18} /> Organization knowledge center</div>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-900/80">
                    Resource collections are structured and ready for organization-managed content. Documents will appear here after secure storage and access rules are configured.
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-blue-200 bg-white px-4 py-3 text-center">
                  <div className="text-2xl font-semibold text-blue-900">0</div>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-blue-700">Published files</div>
                </div>
              </div>
            </section>

            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">Manage company documents</h2>
                <p className="mt-1 text-sm text-slate-600">Open the document library foundation for categories, versioning and acknowledgment workflows.</p>
              </div>
              <Link href="/company-resources/documents" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Open Document Center</Link>
            </div>

            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Resource collections</h2>
                <p className="mt-1 text-sm text-slate-500">Organized by the kind of information employees need.</p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs text-slate-500"><Users size={15} /> Access will follow organization roles</div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {collections.map(({ title, description, icon: Icon, audience }) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={20} /></div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">In setup</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-950">{title}</h3>
                  <p className="mt-2 min-h-16 text-sm leading-6 text-slate-600">{description}</p>
                  <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">Intended audience: {audience}</div>
                </article>
              ))}
            </div>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><LockKeyhole size={19} /></div>
                <div>
                  <h2 className="font-semibold text-slate-950">Secure publishing is the next step</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    File uploads and downloads are intentionally not enabled yet. Before publishing company documents, ULW needs private organization-scoped storage, role-checked upload and download policies, file validation, and an audit trail. This prevents one organization or employee from accessing another organization’s materials.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-500"><LockKeyhole size={14} /> No files are currently exposed or shared from this page.</div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
