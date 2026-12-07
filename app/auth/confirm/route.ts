import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getServerEnv } from "@/config/server-env";
import { safeRedirectPath } from "@/infrastructure/supabase/auth-path";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

const acceptedOtpTypes = new Set(["signup", "email", "recovery"]);

export async function GET(request: NextRequest) {
  const { APP_BASE_URL } = getServerEnv();
  const authorizationCode = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const nextPath = safeRedirectPath(
    request.nextUrl.searchParams.get("next"),
    type === "recovery" ? "/update-password" : "/login?message=email-confirmed",
  );
  const supabase = await createSupabaseServerClient();

  if (authorizationCode) {
    const { error } = await supabase.auth.exchangeCodeForSession(authorizationCode);
    if (error) {
      const errorUrl = new URL("/login", APP_BASE_URL);
      errorUrl.searchParams.set("error", "invalid_confirmation");
      return NextResponse.redirect(errorUrl, 303);
    }
  } else if (tokenHash && type && acceptedOtpTypes.has(type)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });
    if (error) {
      const errorUrl = new URL("/login", APP_BASE_URL);
      errorUrl.searchParams.set("error", "invalid_confirmation");
      return NextResponse.redirect(errorUrl, 303);
    }
  } else {
    const errorUrl = new URL("/login", APP_BASE_URL);
    errorUrl.searchParams.set("error", "invalid_confirmation");
    return NextResponse.redirect(errorUrl, 303);
  }

  return NextResponse.redirect(new URL(nextPath, APP_BASE_URL), 303);
}
