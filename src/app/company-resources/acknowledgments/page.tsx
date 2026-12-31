import Link from "next/link";
import {
  ArrowLeft, BellRing, CheckCircle2, Clock3, FileCheck2,
  LockKeyhole, ShieldCheck
} from "lucide-react";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

export default async function DocumentAcknowledgmentsPage() {
  const { user, membership, requiresSelection } = await getOrganizationContext();

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8">
          <LockKeyhole className="text-blue-700" size={28} />
          <h1 className="mt-4 text-2xl font-semibold text-slate-950">Policy Acknowledgments</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in to access your organization’s acknowledgment workspace.</p>
          <Link href="/login" className="mt-5 inline-flex rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Sign in</Link>
        </div>
      </main>
    );
  }

  const needsOrganization = !membership || requiresSelection;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-6 md:px-10">
        <div className="mx-auto max-w-5xl">
          <Link href="/company-resources/documents" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700">
            <ArrowLeft size={17} /> Document Management Center
          </Link>
          <div className="mt-7 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-700"><FileCheck2 size={24}/></div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-blue-700">Organization workspace</div>
              <h1 className="text-2xl font-semibold text-slate-950">Policy Acknowledgments</h1>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">A future employee view for required policies, assigned reading, due dates and version-specific confirmations.</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
        {needsOrganization ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold"><LockKeyhole size={18}/> Select an organization</div>
            <p className="mt-2">Choose an active organization from your workspace dashboard first.</p>
            <Link href="/" className="mt-4 inline-flex font-semibold underline underline-offset-4">Return to dashboard</Link>
          </section>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><BellRing size={16}/> Assigned to you</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Assignment service not connected</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Clock3 size={16}/> Due soon</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Due-date tracking not connected</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><CheckCircle2 size={16}/> Completed</div><div className="mt-3 text-3xl font-semibold text-slate-950">—</div><p className="mt-1 text-xs text-slate-500">Acknowledgment records not connected</p></div>
            </section>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><FileCheck2 size={19}/></div>
                <div>
                  <h2 className="font-semibold text-slate-950">No acknowledgment assignments are displayed</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">This page is a UI foundation only. It does not query a live assignment table, and the dash values above do not represent a verified count of outstanding or completed policies.</p>
                </div>
              </div>
            </section>

            <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-950"><ShieldCheck size={18}/> How acknowledgments will work</div>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-blue-950/80">
                <li>An authorized company administrator publishes a policy and assigns it to the correct audience.</li>
                <li>Employees receive the exact version assigned to them, with a due date where applicable.</li>
                <li>The employee reviews the document and confirms acknowledgment.</li>
                <li>The system records the employee, document version and confirmation time for authorized review.</li>
              </ol>
              <p className="mt-3 text-xs text-blue-900/70">No acknowledgment can be submitted from this page yet.</p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
