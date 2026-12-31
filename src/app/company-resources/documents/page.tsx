import Link from "next/link";
import {
  ArrowLeft, Archive, CheckCircle2, Clock3, FileCheck2,
  FileText, FolderOpen, LockKeyhole, ShieldCheck, Upload, Users
} from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

const categories = [
  { name: "Company Policies", detail: "Code of conduct, workplace standards and policy notices", count: "0" },
  { name: "Benefits & People", detail: "Benefits guides, leave information and people operations", count: "0" },
  { name: "Training & Onboarding", detail: "Learning materials, training guides and required reading", count: "0" },
  { name: "Operations & Safety", detail: "Standard procedures, emergency plans and safety references", count: "0" },
  { name: "Forms & Templates", detail: "Approved forms, templates and reusable documents", count: "0" },
  { name: "Department Resources", detail: "Team-specific reference material and work instructions", count: "0" },
];

const workflow = [
  { title: "Draft", detail: "Prepare content and confirm its owner, category and audience.", icon: FileText },
  { title: "Review & publish", detail: "An authorized reviewer approves the exact version for release.", icon: CheckCircle2 },
  { title: "Track acknowledgments", detail: "Assign required reading and monitor completion by employee.", icon: Users },
  { title: "Archive", detail: "Retain prior versions and retire superseded documents.", icon: Archive },
];

export default async function DocumentManagementPage() {
  const { user, membership, requiresSelection } = await getOrganizationContext();

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8">
          <LockKeyhole className="text-blue-700" size={28} />
          <h1 className="mt-4 text-2xl font-semibold text-slate-950">Document Management Center</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in to access your organization’s document workspace.</p>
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
          <Link href="/company-resources" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700">
            <ArrowLeft size={17} /> Company Resources Hub
          </Link>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><FolderOpen size={24} /></div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">Organization workspace</div>
                <h1 className="text-2xl font-semibold text-slate-950">Document Management Center</h1>
              </div>
            </div>
            <button type="button" disabled title="Secure document storage is not configured yet" className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500">
              <Upload size={16} /> Upload document
            </button>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">
            A controlled library for company documents, policy versions, department resources and employee acknowledgments.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
        {needsOrganization ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold"><LockKeyhole size={18} /> Select an organization</div>
            <p className="mt-2">Choose an active organization from your workspace dashboard before opening its document library.</p>
            <Link href="/" className="mt-4 inline-flex font-semibold underline underline-offset-4">Return to dashboard</Link>
          </section>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><FileText size={16}/> Published documents</div><div className="mt-3 text-3xl font-semibold text-slate-950">0</div><p className="mt-1 text-xs text-slate-500">No live documents yet</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Clock3 size={16}/> Awaiting review</div><div className="mt-3 text-3xl font-semibold text-slate-950">0</div><p className="mt-1 text-xs text-slate-500">No review queue configured</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><CheckCircle2 size={16}/> Acknowledgments due</div><div className="mt-3 text-3xl font-semibold text-slate-950">0</div><p className="mt-1 text-xs text-slate-500">Tracking not yet enabled</p></div>
            </section>

            <section className="mt-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-lg font-semibold text-slate-950">Document library</h2><p className="mt-1 text-sm text-slate-500">Categories are prepared; no documents have been uploaded.</p></div>
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">Library setup</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {categories.map((category) => (
                  <article key={category.name} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><FileCheck2 size={19}/></div><span className="text-xs font-medium text-slate-400">{category.count} files</span></div>
                    <h3 className="mt-4 font-semibold text-slate-950">{category.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{category.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            {["owner", "admin"].includes(membership?.role ?? "") && (
              <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">Versioning & publishing</h2>
                  <p className="mt-1 text-sm text-slate-600">Review the controlled document release and version-retention workflow.</p>
                </div>
                <Link href="/company-resources/documents/versions" className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open Versioning Center</Link>
              </section>
            )}

            {["owner", "admin", "manager"].includes(membership?.role ?? "") && (
              <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-slate-950">Administrator assignment & review</h2>
                  <p className="mt-1 text-sm text-slate-600">Prepare required reading assignments and review completion workflows.</p>
                </div>
                <Link href="/company-resources/documents/manage" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Open Assignment Center</Link>
              </section>
            )}

            <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">Employee policy acknowledgments</h2>
                <p className="mt-1 text-sm text-slate-600">Preview the employee-facing space for required reading and policy confirmations.</p>
              </div>
              <Link href="/company-resources/acknowledgments" className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open Acknowledgments</Link>
            </section>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex items-center gap-2"><ShieldCheck size={19} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Document lifecycle</h2></div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {workflow.map(({ title, detail, icon: Icon }, index) => (
                  <div key={title} className="relative">
                    <div className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon size={18}/></div><span className="text-xs font-semibold text-slate-400">0{index + 1}</span></div>
                    <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="flex items-center gap-2"><ShieldCheck size={19} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Role-based document access</h2></div>
                <p className="mt-2 text-sm leading-6 text-slate-600">Your current organization role is <strong className="capitalize">{membership?.role ?? "unassigned"}</strong>. Final access will be checked on every server request against the active organization membership and the document’s audience rules.</p>
                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"><span>Owner / Admin</span><span className="font-semibold">Manage library</span></div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"><span>Manager</span><span className="font-semibold">Assigned management</span></div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"><span>Employee / Student / Viewer</span><span className="font-semibold">Authorized content only</span></div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"><span>Employer / Counselor</span><span className="font-semibold">Scoped resources only</span></div>
                </div>
                <p className="mt-3 text-xs text-slate-500">This is the planned permission model, not an active grant of access. Department-level rules and server-side policies still need implementation and testing.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="flex items-center gap-2"><CheckCircle2 size={19} className="text-blue-700"/><h2 className="font-semibold text-slate-950">Required acknowledgments</h2></div>
                <p className="mt-2 text-sm leading-6 text-slate-600">When a published policy requires acknowledgment, the system will assign it to the applicable employees and track each response against the exact document version.</p>
                <ul className="mt-4 space-y-3 text-xs text-slate-600">
                  <li className="flex gap-2"><CheckCircle2 size={15} className="shrink-0 text-slate-400"/> Employee confirms they reviewed the assigned version.</li>
                  <li className="flex gap-2"><CheckCircle2 size={15} className="shrink-0 text-slate-400"/> Completion time and version are recorded.</li>
                  <li className="flex gap-2"><CheckCircle2 size={15} className="shrink-0 text-slate-400"/> Managers see completion status only within their authorized scope.</li>
                  <li className="flex gap-2"><CheckCircle2 size={15} className="shrink-0 text-slate-400"/> Re-published material can trigger a new acknowledgment when required.</li>
                </ul>
                <p className="mt-3 text-xs text-slate-500">Acknowledgment records and reminders are not active yet.</p>
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 md:p-6">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-amber-700"><LockKeyhole size={19}/></div>
                <div>
                  <h2 className="font-semibold text-amber-950">Uploads and publishing are not enabled</h2>
                  <p className="mt-2 text-sm leading-6 text-amber-900/80">
                    This is the document-library interface foundation, not a live file repository. Secure private storage, organization-scoped policies, role and department authorization, file validation, version retention and audit logging must be implemented and tested before uploads, downloads or publishing can be activated.
                  </p>
                  <p className="mt-3 text-xs font-medium text-amber-900">No files are being stored, shared or represented as live records on this page.</p>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
