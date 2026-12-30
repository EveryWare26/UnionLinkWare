import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

type Props = { params: Promise<{ postingId: string }> };

export default async function CareerPostingPage({ params }: Props) {
  const { postingId } = await params;
  const { supabase, user } = await getOrganizationContext();
  const { data: posting } = await supabase.from("candidate_postings")
    .select("id,organization_id,title,description,department,location,employment_type,published_at")
    .eq("id", postingId).eq("active", true).not("published_at", "is", null).maybeSingle();
  if (!posting) notFound();

  const { data: organization } = await supabase.from("organizations")
    .select("name").eq("id", posting.organization_id).maybeSingle();

  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl">
    <Link href="/careers" className="text-sm text-blue-700">← All opportunities</Link>
    <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">{organization?.name ?? "UnionLinkWare employer"}</p>
      <h1 className="mt-3 text-3xl font-semibold">{posting.title}</h1>
      <p className="mt-3 text-sm text-slate-500">{[posting.department, posting.location, posting.employment_type].filter(Boolean).join(" · ")}</p>
      <div className="mt-7 whitespace-pre-wrap text-sm leading-7 text-slate-700">{posting.description || "Contact the hiring organization for more information about this position."}</div>
      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <h2 className="font-semibold text-amber-950">Online applications are being prepared</h2>
        <p className="mt-2 text-sm text-amber-900">UnionLinkWare is preparing secure resume uploads and short video introduction submissions. This posting is visible, but this application portal is not accepting files yet.</p>
        <p className="mt-2 text-sm text-amber-900">{user ? "You are signed in. Return here when the secure application form is enabled." : "You will be able to apply with your ULW account when the secure application form is enabled."}</p>
      </div>
    </article>
  </div></main>;
}
