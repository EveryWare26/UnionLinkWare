import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

export default async function CandidatePortalPage() {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login?next=%2Fcandidate-portal");
  const { data: invitations, error } = await supabase.from("candidate_portal_invitations")
    .select("id,organization_id,accepted_at,organizations(name)")
    .eq("accepted_by", user.id).not("accepted_at", "is", null).is("revoked_at", null);
  const organizationIds = [...new Set((invitations ?? []).map((row) => row.organization_id))];
  const { data: postings, error: postingError } = organizationIds.length
    ? await supabase.from("candidate_postings")
        .select("id,organization_id,title,description,department,location,employment_type,published_at")
        .in("organization_id", organizationIds).eq("active", true).not("published_at", "is", null)
        .order("published_at", { ascending: false })
    : { data: [], error: null };
  const companyNames = new Map((invitations ?? []).map((row) => {
    const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
    return [row.organization_id, org?.name ?? "Participating company"];
  }));
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/" className="text-sm text-blue-700">← ULW workspace</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">UnionLinkWare · Candidate access</p>
    <p className="mt-2 text-xs font-semibold tracking-[.16em] text-blue-700">Everyone. Everywhere. Connected.</p>
    <h1 className="mt-2 text-3xl font-semibold">Your Candidate Portal</h1>
    <p className="mt-3 text-slate-600">Opportunities from companies that invited you to their candidate portal.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Link href="/candidate-portal/profile" className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800">Edit my ULW candidate profile</Link><Link href="/candidate-portal/invite" className="inline-flex rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Invite a candidate for my company</Link></div>
    {error || postingError ? <p role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Candidate portal data is not available. The candidate invitation database migration and access policies must be deployed first.</p> : <>
      <div className="mt-7 space-y-3">{(postings ?? []).map((posting) => <article key={posting.id} className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold text-blue-700">{companyNames.get(posting.organization_id) ?? "Participating company"}</p>
        <h2 className="mt-1 text-lg font-semibold">{posting.title}</h2>
        <p className="mt-2 text-sm text-slate-600">{posting.description ?? "Position details available from the hiring organization."}</p>
        <p className="mt-3 text-xs text-slate-500">{[posting.department,posting.location,posting.employment_type].filter(Boolean).join(" · ")}</p>
        <Link href={`/careers/${posting.id}`} className="mt-4 inline-block text-sm font-semibold text-blue-700">View opportunity →</Link>
      </article>)}
      {!postings?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No active opportunities are available from your inviting companies right now.</div>}</div>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Your invited companies</h2><ul className="mt-3 space-y-2 text-sm text-slate-600">{(invitations ?? []).map((invitation) => <li key={invitation.id}>{companyNames.get(invitation.organization_id) ?? "Participating company"} · Candidate access active</li>)}</ul></section>
    </>}
    <p className="mt-8 text-xs text-slate-400">Candidate portal access is separate from employee membership. Your personal ULW account remains yours.</p>
  </div></main>;
}
