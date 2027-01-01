"use client";

import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedNext = searchParams.get("next") || "/";
  const safeNext =
    requestedNext.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.replace(safeNext);
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-6">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-xl"
      >
        <h1 className="text-3xl font-bold text-white text-center">
          UnionLinkWare
        </h1>

        <p className="mb-5 mt-2 text-center text-xs font-semibold tracking-[.16em] text-blue-300">Everyone. Everywhere. Connected.</p>
        <div className="mb-6 flex justify-center gap-4 text-xs font-semibold text-cyan-300"><a href="/product">Explore ULW</a><a href="/pricing">Pricing & Subscription</a></div>

        <p className="mt-2 mb-8 text-center text-slate-400">
          Sign in to your account
        </p>

        <label className="block mb-2 text-sm text-slate-300">
          Email address
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 p-3 text-white mb-5"
          placeholder="you@example.com"
        />

        <label className="block mb-2 text-sm text-slate-300">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 p-3 text-white mb-5"
          placeholder="Enter your password"
        />

        {error && (
          <p className="mb-4 text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          Loading sign-in...
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
