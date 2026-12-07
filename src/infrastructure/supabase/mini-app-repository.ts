import "server-only";

import {
  createMiniAppWithGeneratedSlug,
  type CreateMiniAppInput,
  type MiniApp,
  type MiniAppManagementRepository,
} from "@/application/create-mini-app";
import { DomainError } from "@/domain/shared/errors";
import type { MiniAppId } from "@/domain/shared/ids";
import { createSupabaseServerClient } from "./server";

export class SupabaseMiniAppRepository implements MiniAppManagementRepository {
  async create(input: CreateMiniAppInput): Promise<MiniApp> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("create_mini_app", {
      p_name: input.name,
      p_slug: input.slug,
    });

    if (error) {
      if (error.code === "P0001" && error.message === "app_limit_reached") {
        throw new DomainError(
          "app_limit_reached",
          "The mini-app limit has been reached.",
          {
            cause: error,
          },
        );
      }
      if (error.code === "23505") {
        throw new DomainError(
          "conflict",
          "The mini-app slug is already in use.",
          {
            cause: error,
          },
        );
      }
      if (error.code === "23514") {
        throw new DomainError("invalid_input", "Mini-app input is invalid.", {
          cause: error,
        });
      }
      if (error.code === "42501") {
        throw new DomainError(
          "ownership_denied",
          "Authentication is required.",
          {
            cause: error,
          },
        );
      }

      throw new Error("Unable to create mini-app.", { cause: error });
    }

    if (!data) {
      throw new Error("Mini-app creation returned no record.");
    }

    return {
      id: data.id as MiniApp["id"],
      ownerId: data.owner_id as MiniApp["ownerId"],
      name: data.name,
      slug: data.slug,
      publishedAt: data.published_at,
    };
  }

  async listOwned(): Promise<MiniApp[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("mini_apps")
      .select("id, owner_id, name, slug, published_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error)
      throw new Error("Unable to load owned mini-apps.", { cause: error });
    return data.map((row) => ({
      id: row.id as MiniApp["id"],
      ownerId: row.owner_id as MiniApp["ownerId"],
      name: row.name,
      slug: row.slug,
      publishedAt: row.published_at,
    }));
  }

  async setPublished(id: MiniAppId, published: boolean): Promise<MiniApp> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("set_mini_app_published", {
      p_mini_app_id: id,
      p_published: published,
    });

    if (error) {
      if (error.code === "P0002" && error.message === "mini_app_not_found") {
        throw new DomainError("not_found", "Mini-app was not found.", {
          cause: error,
        });
      }
      if (error.code === "42501") {
        throw new DomainError(
          "ownership_denied",
          "Authentication is required.",
          { cause: error },
        );
      }
      throw new Error("Unable to change mini-app publication.", {
        cause: error,
      });
    }

    if (!data) throw new Error("Mini-app publication returned no record.");
    return {
      id: data.id as MiniApp["id"],
      ownerId: data.owner_id as MiniApp["ownerId"],
      name: data.name,
      slug: data.slug,
      publishedAt: data.published_at,
    };
  }
}

export async function createMiniAppForCurrentUser(
  name: string,
): Promise<MiniApp> {
  return createMiniAppWithGeneratedSlug(name, new SupabaseMiniAppRepository());
}

export async function listOwnedMiniAppsForCurrentUser(): Promise<MiniApp[]> {
  return new SupabaseMiniAppRepository().listOwned();
}

export async function setMiniAppPublishedForCurrentUser(
  id: MiniAppId,
  published: boolean,
): Promise<MiniApp> {
  return new SupabaseMiniAppRepository().setPublished(id, published);
}
