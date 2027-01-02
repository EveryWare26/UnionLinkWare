"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ADMIN_EMAIL = "Corealityteam@gmail.com".toLowerCase();
export async function updatePartnerRequest(formData: FormData) {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) redirect("/login");
  if ((user.email ?? "").toLowerCase() !== ADMIN_EMAIL) redirect("/");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("internal_note") ?? "").slice(0, 5000);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["new","reviewing","contacted","qualified","closed"].includes(status)) throw new Error("Invalid partner request update.");
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("partner_requests").update({ status, internal_note: note, reviewed_at: new Date().toISOString(), reviewed_by: user.id }).eq("id", id);
  if (error) throw new Error("Partner request update failed.");
  revalidatePath("/partner-requests");
}
