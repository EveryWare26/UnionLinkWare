"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";

export async function saveCandidateProfile(formData: FormData) {
  const { supabase, user } = await getOrganizationContext();
  if (!user) redirect("/login?next=%2Fcandidate-portal%2Fprofile");

  const headline = String(formData.get("headline") ?? "").trim();
  const summary = String(formData.get("professional_summary") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const skills = String(formData.get("skills") ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50);
  const portfolio = String(formData.get("portfolio_url") ?? "").trim();
  const linkedin = String(formData.get("linkedin_url") ?? "").trim();

  if (headline.length > 160 || summary.length > 5000 || phone.length > 40) throw new Error("One or more profile fields are too long.");
  for (const value of [portfolio, linkedin]) {
    if (value && (!/^https:\/\//i.test(value) || value.length > 500)) throw new Error("Portfolio and LinkedIn links must be valid HTTPS URLs.");
  }

  const { error } = await supabase.from("candidate_profiles").upsert({
    user_id: user.id,
    headline: headline || null,
    professional_summary: summary || null,
    phone: phone || null,
    city: city || null,
    region: region || null,
    country: country || null,
    skills,
    portfolio_url: portfolio || null,
    linkedin_url: linkedin || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });

  if (error) throw new Error("Unable to save your candidate profile. Confirm migration 007 is deployed.");
  revalidatePath("/candidate-portal");
  revalidatePath("/candidate-portal/profile");
  redirect("/candidate-portal");
}
