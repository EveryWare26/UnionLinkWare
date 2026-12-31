
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getInvitationDetails } from "../invitations/accept/actions";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [invitationError, setInvitationError] = useState("");
  const [invitationLoading, setInvitationLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyInvitation() {
      setInvitationLoading(true);
      setInvitationError("");
      setEmail("");
      setRole("");

      if (!token) {
        setInvitationError("This invitation link is missing its token.");
        setInvitationLoading(false);
        return;
      }

      try {
        const result = await getInvitationDetails(token);

        if (!active) return;

        if (!result.success) {
          setInvitationError(
            result.error ?? "This invitation is invalid or unavailable."
          );
        } else {
          setEmail(result.email);
          setRole(result.role);
        }
      } catch {
        if (active) {
          setInvitationError(
            "We could not verify this invitation. Please try again."
          );
        }
      } finally {
        if (active) {
          setInvitationLoading(false);
        }
      }
    }

    void verifyInvitation();

    return () => {
      active = false;
    };
  }, [token]);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (invitationLoading || invitationError || !email) {
      setMessage("A valid invitation is required to register.");
      return;
    }

    if (password.length < 8) {
      setMessage("Your password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const invitationPath =
        `/invitations/accept?token=${encodeURIComponent(token)}`;

      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo:
            `${window.location.origin}/auth/callback?next=${encodeURIComponent(invitationPath)}`,
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage(
        "Your account registration has been submitted. Check your email and follow the verification link. You will then return to your invitation."
      );

      setPassword("");
      setConfirmPassword("");
    } catch {
      setMessage("Registration could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSignIn() {
    const invitationPath =
      `/invitations/accept?token=${encodeURIComponent(token)}`;

    router.push(`/login?next=${encodeURIComponent(invitationPath)}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <div className="text-sm font-bold tracking-tight text-blue-700">
            UnionLinkWare
          </div>
          <p className="mt-2 text-xs font-semibold tracking-[.16em] text-blue-700">Everyone. Everywhere. Connected.</p>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
            Create your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Complete your registration to join your organization.
          </p>
        </div>

        {invitationLoading ? (
          <p className="text-sm text-slate-500">
            Verifying your invitation...
          </p>
        ) : invitationError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {invitationError}
          </div>
        ) : (
          <>
            <div className="mb-5 rounded-xl bg-slate-50 p-4">
              <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Invitation email
              </div>

              <div className="mt-2 break-all text-sm font-semibold text-slate-900">
                {email}
              </div>

              {role && (
                <div className="mt-2 text-xs text-slate-500">
                  Assigned organization role: {role}
                </div>
              )}
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-600"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Create password
                </label>

                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="At least 8 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Confirm password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter your password again"
                />
              </div>

              {message && (
                <div
                  aria-live="polite"
                  className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || invitationLoading}
                className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <p className="text-sm text-slate-500">
            Already have an account?
          </p>

          <button
            type="button"
            onClick={handleSignIn}
            disabled={!token}
            className="mt-2 text-sm font-semibold text-blue-700 hover:text-blue-800 disabled:opacity-50"
          >
            Sign in instead
          </button>
        </div>
      </section>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">Loading registration...</p>
        </main>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}

