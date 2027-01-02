import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  if (!origin || origin !== requestUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const form = await request.formData();
  const decision = form.get("decision");
  const authorizationId = form.get("authorization_id");

  if ((decision !== "approve" && decision !== "deny") ||
      typeof authorizationId !== "string" ||
      authorizationId.length < 1 || authorizationId.length > 200) {
    return NextResponse.json({ error: "Invalid authorization decision." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) {
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(`/oauth/consent?authorization_id=${authorizationId}`)}`, requestUrl.origin));
  }

  const result = decision === "approve"
    ? await supabase.auth.oauth.approveAuthorization(authorizationId)
    : await supabase.auth.oauth.denyAuthorization(authorizationId);

  if (result.error || !result.data?.redirect_url) {
    return NextResponse.json({ error: "UnionLinkWare could not complete this authorization decision. Please restart the connection." }, { status: 400 });
  }

  const redirectUrl = new URL(result.data.redirect_url);
  if (redirectUrl.protocol !== "https:" && redirectUrl.hostname !== "localhost") {
    return NextResponse.json({ error: "The authorization server returned an invalid redirect." }, { status: 502 });
  }

  return NextResponse.redirect(redirectUrl);
}
