import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { createCandidatePortalInvitation } from "../../candidate-invitations/actions";

export default async function InviteCandidatePage() {
  const { user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner","admin","manager","employee"].includes(membership.role)) redirect("/");
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-2xl">
    <Link href="/candidate-portal" className="text-sm text-blue-700">← Candidate Portal</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Company talent referrals</p>
    <h1 className="mt-2 text-3xl font-semibold">Invite a candidate</h1>
    <p className="mt-3 text-slate-600">Invite a person to your company’s candidate portal using their email address. They will create a personal ULW account or sign in before accessing opportunities.</p>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
      <p className="text-sm text-slate-600">Inviting from your active organization:</p>
      <p className="mt-1 font-semibold">{membership.organization_name}</p>
      <form action={createCandidatePortalInvitation} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Candidate email address
          <input type="email" name="email" required maxLength={320} placeholder="candidate@example.com" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/>
        </label>
        <button className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">Send candidate invitation</button>
      </form>
      <p className="mt-4 text-xs text-slate-500">Only active employees, managers, and administrators can send invitations. Links expire after seven days. Candidate access does not create employee membership or grant employee permissions.</p>
    </section>
  </div></main>;
}
