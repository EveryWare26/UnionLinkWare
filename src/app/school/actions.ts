"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOrganizationContext } from "../../lib/supabase/organization-context";\nimport { createFoundationSchoolRequest, reviewFoundationPledge } from "../community-foundation/donation-actions";

function value(data: FormData, key: string) { return String(data.get(key) ?? "").trim(); }
function requireAdmin(role: string) {
  if (!["owner", "admin"].includes(role)) throw new Error("School administrator permission required.");
}

export async function registerSchool(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  requireAdmin(membership.role);
  const school_handle = value(formData,"school_handle").toLowerCase();
  const institutional_domain = value(formData,"institutional_domain").toLowerCase().replace(/^@/,"");
  if (!school_handle || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(school_handle)) redirect("/school?error=handle");
  if (!/^(?=.{3,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(institutional_domain)) redirect("/school?error=domain");
  const { error } = await supabase.from("school_verifications").insert({
    organization_id: membership.organization_id, school_handle, institutional_domain, verified_by: user.id
  });
  if (error) redirect("/school?error=verification");
  revalidatePath("/school"); revalidatePath("/company-overview");
  redirect("/school?verified=1");
}

export async function createSchoolClass(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  requireAdmin(membership.role);
  const class_name=value(formData,"class_name"), teacher_user_id=value(formData,"teacher_user_id");
  const weekdays=value(formData,"weekdays").toLowerCase().split(",").map(x=>x.trim()).filter(Boolean);
  if (!class_name || !teacher_user_id) redirect("/school?error=class");
  const {data: teacher}=await supabase.from("organization_memberships").select("user_id,role").eq("organization_id",membership.organization_id).eq("user_id",teacher_user_id).eq("active",true).maybeSingle();
  if (!teacher || !["owner","admin","manager","employee","counselor"].includes(teacher.role)) redirect("/school?error=teacher");
  const {error}=await supabase.from("school_classes").insert({
    organization_id:membership.organization_id,class_name,course_code:value(formData,"course_code")||null,
    teacher_user_id,room:value(formData,"room")||null,weekdays,
    starts_at:value(formData,"starts_at")||null,ends_at:value(formData,"ends_at")||null,
    term_name:value(formData,"term_name")||null
  });
  if(error) redirect("/school?error=class-save");
  revalidatePath("/school"); redirect("/school?class=created");
}

export async function enrollSchoolStudent(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  requireAdmin(membership.role);
  const student_user_id=value(formData,"student_user_id"),class_id=value(formData,"class_id");
  if(!student_user_id||!class_id) redirect("/school?error=enrollment");
  const {data:student}=await supabase.from("organization_memberships").select("user_id,role").eq("organization_id",membership.organization_id).eq("user_id",student_user_id).eq("active",true).maybeSingle();
  if(!student||student.role!=="student") redirect("/school?error=student");
  const {data:schoolClass}=await supabase.from("school_classes").select("id").eq("id",class_id).eq("organization_id",membership.organization_id).eq("active",true).maybeSingle();
  if(!schoolClass) redirect("/school?error=class-not-found");
  const profile={organization_id:membership.organization_id,student_user_id,student_number:value(formData,"student_number")||null,grade_level:value(formData,"grade_level")||null,homeroom:value(formData,"homeroom")||null};
  const {error:profileError}=await supabase.from("school_student_profiles").upsert(profile,{onConflict:"organization_id,student_user_id"});
  if(profileError) redirect("/school?error=student-profile");
  const {error}=await supabase.from("school_class_enrollments").upsert({organization_id:membership.organization_id,class_id,student_user_id,active:true},{onConflict:"class_id,student_user_id"});
  if(error) redirect("/school?error=enrollment-save");
  revalidatePath("/school"); redirect("/school?enrolled=1");
}

export async function enterSchoolGrade(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  if(!["owner","admin","manager","employee","counselor"].includes(membership.role)) redirect("/school?error=teacher-role");
  const class_id=value(formData,"class_id"),student_user_id=value(formData,"student_user_id"),assignment_name=value(formData,"assignment_name");
  const scoreRaw=value(formData,"score"),maxRaw=value(formData,"max_score");
  const score=scoreRaw===""?null:Number(scoreRaw),max_score=maxRaw===""?null:Number(maxRaw);
  if(!class_id||!student_user_id||!assignment_name|| (score!==null&&!Number.isFinite(score)) || (max_score!==null&&!Number.isFinite(max_score))) redirect("/school?error=grade");
  const {data:schoolClass}=await supabase.from("school_classes").select("id,teacher_user_id").eq("id",class_id).eq("organization_id",membership.organization_id).eq("active",true).maybeSingle();
  if(!schoolClass || (schoolClass.teacher_user_id!==user.id && !["owner","admin"].includes(membership.role))) redirect("/school?error=class-access");
  const {data:enrollment}=await supabase.from("school_class_enrollments").select("id").eq("organization_id",membership.organization_id).eq("class_id",class_id).eq("student_user_id",student_user_id).eq("active",true).maybeSingle();
  if(!enrollment) redirect("/school?error=not-enrolled");
  const {error}=await supabase.from("school_grade_entries").insert({
    organization_id:membership.organization_id,class_id,student_user_id,assignment_name,
    category:value(formData,"category")||null,score,max_score,
    letter_grade:value(formData,"letter_grade")||null,feedback:value(formData,"feedback")||null,entered_by:user.id
  });
  if(error) redirect("/school?error=grade-save");
  revalidatePath("/school"); redirect("/school?grade=entered");
}

export async function adjustSchoolLunch(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  requireAdmin(membership.role);
  const student_user_id=value(formData,"student_user_id"),amount=Number(value(formData,"amount")),description=value(formData,"description");
  if(!student_user_id||!Number.isFinite(amount)||amount===0||!description) redirect("/school?error=lunch");
  const {data:student}=await supabase.from("organization_memberships").select("user_id").eq("organization_id",membership.organization_id).eq("user_id",student_user_id).eq("role","student").eq("active",true).maybeSingle();
  if(!student) redirect("/school?error=student");
  const {error}=await supabase.rpc("school_adjust_lunch_balance",{p_organization_id:membership.organization_id,p_student_user_id:student_user_id,p_amount:amount,p_description:description,p_reference:value(formData,"reference")||null});
  if(error) redirect("/school?error=lunch-save");
  revalidatePath("/school"); redirect("/school?lunch=updated");
}

export async function saveStudentEmergencyContact(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  if(!["student","owner","admin"].includes(membership.role)) redirect("/school?error=contact-role");
  const contact_name=value(formData,"contact_name"),phone=value(formData,"phone");
  if(!contact_name||!phone) redirect("/school?error=contact");
  const {error}=await supabase.from("school_student_emergency_contacts").insert({
    organization_id:membership.organization_id,student_user_id:user.id,contact_name,
    relationship:value(formData,"relationship")||null,phone,email:value(formData,"email")||null,
    priority:Number(value(formData,"priority")||1),evacuation_notes:value(formData,"evacuation_notes")||null
  });
  if(error) redirect("/school?error=contact-save");
  revalidatePath("/school"); redirect("/school?contact=saved");
}

export async function saveSchoolEmergencyContact(formData: FormData) {
  const { supabase, user, membership } = await getOrganizationContext();
  if (!user) redirect("/login");
  if (!membership) redirect("/");
  requireAdmin(membership.role);
  const student_user_id = value(formData,"student_user_id");
  const contact_name = value(formData,"contact_name");
  const phone = value(formData,"phone");
  const priority = Number(value(formData,"priority") || 1);
  if (!student_user_id || !contact_name || !phone || !Number.isInteger(priority) || priority < 1 || priority > 5) redirect("/school?error=contact");
  const { data: student } = await supabase.from("organization_memberships").select("user_id").eq("organization_id",membership.organization_id).eq("user_id",student_user_id).eq("role","student").eq("active",true).maybeSingle();
  if (!student) redirect("/school?error=student");
  const { error } = await supabase.from("school_student_emergency_contacts").insert({
    organization_id:membership.organization_id, student_user_id, contact_name,
    relationship:value(formData,"relationship")||null, phone,
    email:value(formData,"email")||null, priority,
    evacuation_notes:value(formData,"evacuation_notes")||null
  });
  if (error) redirect("/school?error=contact-save");
  revalidatePath("/school");
  redirect("/school?contact=saved");
}
