import { NextResponse } from "next/server";
import { formValue, safeRedirectPath } from "@/infrastructure/supabase/auth-path";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getServerEnv } from "@/config/server-env";

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = formValue(formData, "email").trim().toLowerCase();
  const password = formValue(formData, "password");
  const nextPath = safeRedirectPath(formValue(formData, "next"));
  const { APP_BASE_URL } = getServerEnv();

  if (!email || !password) {
    const errorUrl = new URL("/login", APP_BASE_URL);
    errorUrl.searchParams.set("error", "invalid_credentials");
    errorUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(errorUrl, 303);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const errorUrl = new URL("/login", APP_BASE_URL);
    errorUrl.searchParams.set("error", "invalid_credentials");
    errorUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(errorUrl, 303);
  }

  return NextResponse.redirect(new URL(nextPath, APP_BASE_URL), 303);
}
