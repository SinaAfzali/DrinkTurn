import { DomainError } from "../domain/shared/errors";
import { createMiniAppSlug } from "./mini-app-slug";
import type { MiniAppId, UserId } from "../domain/shared/ids";

export type MiniApp = {
  id: MiniAppId;
  ownerId: UserId;
  name: string;
  slug: string;
  publishedAt: string | null;
};

export type CreateMiniAppInput = {
  name: string;
  slug: string;
};

export interface MiniAppCreationRepository {
  create(input: CreateMiniAppInput): Promise<MiniApp>;
}

export interface MiniAppManagementRepository extends MiniAppCreationRepository {
  listOwned(): Promise<MiniApp[]>;
  setPublished(id: MiniAppId, published: boolean): Promise<MiniApp>;
}

export async function createMiniApp(
  input: CreateMiniAppInput,
  repository: MiniAppCreationRepository,
): Promise<MiniApp> {
  const name = normalizeMiniAppName(input.name);

  if (
    input.slug.length < 3 ||
    input.slug.length > 63 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)
  ) {
    throw new DomainError("invalid_input", "Mini-app slug is invalid.");
  }

  return repository.create({ name, slug: input.slug });
}

export async function createMiniAppWithGeneratedSlug(
  name: string,
  repository: MiniAppCreationRepository,
  slugFactory: (name: string) => string = createMiniAppSlug,
): Promise<MiniApp> {
  const normalizedName = normalizeMiniAppName(name);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await createMiniApp(
        { name: normalizedName, slug: slugFactory(normalizedName) },
        repository,
      );
    } catch (error) {
      if (!(error instanceof DomainError) || error.code !== "conflict") {
        throw error;
      }
    }
  }

  throw new DomainError(
    "conflict",
    "Unable to reserve a unique mini-app URL. Please try again.",
  );
}

function normalizeMiniAppName(name: string): string {
  const normalizedName = name.trim();
  if (normalizedName.length < 1 || normalizedName.length > 120) {
    throw new DomainError(
      "invalid_input",
      "Mini-app name must be 1–120 characters.",
    );
  }
  return normalizedName;
}
