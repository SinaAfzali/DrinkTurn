"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDomainError } from "@/domain/shared/errors";
import { parseId, type MiniAppId } from "@/domain/shared/ids";
import { getVerifiedUser } from "@/infrastructure/supabase/server";
import {
  createMiniAppForCurrentUser,
  setMiniAppPublishedForCurrentUser,
} from "@/infrastructure/supabase/mini-app-repository";

export async function createMiniAppAction(formData: FormData) {
  if (!(await getVerifiedUser())) redirect("/login?next=%2Fsetup");

  const name = formData.get("name");
  if (typeof name !== "string") redirect("/setup?error=invalid");

  let createdSlug: string;
  try {
    const miniApp = await createMiniAppForCurrentUser(name);
    createdSlug = miniApp.slug;
  } catch (error) {
    if (isDomainError(error)) {
      if (error.code === "app_limit_reached") redirect("/setup?error=limit");
      if (error.code === "conflict") redirect("/setup?error=conflict");
      if (error.code === "invalid_input") redirect("/setup?error=invalid");
    }
    redirect("/setup?error=create");
  }

  revalidatePath("/setup");
  redirect(`/setup?created=${encodeURIComponent(createdSlug)}`);
}

export async function setMiniAppPublicationAction(formData: FormData) {
  if (!(await getVerifiedUser())) redirect("/login?next=%2Fsetup");

  const rawId = formData.get("miniAppId");
  const rawPublished = formData.get("published");
  if (
    typeof rawId !== "string" ||
    (rawPublished !== "true" && rawPublished !== "false")
  ) {
    redirect("/setup?error=publication");
  }

  let id: MiniAppId;
  try {
    id = parseId<"MiniAppId">(rawId);
  } catch {
    redirect("/setup?error=publication");
  }

  try {
    await setMiniAppPublishedForCurrentUser(id, rawPublished === "true");
  } catch {
    redirect("/setup?error=publication");
  }

  revalidatePath("/setup");
  redirect("/setup");
}
