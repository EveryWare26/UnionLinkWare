"use server";
import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "@/lib/supabase/organization-context";
export async function submitExpenseReport(formData:FormData){
 const {supabase,user,membership}=await getOrganizationContext();if(!user||!membership)throw new Error("Sign in and select an organization.");
 const reportId=String(formData.get("reportId")??"");if(!reportId)throw new Error("Missing expense report.");
 const {error}=await supabase.rpc("employee_submit_expense_report",{target_report_id:reportId});
 if(error)throw new Error(error.message);
 revalidatePath("/expense-reports");revalidatePath("/approval-center");
}
export async function managerDecideExpense(formData:FormData){
 const {supabase,user,membership}=await getOrganizationContext();if(!user||!membership)throw new Error("Sign in and select an organization.");
 const {error}=await supabase.rpc("manager_decide_expense",{target_report_id:String(formData.get("reportId")),decision:String(formData.get("decision")),note:String(formData.get("note")??"")});
 if(error)throw new Error(error.message);
 revalidatePath("/expense-reports");revalidatePath("/approval-center");
}
export async function hrSubmitReimbursement(formData:FormData){
 const {supabase,user,membership}=await getOrganizationContext();if(!user||!membership)throw new Error("Sign in and select an organization.");
 const {error}=await supabase.rpc("hr_submit_expense_reimbursement",{target_report_id:String(formData.get("reportId")),selected_method:String(formData.get("method"))});
 if(error)throw new Error(error.message);
 revalidatePath("/expense-reports");revalidatePath("/approval-center");
}
