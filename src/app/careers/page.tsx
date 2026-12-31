import Link from "next/link";
import { getOrganizationContext } from "../../lib/supabase/organization-context";

export default async function CareersPage() {
  const { supabase, user } = await getOrganizationContext();
  const { data: postings } = await supabase.from("candidate_postings")
    .select("id, organization_id, title, description, department, location, employment_type, published_at")
    .eq("active", true).not("published_at", "is", null).order("published_at", { ascending: false });
  const ids = [...new Set((postings ?? []).map((p: any) => p.organization_id))];
  const { data: orgs } = ids.length ? await supabase.from("organizations").select("id, name").in("id", ids) : { data: [] };
  const names = new Map((orgs ?? []).map((o: any) => [o.id, o.name]));
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/" className="text-sm text-blue-700">← ULW workspace</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-blue-700">UnionLinkWare · Career opportunities</p>
    <h1 className="mt-2 text-3xl font-semibold">Candidate Center</h1>
    <p className="mt-3 text-slate-600">Explore opportunities shared by companies using UnionLinkWare. Applications are available to candidates invited by a current member of the hiring company. Candidate submissions remain private to the applicant and that company’s authorized hiring team.</p>
    <div className="mt-7 space-y-3">{(postings ?? []).map((posting: any) => <article key={posting.id} className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold text-blue-700">{names.get(posting.organization_id) ?? "ULW organization"}</p><h2 className="mt-1 text-lg font-semibold">{posting.title}</h2>
      <p className="mt-2 text-sm text-slate-600">{posting.description ?? "Position details available from the hiring organization."}</p>
      <p className="mt-3 text-xs text-slate-500">{[posting.department, posting.location, posting.employment_type].filter(Boolean).join(" · ")}</p>
      <Link href={`/careers/${posting.id}`} className="mt-4 inline-block text-sm font-semibold text-blue-700">View opportunity and application requirements →</Link>
    </article>)}
    {!postings?.length && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No published opportunities are available right now.</div>}</div>
    <p className="mt-7 text-xs text-slate-400">Published openings are visible here; applying requires an invitation from a current member of the hiring company. Resumes and video introductions are stored privately and shared only with the authorized hiring team.</p>
  </div></main>;
}
