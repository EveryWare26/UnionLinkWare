"use server";

import { Resend } from "resend";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").trim().slice(0, max);
}
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!));
}

export async function submitPartnerRequest(formData: FormData) {
  // Honeypot: silently accept automated submissions without sending notifications.
  if (clean(formData.get("company_fax"), 200)) return { ok: true, message: "Thank you. Your partnership inquiry has been received." };

  const companyName = clean(formData.get("company_name"), 180);
  const contactName = clean(formData.get("contact_name"), 120);
  const contactEmail = clean(formData.get("contact_email"), 320).toLowerCase();
  const contactPhone = clean(formData.get("contact_phone"), 40);
  const website = clean(formData.get("company_website"), 300);
  const industry = clean(formData.get("industry"), 120);
  const companySize = clean(formData.get("company_size"), 80);
  const city = clean(formData.get("city"), 100);
  const stateRegion = clean(formData.get("state_region"), 100);
  const interest = clean(formData.get("partnership_interest"), 4000);
  const consent = formData.get("consent") === "on";

  if (companyName.length < 2 || contactName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || interest.length < 10 || !consent) {
    return { ok: false, message: "Please complete the required fields, provide a valid email, and confirm that ULW may contact you." };
  }
  if (website && !/^https?:\/\//i.test(website)) {
    return { ok: false, message: "Please enter the company website starting with https:// or http://." };
  }

  const admin = createSupabaseAdminClient();
  // Basic duplicate throttling: prevent repeated submissions from the same contact address.
  const since = new Date(Date.now() - 60_000).toISOString();
  const { data: recent, error: recentError } = await admin.from("partner_requests")
    .select("id").eq("contact_email", contactEmail).gte("created_at", since).limit(1);
  if (recentError) return { ok: false, message: "We couldn't verify the request. Please try again shortly." };
  if (recent?.length) return { ok: false, message: "A request from this email was just received. Please wait a moment before submitting again." };

  const { data: request, error: insertError } = await admin.from("partner_requests").insert({
    company_name: companyName, contact_name: contactName, contact_email: contactEmail,
    contact_phone: contactPhone || null, company_website: website || null, industry: industry || null,
    company_size: companySize || null, city: city || null, state_region: stateRegion || null,
    partnership_interest: interest, source: "public_partner_form",
  }).select("id,created_at").single();
  if (insertError || !request) return { ok: false, message: "We couldn't save your request. Please try again or contact us directly." };

  let emailStatus: "sent" | "failed" = "failed";
  let emailError: string | null = null;
  try {
    if (!process.env.RESEND_API_KEY) throw new Error("Email service is not configured.");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const lines = [
      "A new company partnership request has been submitted to UnionLinkWare.",
      "",
      `Company: ${companyName}`, `Contact: ${contactName}`, `Email: ${contactEmail}`,
      `Phone: ${contactPhone || "Not provided"}`, `Website: ${website || "Not provided"}`,
      `Industry: ${industry || "Not provided"}`, `Company size: ${companySize || "Not provided"}`,
      `Location: ${[city,stateRegion].filter(Boolean).join(", ") || "Not provided"}`,
      "", "Partnership interest:", interest, "", `Request ID: ${request.id}`,
      "Review the request in the ULW Partner Requests workspace.",
    ];
    const { error } = await resend.emails.send({
      from: "UnionLinkWare <invitations@unionlinkware.com>",
      to: ["everyware@atomicmail.io"],
      replyTo: contactEmail,
      subject: `New ULW partner request — ${companyName}`,
      text: lines.join("\n"),
      html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:28px;color:#172033"><h1>New Partner Request</h1><p>A company submitted a partnership inquiry through UnionLinkWare.</p><table style="border-collapse:collapse;width:100%">${[
        ["Company",companyName],["Contact",contactName],["Email",contactEmail],["Phone",contactPhone || "Not provided"],
        ["Website",website || "Not provided"],["Industry",industry || "Not provided"],["Company size",companySize || "Not provided"],
        ["Location",[city,stateRegion].filter(Boolean).join(", ") || "Not provided"]
      ].map(([label,value])=>`<tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">${label}</th><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(value)}</td></tr>`).join("")}</table><h2>Partnership interest</h2><p style="white-space:pre-wrap">${escapeHtml(interest)}</p><p style="color:#64748b;font-size:12px">Request ID: ${request.id}</p></div>`,
    });
    if (error) throw new Error("Email delivery failed.");
    emailStatus = "sent";
  } catch (error) {
    emailError = error instanceof Error ? error.message.slice(0, 300) : "Email delivery failed.";
  }
  await admin.from("partner_requests").update({ email_status: emailStatus, email_error: emailError }).eq("id", request.id);
  return { ok: true, message: emailStatus === "sent"
    ? "Thank you. Your partnership inquiry has been received. Our team will be in touch."
    : "Your inquiry was saved successfully. Our team has been notified in ULW, and email delivery is being retried." };
}
