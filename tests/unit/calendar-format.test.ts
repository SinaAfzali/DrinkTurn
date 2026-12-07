import { describe, expect, it } from "vitest";
import { parseLocalDate } from "../../src/domain/calendar/date";
import {
  formatInstant,
  formatLocalDate,
  toPersianDateKey,
} from "../../src/domain/calendar/format";
import { parseInstant, parseTimeZone } from "../../src/domain/calendar/time";

describe("calendar presentation", () => {
  it("formats canonical dates using the requested calendar without changing the stored date", () => {
    const date = parseLocalDate("2024-03-20");
    expect(toPersianDateKey(date)).toBe("1403-01-01");
    expect(
      formatLocalDate(date, { calendarSystem: "persian", locale: "en" }),
    ).toContain("1403");
    expect(date).toBe("2024-03-20");
  });

  it("formats instants using the explicit tenant timezone", () => {
    const instant = parseInstant("2024-01-01T00:00:00Z");
    const text = formatInstant(
      instant,
      {
        timeZone: parseTimeZone("Asia/Tehran"),
        calendarSystem: "gregorian",
      },
      "en",
    );
    expect(text).toContain("3:30");
  });
});
