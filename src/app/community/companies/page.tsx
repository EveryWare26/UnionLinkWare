import Link from "next/link";
export default async function CommunityCompaniesPage() {
  const { createSupabaseServerClient } = await import("../../../lib/supabase/server");
  const supabase = await createSupabaseServerClient();
  const {data: companies,error} = await supabase.from("community_company_profiles")
    .select("organization_id,slug,public_name,tagline,description,community_commitment,website_url,like_count,subscriber_count")
    .eq("published",true).order("subscriber_count",{ascending:false}).limit(100);
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-5xl">
    <Link href="/" className="text-sm text-blue-700">← UnionLinkWare</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-blue-700">Community marketplace</p>
    <h1 className="mt-2 text-3xl font-semibold">Support companies investing in our communities</h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Discover participating ULW companies, follow their community commitments, and shop their products. Your support helps communities find businesses putting opportunity and investment back into local areas.</p>
    {error?<p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Community company listings are temporarily unavailable.</p>:<div className="mt-7 grid gap-4 sm:grid-cols-2">{(companies??[]).map(c=><article key={c.organization_id} className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-semibold">{c.public_name}</h2>{c.tagline&&<p className="mt-1 text-sm text-slate-600">{c.tagline}</p>}<p className="mt-3 line-clamp-3 text-sm text-slate-600">{c.community_commitment||c.description||"This company is participating in the ULW community."}</p><div className="mt-5 grid grid-cols-2 gap-2"><div className="rounded-xl bg-rose-50 px-3 py-3"><p className="text-xl font-bold tabular-nums text-rose-700">{c.like_count ?? 0}</p><p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700">Community likes</p></div><div className="rounded-xl bg-blue-50 px-3 py-3"><p className="text-xl font-bold tabular-nums text-blue-700">{c.subscriber_count ?? 0}</p><p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">Subscribers</p></div></div><Link href={`/community/companies/${c.slug}`} className="mt-5 inline-block text-sm font-semibold text-blue-700">View company & shop →</Link></article>)}</div>}
    {!error&&!companies?.length&&<div className="mt-7 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No companies have published a community profile yet.</div>}
  </div></main>;
}
