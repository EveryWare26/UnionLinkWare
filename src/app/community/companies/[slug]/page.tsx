import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getOrganizationContext } from "../../../../lib/supabase/organization-context";

async function supportCompany(formData: FormData) {
  "use server";
  const {supabase,user}=await getOrganizationContext();
  if(!user) redirect("/login");
  const organizationId=String(formData.get("organization_id")??"");
  const supportType=String(formData.get("support_type")??"");
  if(!organizationId||!["like","subscribe"].includes(supportType)) throw new Error("Invalid support request.");
  const {data:existing}=await supabase.from("community_company_support").select("id").eq("organization_id",organizationId).eq("supporter_user_id",user.id).eq("support_type",supportType).maybeSingle();
  if(existing) await supabase.from("community_company_support").delete().eq("id",existing.id);
  else {
    const {error}=await supabase.from("community_company_support").insert({organization_id:organizationId,supporter_user_id:user.id,support_type:supportType});
    if(error) throw new Error("Unable to save your support.");
  }
  redirect(`/community/companies/${String(formData.get("slug")??"")}`);
}

export default async function CommunityCompanyPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const {createSupabaseServerClient}=await import("../../../../lib/supabase/server");
  const supabase=await createSupabaseServerClient();
  const {data:company}=await supabase.from("community_company_profiles").select("*").eq("slug",slug).eq("published",true).maybeSingle();
  if(!company) notFound();
  const {data:products}=await supabase.from("community_products").select("id,title,description,image_url,price_amount,currency_code,checkout_url").eq("organization_id",company.organization_id).eq("active",true).eq("published",true).order("created_at",{ascending:false});
  const {data:{user}}=await supabase.auth.getUser();
  const {data:mySupport}=user?await supabase.from("community_company_support").select("support_type").eq("organization_id",company.organization_id).eq("supporter_user_id",user.id):{data:[]};
  const liked=(mySupport??[]).some(s=>s.support_type==="like"), subscribed=(mySupport??[]).some(s=>s.support_type==="subscribe");
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/community/companies" className="text-sm text-blue-700">← Community companies</Link>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-7"><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">ULW community company</p><h1 className="mt-2 text-3xl font-semibold">{company.public_name}</h1>{company.tagline&&<p className="mt-2 text-lg text-slate-600">{company.tagline}</p>}<p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-700">{company.description}</p><h2 className="mt-6 text-lg font-semibold">Community commitments</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{company.community_commitment||"This company has not published a community commitment yet."}</p>
      <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500"><span>{company.like_count} likes</span><span>{company.subscriber_count} subscribers</span></div>
      <div className="mt-5 flex flex-wrap gap-3"><form action={supportCompany}><input type="hidden" name="organization_id" value={company.organization_id}/><input type="hidden" name="slug" value={slug}/><input type="hidden" name="support_type" value="like"/><button className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold">{liked?"♥ Liked · Remove like":"♡ Like this company"}</button></form><form action={supportCompany}><input type="hidden" name="organization_id" value={company.organization_id}/><input type="hidden" name="slug" value={slug}/><input type="hidden" name="support_type" value="subscribe"/><button className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">{subscribed?"Subscribed · Unsubscribe":"Subscribe for updates"}</button></form></div>
      {!user&&<p className="mt-3 text-xs text-slate-500">Sign in to like or subscribe. Your support is private; only aggregate counts are public.</p>}
      {company.website_url&&<a href={company.website_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-blue-700">Company website ↗</a>}
    </section>
    <section className="mt-8"><h2 className="text-2xl font-semibold">Shop this company</h2><p className="mt-2 text-sm text-slate-600">Choose a product to continue to the company’s secure checkout provider.</p><div className="mt-4 grid gap-4 sm:grid-cols-2">{(products??[]).map(p=><article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-semibold">{p.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{p.description}</p><p className="mt-4 text-sm font-semibold">{p.price_amount===null?"See checkout for price":`${p.currency_code} ${Number(p.price_amount).toFixed(2)}`}</p><a href={p.checkout_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">Shop product ↗</a></article>)}</div>{!products?.length&&<p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">This company has not listed products yet.</p>}</section>
  </div></main>;
}
