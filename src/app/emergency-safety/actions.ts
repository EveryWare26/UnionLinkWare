"use server";

import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "@/lib/supabase/organization-context";

const allowedTypes = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

async function getAdminContext() {
  const context = await getOrganizationContext();
  if (!context.user || !context.membership || !["owner", "admin"].includes(context.membership.role)) {
    throw new Error("Only organization owners and administrators can manage emergency resources.");
  }
  return { ...context, organizationId: context.membership.organization_id };
}

export async function uploadEmergencyMap(formData: FormData) {
  const { supabase, user, organizationId } = await getAdminContext();
  const siteName = String(formData.get("site_name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const building = String(formData.get("building") ?? "").trim();
  const floor = String(formData.get("floor") ?? "").trim();
  const file = formData.get("map_file");

  if (siteName.length < 2 || title.length < 2 || !(file instanceof File) || file.size === 0) {
    throw new Error("Enter a site and map title, then choose a PDF or image.");
  }
  if (!allowedTypes.has(file.type) || file.size > 20 * 1024 * 1024) {
    throw new Error("Use a PDF, PNG, JPG or WebP file up to 20 MB.");
  }

  const { data: site, error: siteError } = await supabase
    .from("emergency_sites")
    .insert({ organization_id: organizationId, name: siteName, address: address || null, created_by: user.id })
    .select("id")
    .single();
  if (siteError || !site) throw new Error("Unable to create the emergency site.");

  const path = `${organizationId}/${crypto.randomUUID()}.${extensions[file.type]}`;
  const { error: uploadError } = await supabase.storage
    .from("emergency-site-maps")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    await supabase.from("emergency_sites").delete().eq("id", site.id).eq("organization_id", organizationId);
    throw new Error("The private site-map upload failed. Please try again.");
  }

  const { error: mapError } = await supabase.from("emergency_site_maps").insert({
    organization_id: organizationId,
    site_id: site.id,
    title,
    building_name: building || null,
    floor_label: floor || null,
    storage_path: path,
    content_type: file.type,
    created_by: user.id,
  });
  if (mapError) {
    await supabase.storage.from("emergency-site-maps").remove([path]);
    await supabase.from("emergency_sites").delete().eq("id", site.id).eq("organization_id", organizationId);
    throw new Error("Unable to save the map record. The uploaded file was removed.");
  }
  revalidatePath("/emergency-safety");
}

export async function addEmergencyMarker(formData: FormData) {
  const { supabase, user, organizationId } = await getAdminContext();
  const mapId = String(formData.get("map_id") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  const markerType = String(formData.get("marker_type") ?? "");
  const x = Number(formData.get("x_percent"));
  const y = Number(formData.get("y_percent"));
  const instructions = String(formData.get("instructions") ?? "").trim();

  if (!mapId || label.length < 2 || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) {
    throw new Error("Provide a marker label and valid map coordinates from 0 to 100.");
  }
  const { data: map } = await supabase.from("emergency_site_maps")
    .select("id,status").eq("id", mapId).eq("organization_id", organizationId).maybeSingle();
  if (!map || map.status !== "draft") throw new Error("Markers can only be edited on a draft map.");
  const { error } = await supabase.from("emergency_map_markers").insert({
    organization_id: organizationId, map_id: mapId, label, marker_type: markerType,
    x_percent: x, y_percent: y, instructions: instructions || null, created_by: user.id,
  });
  if (error) throw new Error("Unable to save this map marker.");
  revalidatePath("/emergency-safety");
}

export async function publishEmergencyMap(formData: FormData) {
  const { supabase, user, organizationId } = await getAdminContext();
  const mapId = String(formData.get("map_id") ?? "");
  const { data: map } = await supabase.from("emergency_site_maps")
    .select("id,created_by,status").eq("id", mapId).eq("organization_id", organizationId).maybeSingle();
  if (!map || map.status !== "draft") throw new Error("This draft map is no longer available.");
  if (map.created_by === user.id) throw new Error("A different organization owner or administrator must approve this map before publication.");
  const { error } = await supabase.from("emergency_site_maps").update({
    status: "published", approved_by: user.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).eq("id", mapId).eq("organization_id", organizationId).eq("status", "draft");
  if (error) throw new Error("Unable to publish this map. Confirm a second administrator is approving it.");
  revalidatePath("/emergency-safety");
}

export async function createEmergencyPlan(formData: FormData) {
  const { supabase, user, organizationId } = await getAdminContext();
  const siteId = String(formData.get("site_id") ?? "");
  const emergencyType = String(formData.get("emergency_type") ?? "");
  const actionType = String(formData.get("action_type") ?? "");
  const instructions = String(formData.get("instructions") ?? "").trim();
  const assemblyPoint = String(formData.get("assembly_point") ?? "").trim();
  if (!siteId || instructions.length < 10) throw new Error("Select a site and provide clear emergency instructions.");
  const { error } = await supabase.from("emergency_response_plans").insert({
    organization_id: organizationId, site_id: siteId, emergency_type: emergencyType,
    action_type: actionType, instructions, assembly_point: assemblyPoint || null, created_by: user.id,
  });
  if (error) throw new Error("Unable to save the emergency plan.");
  revalidatePath("/emergency-safety");
}

export async function approveEmergencyPlan(formData: FormData) {
  const { supabase, user, organizationId } = await getAdminContext();
  const planId = String(formData.get("plan_id") ?? "");
  const { data: plan } = await supabase.from("emergency_response_plans")
    .select("id,created_by,status").eq("id", planId).eq("organization_id", organizationId).maybeSingle();
  if (!plan || plan.status !== "draft") throw new Error("This draft plan is no longer available.");
  if (plan.created_by === user.id) throw new Error("A different organization owner or administrator must approve this plan.");
  const { error } = await supabase.from("emergency_response_plans").update({
    status: "active", approved_by: user.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).eq("id", planId).eq("organization_id", organizationId).eq("status", "draft");
  if (error) throw new Error("Unable to activate this emergency plan.");
  revalidatePath("/emergency-safety");
}
