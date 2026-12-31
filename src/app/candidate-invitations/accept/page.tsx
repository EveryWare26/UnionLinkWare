"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { acceptCandidatePortalInvitation, getCandidatePortalInvitation } from "../actions";

function CandidateInvitationContent() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!token) { setError("This invitation link is missing its token."); setLoading(false); return; }
      try {
        const result = await getCandidatePortalInvitation(token);
        if (!active) return;
        if (!result.success) setError(result.error);
        else { setEmail(result.email); setCompany(result.organizationName); }
        const { data } = await createClient().auth.getUser();
        if (active && data.user) setSignedIn(true);
      } catch {
        if (active) setError("We could not verify this invitation. Please try again.");
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage(""); setSubmitting(true);
    try {
      const supabase = createClient();
      if (!signedIn) {
        if (password.length < 8 || password !== confirmPassword) {
          setError(password.length < 8 ? "Password must be at least 8 characters." : "Passwords do not match.");
          return;
        }
        const origin = window.location.origin;
        const callback = `${origin}/auth/callback?next=${encodeURIComponent(`/candidate-invitations/accept?token=${token}`)}`;
        const { error: signUpError } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: callback },
        });
        if (signUpError) { setError(signUpError.message); return; }
        setMessage("Your ULW account registration has been submitted. Verify your email using the link we sent. You will return here to accept the company invitation.");
        setPassword(""); setConfirmPassword("");
        return;
      }
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user || auth.user.email?.toLowerCase() !== email.toLowerCase()) {
        setError("Sign in with the email address that received this invitation.");
        return;
      }
      const result = await acceptCandidatePortalInvitation(token, fullName);
      if (result?.success === false) { setError(result.error); return; }
      router.replace("/candidate-portal");
      router.refresh();
    } catch {
      setError("We could not complete the invitation. Please try again.");
    } finally { setSubmitting(false); }
  }

  function signIn() {
    const next = `/candidate-invitations/accept?token=${encodeURIComponent(token)}`;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10"><section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
    <p className="text-sm font-bold text-blue-700">UnionLinkWare</p>
    <h1 className="mt-5 text-2xl font-semibold">Company candidate invitation</h1>
    {loading ? <p className="mt-5 text-sm text-slate-500">Verifying invitation…</p> : error && !email ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : <>
      <p className="mt-3 text-sm text-slate-600"><strong>{company}</strong> has invited you to its candidate portal. Create your personal ULW account or sign in, then accept the invitation.</p>
      <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Invited email</p><p className="mt-1 break-all text-sm font-semibold">{email}</p></div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-medium">Full name<input required minLength={2} maxLength={120} value={fullName} onChange={e=>setFullName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Your full name"/></label>
        {!signedIn && <>
          <label className="block text-sm font-medium">Create password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="At least 8 characters"/></label>
          <label className="block text-sm font-medium">Confirm password<input type="password" required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
        </>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{message}</p>}
        <button disabled={submitting} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{submitting ? "Processing…" : signedIn ? "Accept invitation and open portal" : "Create ULW account"}</button>
      </form>
      {!signedIn && <button onClick={signIn} className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold">Already have an account? Sign in</button>}
      <p className="mt-5 text-xs text-slate-500">This invitation grants candidate-portal access only. It does not create an employee membership or grant company employee permissions.</p>
    </>}
  </section></main>;
}

export default function CandidateInvitationAcceptPage() {
  return <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Loading invitation…</main>}><CandidateInvitationContent/></Suspense>;
}
