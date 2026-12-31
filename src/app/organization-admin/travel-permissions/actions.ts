"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
export async function setTravelPermission(formData: FormData) {
 const {supabase,user,membership}=await getOrganizationContext();
 if(!user) redirect("/login");
 if(!membership||!["owner","admin"].includes(membership.role)) throw new Error("Only an organization Owner or Admin can manage delegated permissions.");
 const userId=String(formData.get("userId")||"");
 const permissionKey=String(formData.get("permissionKey")||"");
 const grantedValue=String(formData.get("granted")||"");
 if(!userId||!["travel.approve","travel.manage"].includes(permissionKey)||!["true","false"].includes(grantedValue)) throw new Error("Choose a member, permission and valid action.");
 const {error}=await supabase.rpc("set_organization_permission",{p_organization_id:membership.organization_id,p_user_id:userId,p_permission_key:permissionKey,p_granted:grantedValue==="true"});
 if(error) throw new Error(error.message);
 revalidatePath("/organization-admin/travel-permissions"); revalidatePath("/travel");
}
