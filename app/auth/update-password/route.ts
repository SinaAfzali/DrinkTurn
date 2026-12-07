import { NextResponse } from "next/server";
import { getServerEnv } from "@/config/server-env";
import { formValue } from "@/infrastructure/supabase/auth-path";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = formValue(formData, "password");
  const confirmPassword = formValue(formData, "confirmPassword");
  const { APP_BASE_URL } = getServerEnv();

  if (password.length < 12 || password !== confirmPassword) {
    const errorUrl = new URL("/update-password", APP_BASE_URL);
    errorUrl.searchParams.set("error", "invalid_password");
    return NextResponse.redirect(errorUrl, 303);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) {
    return NextResponse.redirect(new URL("/forgot-password", APP_BASE_URL), 303);
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    const errorUrl = new URL("/update-password", APP_BASE_URL);
    errorUrl.searchParams.set("error", "password_update_failed");
    return NextResponse.redirect(errorUrl, 303);
  }

  const destination = new URL("/login", APP_BASE_URL);
  destination.searchParams.set("message", "password-updated");
  return NextResponse.redirect(destination, 303);
}
