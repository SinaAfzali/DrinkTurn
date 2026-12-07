import { describe, expect, it } from "vitest";
import {
  parseThemePreference,
  readThemePreference,
  resolveTheme,
  storeThemePreference,
} from "../../src/ui/theme/theme-preference";

describe("theme preference", () => {
  it("defaults invalid or missing preference to system mode", () => {
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("sepia")).toBe("system");
    expect(resolveTheme("system", "dark")).toBe("dark");
  });

  it("persists explicit choices and clears storage to restore system mode", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    };

    storeThemePreference(storage, "dark");
    expect(readThemePreference(storage)).toBe("dark");
    storeThemePreference(storage, "system");
    expect(readThemePreference(storage)).toBe("system");
  });
});
