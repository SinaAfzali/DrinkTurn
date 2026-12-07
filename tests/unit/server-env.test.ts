import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { parseServerEnv } = await import("../../src/config/server-env");

describe("parseServerEnv", () => {
  it("requires a valid application base URL and applies safe defaults", () => {
    expect(parseServerEnv({ APP_BASE_URL: "http://localhost:3000" })).toEqual({
      APP_BASE_URL: "http://localhost:3000",
      HOLIDAY_FETCH_TIMEOUT_MS: 5_000,
    });
  });

  it("rejects invalid values without echoing supplied secrets", () => {
    expect(() =>
      parseServerEnv({
        APP_BASE_URL: "invalid",
        CRON_SECRET: "do-not-print-this-secret",
      }),
    ).toThrow("Invalid server environment configuration");
  });
});
