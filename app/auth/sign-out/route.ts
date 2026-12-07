import { NextResponse } from "next/server";
import { getServerEnv } from "@/config/server-env";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", getServerEnv().APP_BASE_URL), 303);
}
