import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
import { updateCommunityCompanyProfile, createCommunityProduct, removeCommunityProduct } from "./actions";

export default async function CommunityStorefrontAdminPage() {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const [{data: org}, {data: profile}, {data: products}] = await Promise.all([
    supabase.from("organizations").select("id,name,slug").eq("id",membership.organization_id).maybeSingle(),
    supabase.from("community_company_profiles").select("*").eq("organization_id",membership.organization_id).maybeSingle(),
    supabase.from("community_products").select("id,title,description,price_amount,currency_code,checkout_url,published,active,created_at").eq("organization_id",membership.organization_id).order("created_at",{ascending:false})
  ]);
  return <main className="min-h-screen bg-slate-50 px-5 py-9 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/organization-admin" className="text-sm text-blue-700">← Management Center</Link>
    <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-blue-700">Community participation</p>
    <h1 className="mt-2 text-3xl font-semibold">Community Storefront</h1>
    <p className="mt-3 text-sm text-slate-600">Publish a public company profile, describe your local commitments, and list products with a secure HTTPS checkout destination.</p>
    <form action={updateCommunityCompanyProfile} className="mt-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Public company profile</h2>
      <label className="block text-sm font-medium">Company display name<input name="public_name" required maxLength={120} defaultValue={profile?.public_name ?? org?.name ?? ""} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Public handle<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={profile?.slug ?? org?.slug ?? ""} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/><span className="mt-1 block text-xs text-slate-500">/community/companies/[handle]</span></label>
      <label className="block text-sm font-medium">Tagline<input name="tagline" maxLength={200} defaultValue={profile?.tagline ?? ""} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Company and products description<textarea name="description" rows={4} maxLength={5000} defaultValue={profile?.description ?? ""} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Community investment and commitments<textarea name="community_commitment" rows={4} maxLength={5000} defaultValue={profile?.community_commitment ?? ""} placeholder="Describe local hiring, student pathways, sponsorships, volunteering or other commitments." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Community video URL (YouTube, Vimeo, or direct MP4/WebM HTTPS)<input type="url" name="community_video_url" defaultValue={profile?.community_video_url ?? ""} placeholder="https://youtu.be/... or https://.../video.mp4" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/><span className="mt-1 block text-xs font-normal text-slate-500">The public community page can show this video without requiring visitors to subscribe.</span></label>\n      <label className="block text-sm font-medium">Company website (HTTPS)<input type="url" name="website_url" defaultValue={profile?.website_url ?? ""} placeholder="https://" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={profile?.published ?? false}/> Publish this company profile to the community</label>
      <button className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Save public profile</button>
    </form>
    <form action={createCommunityProduct} className="mt-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">List a product</h2>
      <p className="text-sm text-slate-500">ULW displays the product and directs the customer to your HTTPS checkout provider. ULW does not collect or store card details through this listing.</p>
      <label className="block text-sm font-medium">Product name<input name="title" required maxLength={160} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="block text-sm font-medium">Description<textarea name="description" rows={3} maxLength={3000} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Price (optional)<input type="number" name="price_amount" min="0" step="0.01" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label><label className="text-sm font-medium">Currency<input name="currency_code" defaultValue="USD" maxLength={3} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label></div>
      <label className="block text-sm font-medium">Checkout URL (HTTPS)<input type="url" name="checkout_url" required placeholder="https://checkout.your-provider.com/..." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked/> Publish product</label>
      <button className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">Add product</button>
    </form>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold">Your products</h2><div className="mt-4 space-y-3">{(products??[]).map(p=><article key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"><div><p className="font-semibold">{p.title}</p><p className="text-xs text-slate-500">{p.price_amount===null?"Price shown at checkout":`${p.currency_code} ${Number(p.price_amount).toFixed(2)}`} · {p.published&&p.active?"Published":"Hidden"}</p></div>{p.active&&<form action={removeCommunityProduct}><input type="hidden" name="product_id" value={p.id}/><button className="text-sm font-semibold text-rose-700">Deactivate</button></form>}</article>)}</div>{!products?.length&&<p className="mt-3 text-sm text-slate-500">No products listed yet.</p>}</section>
  </div></main>;
}
