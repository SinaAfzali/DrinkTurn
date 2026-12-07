import { describe, expect, it } from "vitest";
import { compareLocalDates, parseLocalDate } from "../../src/domain/calendar/date";
import {
  assertV1TimeZone,
  parseInstant,
  parseLocalTime,
  parseTimeZone,
} from "../../src/domain/calendar/time";
import { parseId } from "../../src/domain/shared/ids";
import { DomainError, isDomainError } from "../../src/domain/shared/errors";

describe("domain primitives", () => {
  it("validates Gregorian date-only values without converting them to instants", () => {
    expect(parseLocalDate("2024-02-29")).toBe("2024-02-29");
    expect(() => parseLocalDate("2023-02-29")).toThrow(DomainError);
    expect(() => parseLocalDate("2024-2-09")).toThrow(DomainError);
    expect(compareLocalDates(parseLocalDate("2024-01-01"), parseLocalDate("2024-12-31"))).toBe(-1);
  });

  it("normalizes offset timestamps to UTC and requires an explicit offset", () => {
    expect(parseInstant("2024-01-01T03:30:00+03:30")).toBe("2024-01-01T00:00:00.000Z");
    expect(() => parseInstant("2024-01-01T00:00:00")).toThrow(DomainError);
  });

  it("validates IANA zones and keeps the v1 zone constraint explicit", () => {
    expect(assertV1TimeZone(parseTimeZone("Asia/Tehran"))).toBe("Asia/Tehran");
    expect(() => parseTimeZone("Not/A-Timezone")).toThrow(DomainError);
    expect(() => assertV1TimeZone(parseTimeZone("UTC"))).toThrow(DomainError);
  });

  it("validates local cutoff times, UUIDs, and typed domain errors", () => {
    expect(parseLocalTime("00:00")).toBe("00:00");
    expect(() => parseLocalTime("24:00")).toThrow(DomainError);
    expect(parseId<"MiniAppId">("550E8400-E29B-41D4-A716-446655440000")).toBe(
      "550e8400-e29b-41d4-a716-446655440000",
    );
    expect(() => parseId<"CycleId">("not-a-uuid")).toThrow(TypeError);
    expect(isDomainError(new DomainError("stale_version", "Stale."))).toBe(true);
  });
});
