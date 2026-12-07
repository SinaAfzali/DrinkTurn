import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/config/server-env";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { formValue } from "@/infrastructure/supabase/auth-path";

const signUpSchema = z.object({
  email: z.email(),
  password: z.string().min(12),
});

export async function POST(request: Request) {
  const formData = await request.formData();
  const parsed = signUpSchema.safeParse({
    email: formValue(formData, "email").trim().toLowerCase(),
    password: formValue(formData, "password"),
  });
  const { APP_BASE_URL } = getServerEnv();

  if (!parsed.success) {
    const errorUrl = new URL("/register", APP_BASE_URL);
    errorUrl.searchParams.set("error", "invalid_registration");
    return NextResponse.redirect(errorUrl, 303);
  }

  const confirmUrl = new URL("/auth/confirm", APP_BASE_URL);
  confirmUrl.searchParams.set("next", "/login?message=email-confirmed");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: confirmUrl.toString() },
  });

  const destination = new URL(error ? "/register" : "/login", APP_BASE_URL);
  destination.searchParams.set(
    error ? "error" : "message",
    error ? "registration_failed" : "check-email",
  );
  return NextResponse.redirect(destination, 303);
}
