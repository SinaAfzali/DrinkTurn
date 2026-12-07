import { DomainError } from "../domain/shared/errors";
import type { MiniAppId, UserId } from "../domain/shared/ids";

export type MiniApp = {
  id: MiniAppId;
  ownerId: UserId;
  name: string;
  slug: string;
};

export type CreateMiniAppInput = {
  name: string;
  slug: string;
};

export interface MiniAppCreationRepository {
  create(input: CreateMiniAppInput): Promise<MiniApp>;
}

export async function createMiniApp(
  input: CreateMiniAppInput,
  repository: MiniAppCreationRepository,
): Promise<MiniApp> {
  const name = input.name.trim();
  if (name.length < 1 || name.length > 120) {
    throw new DomainError(
      "invalid_input",
      "Mini-app name must be 1–120 characters.",
    );
  }

  if (
    input.slug.length < 3 ||
    input.slug.length > 63 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)
  ) {
    throw new DomainError("invalid_input", "Mini-app slug is invalid.");
  }

  return repository.create({ name, slug: input.slug });
}
