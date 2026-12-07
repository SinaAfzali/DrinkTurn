import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/config/server-env";
import { formValue } from "@/infrastructure/supabase/auth-path";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

const emailSchema = z.email();

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = formValue(formData, "email").trim().toLowerCase();
  const { APP_BASE_URL } = getServerEnv();

  if (emailSchema.safeParse(email).success) {
    const confirmUrl = new URL("/auth/confirm", APP_BASE_URL);
    confirmUrl.searchParams.set("next", "/update-password");
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: confirmUrl.toString(),
    });
  }

  const destination = new URL("/forgot-password", APP_BASE_URL);
  destination.searchParams.set("message", "if-account-exists");
  return NextResponse.redirect(destination, 303);
}
