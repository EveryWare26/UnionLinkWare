import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";
import { completeOnboardingItem } from "./actions";

type Assignment = {
  id: string;
  program_id: string;
  due_at: string | null;
  completed_at: string | null;
};

type Program = { id: string; title: string; description: string | null };
type Item = {
  id: string;
  program_id: string;
  title: string;
  instructions: string | null;
  item_type: string;
  required: boolean;
  requires_verification: boolean;
  position: number;
};
type Completion = { assignment_id: string; item_id: string; verified_at: string | null };

export default async function OnboardingPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");

  const { data: assignments, error: assignmentError } = await supabase
    .from("onboarding_assignments")
    .select("id, program_id, due_at, completed_at")
    .eq("organization_id", membership.organization_id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (assignmentError) {
    return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl"><Link href="/" className="text-sm text-blue-700">← ULW workspace</Link><h1 className="mt-8 text-3xl font-semibold">Your onboarding</h1><p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Onboarding records are not available yet. Please contact your organization administrator.</p></div></main>;
  }

  const rows = (assignments ?? []) as Assignment[];
  const programIds = [...new Set(rows.map((assignment) => assignment.program_id))];
  const assignmentIds = rows.map((assignment) => assignment.id);

  const [{ data: programs }, { data: items }, { data: completions, error: completionError }] = await Promise.all([
    programIds.length
      ? supabase.from("onboarding_programs").select("id, title, description").in("id", programIds)
      : Promise.resolve({ data: [] }),
    programIds.length
      ? supabase.from("onboarding_items").select("id, program_id, title, instructions, item_type, required, requires_verification, position").in("program_id", programIds).order("position", { ascending: true })
      : Promise.resolve({ data: [] }),
    assignmentIds.length
      ? supabase.from("onboarding_item_completions").select("assignment_id, item_id, verified_at").in("assignment_id", assignmentIds).eq("completed_by", user.id)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const programRows = (programs ?? []) as Program[];
  const itemRows = (items ?? []) as Item[];
  const completionRows = (completions ?? []) as Completion[];
  const completionByKey = new Map(completionRows.map((completion) => [completion.assignment_id + ":" + completion.item_id, completion]));
  const isComplete = (assignmentId: string, item: Item) => {
    const completion = completionByKey.get(assignmentId + ":" + item.id);
    return Boolean(completion && (!item.requires_verification || completion.verified_at));
  };
  const requiredTotal = rows.reduce((total, assignment) => total + itemRows.filter((item) => item.program_id === assignment.program_id && item.required).length, 0);
  const requiredDone = rows.reduce((total, assignment) => total + itemRows.filter((item) => item.program_id === assignment.program_id && item.required && isComplete(assignment.id, item)).length, 0);
  const percent = requiredTotal ? Math.round(requiredDone / requiredTotal * 100) : 0;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-blue-700">← ULW workspace</Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">UnionLinkWare · Employee setup</p><p className="mt-2 text-xs font-semibold tracking-[.16em] text-blue-700">Everyone. Everywhere. Connected.</p>
        <h1 className="mt-2 text-3xl font-semibold">Your onboarding</h1>
        <p className="mt-3 text-slate-600">Review each assigned requirement and record your completion. Required items contribute to your onboarding progress.</p>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3"><span className="font-semibold">Required-item progress</span><span className="text-sm tabular-nums text-slate-500">{requiredDone} of {requiredTotal} complete</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: percent + "%" }} /></div>
          <p className="mt-2 text-xs text-slate-500">{percent}% complete</p>
        </section>

        {completionError && <p role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Completion status could not be fully loaded. Refresh this page or contact your administrator.</p>}

        <div className="mt-5 space-y-4">
          {rows.map((assignment) => {
            const program = programRows.find((row) => row.id === assignment.program_id);
            const programItems = itemRows.filter((item) => item.program_id === assignment.program_id);
            const requiredItems = programItems.filter((item) => item.required);
            const allRequiredDone = requiredItems.every((item) => completedKeys.has(assignment.id + ":" + item.id));
            return (
              <section key={assignment.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h2 className="text-lg font-semibold">{program?.title ?? "Assigned onboarding"}</h2><p className="mt-1 text-sm text-slate-500">{program?.description ?? "Complete the requirements assigned by your organization."}</p></div>
                  <span className={allRequiredDone ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"}>{allRequiredDone ? "Requirements complete" : "In progress"}</span>
                </div>
                {assignment.due_at && <p className="mt-3 text-xs text-slate-500">Due {new Date(assignment.due_at).toLocaleDateString()}</p>}
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  {programItems.map((item) => {
                    const completion = completionByKey.get(assignment.id + ":" + item.id);
                    const done = isComplete(assignment.id, item);
                    const awaitingVerification = Boolean(completion && item.requires_verification && !completion.verified_at);
                    return <div key={item.id} className="rounded-xl border border-slate-100 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">{item.title}</h3><span className="text-xs text-slate-500">{item.required ? "Required" : "Optional"} · {item.item_type.replaceAll("_", " ")}{item.requires_verification ? " · Manager verification" : ""}</span></div>
                      {item.instructions && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.instructions}</p>}
                      {item.item_type === "document" || item.item_type === "presentation" || item.item_type === "training_video" ? <p className="mt-2 text-xs text-slate-400">Training media is not attached yet. Contact your administrator if this item requires a file or video.</p> : null}
                      {done ? <p className="mt-3 text-sm font-semibold text-emerald-700">✓ {item.requires_verification ? "Verified by your manager" : "Completion recorded"}</p> : awaitingVerification ? <p className="mt-3 text-sm font-semibold text-amber-700">Submitted · awaiting manager verification</p> : <form action={completeOnboardingItem} className="mt-3"><input type="hidden" name="assignment_id" value={assignment.id}/><input type="hidden" name="item_id" value={item.id}/><button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white">Submit completion</button></form>}
                    </div>;
                  })}
                  {!programItems.length && <p className="text-sm text-slate-500">No requirements have been added to this program yet. Contact your administrator.</p>}
                </div>
              </section>
            );
          })}
          {!rows.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No onboarding programs have been assigned yet. Contact your company administrator if you expected an assignment.</div>}
        </div>
        <p className="mt-8 text-xs text-slate-400">Your company workspace access is controlled by organization policy. This page does not itself grant or remove workspace permissions.</p>
      </div>
    </main>
  );
}
