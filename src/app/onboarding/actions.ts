"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {getOrganizationContext} from "../../lib/supabase/organization-context";

export async function submitOnboardingCompletion(formData:FormData){
 const {supabase,user,membership}=await getOrganizationContext();if(!user)redirect("/login");if(!membership)redirect("/");
 const assignmentId=String(formData.get("assignment_id")||""),itemId=String(formData.get("item_id")||"");
 if(!assignmentId||!itemId)throw new Error("The onboarding item could not be identified.");
 const {data:assignment}=await supabase.from("onboarding_assignments").select("id,program_id").eq("id",assignmentId).eq("organization_id",membership.organization_id).eq("user_id",user.id).maybeSingle();
 if(!assignment)throw new Error("This onboarding assignment is not available to your account.");
 const {data:item}=await supabase.from("onboarding_items").select("id").eq("id",itemId).eq("organization_id",membership.organization_id).eq("program_id",assignment.program_id).maybeSingle();
 if(!item)throw new Error("This item is not part of your onboarding program.");
 const {error}=await supabase.from("onboarding_item_completions").insert({organization_id:membership.organization_id,assignment_id:assignmentId,item_id:itemId,completed_by:user.id});
 if(error&&error.code!=="23505")throw new Error("Unable to submit this onboarding completion.");
 revalidatePath("/onboarding");revalidatePath("/organization-admin/onboarding");
}
export async function verifyOnboardingCompletion(formData:FormData){
 const {supabase,user,membership}=await getOrganizationContext();if(!user)redirect("/login");if(!membership||!["owner","admin"].includes(membership.role))redirect("/");
 const completionId=String(formData.get("completion_id")||""),notes=String(formData.get("verification_notes")||"").trim().slice(0,500);
 if(!completionId)throw new Error("The completion record could not be identified.");
 const {error}=await supabase.from("onboarding_item_completions").update({verified_by:user.id,verified_at:new Date().toISOString(),verification_notes:notes||null}).eq("id",completionId).eq("organization_id",membership.organization_id).is("verified_at",null);
 if(error)throw new Error("Unable to verify this onboarding completion.");
 revalidatePath("/onboarding");revalidatePath("/organization-admin/onboarding");
}
