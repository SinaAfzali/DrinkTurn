import { describe, expect, it, vi } from "vitest";
import {
  createMiniApp,
  createMiniAppWithGeneratedSlug,
  type MiniApp,
  type MiniAppCreationRepository,
} from "../../src/application/create-mini-app";
import { DomainError } from "../../src/domain/shared/errors";
import { createMiniAppSlug } from "../../src/application/mini-app-slug";

describe("createMiniApp", () => {
  it("trims the app name before delegating creation", async () => {
    const app: MiniApp = {
      id: "app-id" as MiniApp["id"],
      ownerId: "owner-id" as MiniApp["ownerId"],
      name: "Team app",
      slug: "team-app",
      publishedAt: null,
    };
    const create = vi.fn().mockResolvedValue(app);
    const repository: MiniAppCreationRepository = { create };

    await expect(
      createMiniApp({ name: "  Team app  ", slug: "team-app" }, repository),
    ).resolves.toBe(app);
    expect(create).toHaveBeenCalledWith({ name: "Team app", slug: "team-app" });
  });

  it("retries a slug collision with a fresh generated slug", async () => {
    const app: MiniApp = {
      id: "app-id" as MiniApp["id"],
      ownerId: "owner-id" as MiniApp["ownerId"],
      name: "Team app",
      slug: "team-app-222222222222",
      publishedAt: null,
    };
    const create = vi
      .fn()
      .mockRejectedValueOnce(new DomainError("conflict", "Duplicate slug."))
      .mockResolvedValueOnce(app);
    const repository: MiniAppCreationRepository = { create };
    const slugFactory = vi
      .fn()
      .mockReturnValueOnce("team-app-111111111111")
      .mockReturnValueOnce("team-app-222222222222");

    await expect(
      createMiniAppWithGeneratedSlug("Team app", repository, slugFactory),
    ).resolves.toBe(app);
    expect(create).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenLastCalledWith({
      name: "Team app",
      slug: "team-app-222222222222",
    });
  });

  it("generates readable unique slugs within the database length limit", () => {
    expect(
      createMiniAppSlug(
        "Réunion group",
        "12345678-abcd-ef01-2345-6789abcdef01",
      ),
    ).toBe("reunion-group-12345678abcd");
    expect(
      createMiniAppSlug("تیم", "12345678-abcd-ef01-2345-6789abcdef01"),
    ).toBe("mini-app-12345678abcd");
    expect(
      createMiniAppSlug("x".repeat(80), "12345678-abcd-ef01-2345-6789abcdef01"),
    ).toHaveLength(63);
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
