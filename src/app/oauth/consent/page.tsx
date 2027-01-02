import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type Props = { searchParams: Promise<{ authorization_id?: string }> };

export default async function OAuthConsentPage({ searchParams }: Props) {
  const { authorization_id: authorizationId } = await searchParams;
  if (!authorizationId || authorizationId.length > 200) {
    return <main className="min-h-screen bg-slate-950 p-6 text-white"><h1 className="text-2xl font-semibold">Invalid connection request</h1><p className="mt-3 text-slate-300">The authorization request is missing or invalid. Return to the AI application and try connecting again.</p></main>;
  }

  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) {
    const next = `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  const { data: details, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
  if (error || !details) {
    return <main className="min-h-screen bg-slate-950 p-6 text-white"><div className="mx-auto mt-16 max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-8"><h1 className="text-2xl font-semibold">Unable to verify connection</h1><p className="mt-3 text-slate-300">This authorization request may have expired. Return to the AI application and start a new connection.</p><a href="/company-overview" className="mt-6 inline-block text-cyan-300">Return to UnionLinkWare</a></div></main>;
  }

  if (!("authorization_id" in details)) redirect(details.redirect_url);

  const requestedScopes = (details.scope ?? "").split(" ").filter(Boolean);
  const scopeLabels: Record<string, string> = {
    openid: "Verify your UnionLinkWare identity",
    email: "Share your email address",
    profile: "Share basic identity information",
    phone: "Share your phone number",
  };

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">Secure external connection</p>
        <h1 className="mt-3 text-3xl font-semibold">Connect an AI application</h1>
        <p className="mt-3 text-slate-300"><strong className="text-white">{details.client.name}</strong> is requesting permission to connect to your UnionLinkWare account.</p>
        <div className="mt-6 rounded-xl border border-slate-700 bg-slate-950 p-4">
          <p className="text-sm font-semibold">Application details</p>
          <p className="mt-2 break-all text-sm text-slate-300">Redirect address: {details.redirect_uri}</p>
          <p className="mt-2 text-xs text-slate-500">Only approve this request if you initiated the connection and recognize the application.</p>
        </div>
        <div className="mt-6">
          <h2 className="font-semibold">Requested identity permissions</h2>
          {requestedScopes.length ? <ul className="mt-3 space-y-2">{requestedScopes.map((scope) => <li key={scope} className="flex gap-2 text-sm text-slate-300"><span className="text-cyan-300">•</span>{scopeLabels[scope] ?? `Identity scope: ${scope}`}</li>)}</ul> : <p className="mt-2 text-sm text-slate-400">No standard identity scopes were requested.</p>}
        </div>
        <div className="mt-6 rounded-xl border border-cyan-900/70 bg-cyan-950/30 p-4 text-sm text-slate-200">
          ULW's AI gateway separately limits connected applications to your own basic profile, your own organization memberships, your own AI action requests, and submitting new requests for approval. It does not grant direct access to company financial records, cards, HR files, or employee administration.
        </div>
        <form action="/api/oauth/decision" method="POST" className="mt-7 flex flex-col gap-3 sm:flex-row">
          <input type="hidden" name="authorization_id" value={authorizationId}/>
          <button name="decision" value="approve" className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300">Approve connection</button>
          <button name="decision" value="deny" formNoValidate className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-white hover:bg-slate-800">Deny</button>
        </form>
        <p className="mt-5 text-xs text-slate-500">You can revoke connected applications at any time in Settings → Connected Apps.</p>
      </section>
    </main>
  );
}
