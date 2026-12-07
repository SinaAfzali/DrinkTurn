import { describe, expect, it, vi } from "vitest";
import {
  createMiniApp,
  type MiniApp,
  type MiniAppCreationRepository,
} from "../../src/application/create-mini-app";
import { DomainError } from "../../src/domain/shared/errors";

describe("createMiniApp", () => {
  it("trims the app name before delegating creation", async () => {
    const app: MiniApp = {
      id: "app-id" as MiniApp["id"],
      ownerId: "owner-id" as MiniApp["ownerId"],
      name: "Team app",
      slug: "team-app",
    };
    const create = vi.fn().mockResolvedValue(app);
    const repository: MiniAppCreationRepository = { create };

    await expect(
      createMiniApp({ name: "  Team app  ", slug: "team-app" }, repository),
    ).resolves.toBe(app);
    expect(create).toHaveBeenCalledWith({ name: "Team app", slug: "team-app" });
  });

  it("rejects invalid names and slugs before reaching persistence", async () => {
    const create = vi.fn();
    const repository: MiniAppCreationRepository = { create };

    await expect(
      createMiniApp({ name: "   ", slug: "valid-slug" }, repository),
    ).rejects.toMatchObject({ code: "invalid_input" });
    await expect(
      createMiniApp({ name: "Valid name", slug: "Invalid Slug" }, repository),
    ).rejects.toBeInstanceOf(DomainError);
    expect(create).not.toHaveBeenCalled();
  });
});
