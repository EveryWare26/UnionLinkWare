"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Grant = { id: string; client_id: string; client_name: string; scopes: string[]; created_at: string; updated_at: string };

export default function ConnectedAppsPage() {
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { data, error: loadError } = await supabase.auth.oauth.getUserGrants();
    if (loadError) setError("Unable to load connected applications. Confirm OAuth is enabled for this ULW environment.");
    else setGrants((data ?? []) as Grant[]);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function revoke(clientId: string) {
    if (!window.confirm("Revoke this application's access to your UnionLinkWare account? Its active sessions and refresh tokens will be invalidated.")) return;
    setBusy(clientId);
    setError("");
    const supabase = createClient();
    const { error: revokeError } = await supabase.auth.oauth.revokeGrant(clientId);
    if (revokeError) setError("UnionLinkWare could not revoke this connection. Please try again.");
    else await load();
    setBusy(null);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/company-overview" className="text-sm text-cyan-300 hover:text-cyan-200">← Company Overview</Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">Account security</p>
        <h1 className="mt-2 text-3xl font-semibold">Connected AI applications</h1>
        <p className="mt-3 max-w-2xl text-slate-300">Review applications you have authorized to connect to UnionLinkWare. Revoking an application invalidates its active sessions and refresh tokens.</p>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-200">{error}</p>}
        <section className="mt-7 space-y-3">
          {loading ? <p className="text-sm text-slate-400">Loading connected applications…</p>
          : grants.length === 0 ? <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6"><h2 className="font-semibold">No connected applications</h2><p className="mt-2 text-sm text-slate-400">When you connect an AI application to ULW, it will appear here.</p></div>
          : grants.map((grant) => <article key={grant.id} className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div><h2 className="font-semibold">{grant.client_name || "External application"}</h2><p className="mt-1 break-all text-xs text-slate-500">Client ID: {grant.client_id}</p><p className="mt-2 text-xs text-slate-400">Connected {new Date(grant.created_at).toLocaleString()}</p><p className="mt-2 text-xs text-slate-400">Identity scopes: {(grant.scopes ?? []).join(", ") || "None listed"}</p></div>
                <button disabled={busy === grant.client_id} onClick={() => void revoke(grant.client_id)} className="rounded-lg border border-red-800 px-4 py-2 text-sm font-semibold text-red-200 hover:bg-red-950 disabled:opacity-50">{busy === grant.client_id ? "Revoking…" : "Revoke access"}</button>
              </div>
            </article>)}
        </section>
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-400">Revoking access stops future calls using that application's grant. It does not delete records or cancel actions already submitted to an ULW approval queue.</div>
      </div>
    </main>
  );
}
