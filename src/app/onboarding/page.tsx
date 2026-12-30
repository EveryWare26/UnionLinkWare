import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

export default async function OnboardingPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  const { data: assignments } = await supabase
    .from("onboarding_assignments")
    .select("id, program_id, due_at, completed_at")
    .eq("organization_id", membership.organization_id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  const programIds = (assignments ?? []).map((a: any) => a.program_id);
  const { data: programs } = programIds.length
    ? await supabase.from("onboarding_programs").select("id, title, description").in("id", programIds)
    : { data: [] };

  const completed = (assignments ?? []).filter((a: any) => a.completed_at).length;
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900">
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-blue-700">← ULW workspace</Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">UnionLinkWare · Employee setup</p>
      <h1 className="mt-2 text-3xl font-semibold">Your onboarding</h1>
      <p className="mt-3 text-slate-600">Complete the training and checklist items assigned by your organization. Your restricted employee workspace remains unavailable until required onboarding is complete and approved.</p>
      <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between"><span className="font-semibold">Program progress</span><span className="text-sm text-slate-500">{completed} of {(assignments ?? []).length} programs completed</span></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{width: (assignments?.length ? completed / assignments.length * 100 : 0) + "%"}} /></div>
      </div>
      <div className="mt-5 space-y-3">
        {(assignments ?? []).map((assignment: any) => {
          const program = (programs ?? []).find((p: any) => p.id === assignment.program_id);
          return <section key={assignment.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{program?.title ?? "Assigned onboarding"}</h2><p className="mt-1 text-sm text-slate-500">{program?.description ?? "Complete the requirements assigned by your organization."}</p></div><span className={assignment.completed_at ? "text-xs font-semibold text-emerald-700" : "text-xs font-semibold text-amber-700"}>{assignment.completed_at ? "Completed" : "In progress"}</span></div>
            {assignment.due_at && <p className="mt-3 text-xs text-slate-500">Due {new Date(assignment.due_at).toLocaleDateString()}</p>}
          </section>;
        })}
        {!assignments?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No onboarding programs have been assigned yet. Contact your company administrator if you expected an assignment.</div>}
      </div>
      <p className="mt-8 text-xs text-slate-400">Training materials and completion actions will appear here as your organization publishes its onboarding program.</p>
    </div>
  </main>;
}
