import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/config/public-env";
import { getServerEnv } from "@/config/server-env";
import type { Database } from "@/infrastructure/supabase/database.types";

const protectedPrefixes = [
  "/dashboard",
  "/setup",
  "/settings",
  "/participants",
  "/cycles",
  "/api/owner",
];

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getPublicEnv();
  const supabase = createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const { data, error } = await supabase.auth.getUser();
  if (!error && data.user) return response;
  if (!isProtectedPath(request.nextUrl.pathname)) return response;

  const { APP_BASE_URL } = getServerEnv();
  const loginUrl = new URL("/login", APP_BASE_URL);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  const redirect = NextResponse.redirect(loginUrl);
  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/forgot-password",
    "/update-password",
    "/dashboard/:path*",
    "/setup/:path*",
    "/settings/:path*",
    "/participants/:path*",
    "/cycles/:path*",
    "/api/owner/:path*",
    "/auth/:path*",
  ],
};
