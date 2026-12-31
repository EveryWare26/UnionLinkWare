import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieOptions = Parameters<NextResponse["cookies"]["set"]>[2];
type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;
  const publicPaths = ["/login", "/register", "/auth", "/invitations", "/careers", "/onboarding"];
  if (publicPaths.some((path) => pathname === path || pathname.startsWith(path + "/"))) {
    return response;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return response;

  const { data: memberships } = await supabase
    .from("organization_memberships")
    .select("organization_id, onboarding_required, onboarding_completed_at")
    .eq("user_id", user.id)
    .eq("active", true);

  const selectedId = request.cookies.get("ulw-organization-id")?.value;
  const selected = selectedId
    ? memberships?.find((item) => item.organization_id === selectedId)
    : memberships?.length === 1 ? memberships[0] : null;

  if (selected?.onboarding_required && !selected.onboarding_completed_at) {
    const url = request.nextUrl.clone();
    url.pathname = "/onboarding";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
