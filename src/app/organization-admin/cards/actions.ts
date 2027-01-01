"use server";
import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "../../../lib/supabase/organization-context";
function value(formData: FormData, key: string) { const raw=formData.get(key); return typeof raw==="string"?raw.trim():""; }
function optionalNumber(formData: FormData,key:string) { const raw=value(formData,key); if(!raw)return null; const parsed=Number(raw); if(!Number.isFinite(parsed)||parsed<0)throw new Error("Enter a valid non-negative limit."); return parsed; }
export async function createCompanyCardRecord(formData:FormData) {
 if (value(formData,"record_confirmation") !== "confirmed") throw new Error("Confirm that you are saving metadata only. Do not submit full card numbers, CVV, PIN, or card images.");
 const {supabase,user,membership}=await getOrganizationContext(); if(!user||!membership)throw new Error("Sign in and select an organization.");
 const {error}=await supabase.rpc("manage_company_card",{p_action:"create",p_organization_id:membership.organization_id,p_cardholder_user_id:value(formData,"cardholder_user_id"),p_brand:value(formData,"brand")||null,p_last4:value(formData,"last4")||null,p_exp_month:value(formData,"exp_month")?Number(value(formData,"exp_month")):null,p_exp_year:value(formData,"exp_year")?Number(value(formData,"exp_year")):null,p_currency:value(formData,"currency")||"USD",p_per_transaction_limit:optionalNumber(formData,"per_transaction_limit"),p_daily_limit:optionalNumber(formData,"daily_limit"),p_monthly_limit:optionalNumber(formData,"monthly_limit"),p_spend_categories:value(formData,"spend_categories").split(",").map(s=>s.trim()).filter(Boolean)});
 if(error)throw new Error(error.message); revalidatePath("/organization-admin/cards");
}
export async function updateCompanyCardState(formData:FormData) {
 const {supabase,user,membership}=await getOrganizationContext(); if(!user||!membership)throw new Error("Sign in and select an organization.");
 const {error}=await supabase.rpc("manage_company_card",{p_action:value(formData,"action"),p_organization_id:membership.organization_id,p_card_id:value(formData,"card_id")});
 if(error)throw new Error(error.message); revalidatePath("/organization-admin/cards");
}
export async function setCompanyCardOpenSpending(formData:FormData) {
 const {supabase,user,membership}=await getOrganizationContext(); if(!user||!membership)throw new Error("Sign in and select an organization.");
 const {error}=await supabase.rpc("set_company_card_open_spending",{p_organization_id:membership.organization_id,p_card_id:value(formData,"card_id"),p_enabled:value(formData,"enabled")==="true"});
 if(error)throw new Error(error.message); revalidatePath("/organization-admin/cards");
}
