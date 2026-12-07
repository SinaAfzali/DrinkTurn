import { describe, expect, it } from "vitest";
import {
  getMessage,
  hasMessageKey,
  MissingTranslationError,
  t,
} from "../../src/ui/locales";

describe("English messages", () => {
  it("interpolates typed values and applies English singular/plural rules", () => {
    expect(t("participant.count", { count: 1 })).toBe("1 participant");
    expect(t("participant.count", { count: 3 })).toBe("3 participants");
    expect(t("participant.moveUp", { participant: "Mina" })).toBe("Move Mina up");
  });

  it("detects missing message keys instead of silently returning the key", () => {
    expect(hasMessageKey("shell.heading")).toBe(true);
    expect(hasMessageKey("shell.missing")).toBe(false);
    expect(() => getMessage("shell.missing")).toThrow(MissingTranslationError);
  });
});
