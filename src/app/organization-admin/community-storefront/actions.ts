"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export async function updateCommunityCompanyProfile(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const { data: organization } = await supabase.from("organizations")
    .select("id,slug,name").eq("id", membership.organization_id).maybeSingle();
  if (!organization) throw new Error("Company not found.");
  const publicName = String(formData.get("public_name") ?? "").trim();
  const slug = String(formData.get("slug") ?? organization.slug ?? "").trim().toLowerCase();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const commitment = String(formData.get("community_commitment") ?? "").trim();
  const website = String(formData.get("website_url") ?? "").trim();
  const communityVideo = String(formData.get("community_video_url") ?? "").trim();
  const published = formData.get("published") === "on";
  if (!publicName || publicName.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error("Enter a public name and valid URL handle.");
  if ([tagline, description, commitment].some((v) => v.length > 5000) || (website && !/^https:\/\//i.test(website))) throw new Error("Check the description lengths and use an HTTPS website URL.");
  if (communityVideo) {
    let parsedVideo: URL;
    try { parsedVideo = new URL(communityVideo); } catch { throw new Error("Enter a valid video URL."); }
    if (parsedVideo.protocol !== "https:") throw new Error("Use an HTTPS video URL.");
    const host = parsedVideo.hostname.toLowerCase();
    const provider = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "vimeo.com", "www.vimeo.com"].includes(host);
    const direct = parsedVideo.pathname.toLowerCase().endsWith(".mp4") || parsedVideo.pathname.toLowerCase().endsWith(".webm");
    if (!provider && !direct) throw new Error("Use a YouTube, Vimeo, MP4 or WebM video URL.");
  }
  const { error } = await supabase.from("community_company_profiles").upsert({
    organization_id: organization.id, slug, public_name: publicName, tagline: tagline || null,
    description: description || null, community_commitment: commitment || null,
    website_url: website || null, community_video_url: communityVideo || null, published, updated_at: new Date().toISOString()
  }, { onConflict: "organization_id" });
  if (error) throw new Error("Unable to save the public community profile. The handle may already be in use.");
  revalidatePath("/community/companies");
  revalidatePath(`/community/companies/${slug}`);
  revalidatePath("/organization-admin/community-storefront");
}

export async function createCommunityProduct(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const checkoutUrl = String(formData.get("checkout_url") ?? "").trim();
  const currency = String(formData.get("currency_code") ?? "USD").trim().toUpperCase();
  const rawPrice = String(formData.get("price_amount") ?? "").trim();
  const price = rawPrice ? Number(rawPrice) : null;
  if (!title || title.length > 160 || description.length > 3000 || !/^https:\/\//i.test(checkoutUrl) || !/^[A-Z]{3}$/.test(currency) || (price !== null && (!Number.isFinite(price) || price < 0))) {
    throw new Error("Enter a valid product, HTTPS checkout link, currency and optional price.");
  }
  const { error } = await supabase.from("community_products").insert({
    organization_id: membership.organization_id, title, description: description || null,
    checkout_url: checkoutUrl, currency_code: currency, price_amount: price,
    published: formData.get("published") === "on", active: true
  });
  if (error) throw new Error("Unable to add this product.");
  revalidatePath("/community/companies");
  revalidatePath("/organization-admin/community-storefront");
}

export async function removeCommunityProduct(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/");
  const id = String(formData.get("product_id") ?? "");
  const { error } = await supabase.from("community_products").update({ active: false, published: false }).eq("id", id).eq("organization_id", membership.organization_id);
  if (error) throw new Error("Unable to deactivate this product.");
  revalidatePath("/community/companies");
  revalidatePath("/organization-admin/community-storefront");
}
