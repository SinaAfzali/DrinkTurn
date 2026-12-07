import "server-only";

import {
  createMiniApp,
  type CreateMiniAppInput,
  type MiniApp,
  type MiniAppCreationRepository,
} from "@/application/create-mini-app";
import { DomainError } from "@/domain/shared/errors";
import { createSupabaseServerClient } from "./server";

export class SupabaseMiniAppRepository implements MiniAppCreationRepository {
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
    };
  }
}

export async function createMiniAppForCurrentUser(
  input: CreateMiniAppInput,
): Promise<MiniApp> {
  return createMiniApp(input, new SupabaseMiniAppRepository());
}
