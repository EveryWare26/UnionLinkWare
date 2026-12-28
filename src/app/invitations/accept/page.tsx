"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { acceptInvitation } from "./actions";

function AcceptInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAccept() {
    setMessage("");
    setLoading(true);

    try {
      const result = await acceptInvitation(token);

      if (!result.success) {
        setMessage(result.error || "The invitation could not be accepted.");
        setLoading(false);
        return;
      }

      router.replace("/organization-admin");
      router.refresh();
    } catch {
      setMessage("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  function handleSignIn() {
    const invitationPath = `/invitations/accept?token=${encodeURIComponent(token)}`;
    router.push(`/login?next=${encodeURIComponent(invitationPath)}`);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-6">
      <section className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-center text-white">
          UnionLinkWare
        </h1>

        <h2 className="mt-6 text-xl font-semibold text-white text-center">
          Accept Organization Invitation
        </h2>

        <p className="mt-3 text-center text-slate-400">
          You have been invited to join an organization on UnionLinkWare.
          Sign in with the email address that received the invitation, then
          accept below.
        </p>

        {!token && (
          <p className="mt-6 text-center text-red-400">
            This invitation link is missing its token.
          </p>
        )}

        {message && (
          <p className="mt-6 text-center text-red-400">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={handleAccept}
          disabled={!token || loading}
          className="mt-8 w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {loading ? "Accepting invitation..." : "Accept Invitation"}
        </button>

        <button
          type="button"
          onClick={handleSignIn}
          className="mt-4 w-full rounded-lg border border-slate-600 p-3 font-semibold text-slate-200 hover:bg-slate-800"
        >
          Sign In
        </button>
      </section>
    </main>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          Loading invitation...
        </main>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
