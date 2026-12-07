import { parseLocalDate } from "@/domain/calendar/date";
import { DomainError } from "@/domain/shared/errors";

declare const instantBrand: unique symbol;
declare const timeZoneBrand: unique symbol;
declare const localTimeBrand: unique symbol;

export type Instant = string & { readonly [instantBrand]: "Instant" };
export type TimeZone = string & { readonly [timeZoneBrand]: "TimeZone" };
export type LocalTime = string & { readonly [localTimeBrand]: "LocalTime" };
export type CalendarSystem = "gregorian" | "persian";

export const DEFAULT_TIME_ZONE = "Asia/Tehran" as TimeZone;
export const DEFAULT_CALENDAR_SYSTEM: CalendarSystem = "persian";

const instantPattern =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const localTimePattern =
  /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/;

export function parseInstant(value: string): Instant {
  if (!instantPattern.test(value)) {
    throw new DomainError(
      "invalid_input",
      "Instant must be a valid ISO-8601 timestamp with an explicit offset.",
    );
  }

  try {
    parseLocalDate(value.slice(0, 10));
  } catch {
    throw new DomainError(
      "invalid_input",
      "Instant must contain a valid Gregorian date.",
    );
  }

  if (Number.isNaN(Date.parse(value))) {
    throw new DomainError(
      "invalid_input",
      "Instant must be a valid ISO-8601 timestamp with an explicit offset.",
    );
  }

  return new Date(value).toISOString() as Instant;
}

export function parseTimeZone(value: string): TimeZone {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: value,
    }).resolvedOptions().timeZone as TimeZone;
  } catch {
    throw new DomainError(
      "invalid_input",
      "Time zone must be a valid IANA identifier.",
    );
  }
}

export function assertV1TimeZone(timeZone: TimeZone): TimeZone {
  if (timeZone !== DEFAULT_TIME_ZONE) {
    throw new DomainError(
      "invalid_input",
      "Version one supports Asia/Tehran only.",
    );
  }

  return timeZone;
}

export function parseLocalTime(value: string): LocalTime {
  if (!localTimePattern.test(value)) {
    throw new DomainError(
      "invalid_input",
      "Local time must use a valid 24-hour time format.",
    );
  }

  return value as LocalTime;
}

export type DateTimeContext = Readonly<{
  timeZone: TimeZone;
  calendarSystem: CalendarSystem;
}>;
