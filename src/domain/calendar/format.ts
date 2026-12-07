import type { LocalDate } from "./date";
import type { CalendarSystem, DateTimeContext, Instant } from "./time";

export type DatePresentation = Readonly<{
  locale: string;
  calendarSystem: CalendarSystem;
}>;

function intlCalendar(calendarSystem: CalendarSystem): "gregory" | "persian" {
  return calendarSystem === "persian" ? "persian" : "gregory";
}

function dateOnlyAsUtcNoon(value: LocalDate): Date {
  return new Date(`${value}T12:00:00.000Z`);
}

export function formatLocalDate(
  value: LocalDate,
  presentation: DatePresentation,
): string {
  return new Intl.DateTimeFormat(presentation.locale, {
    calendar: intlCalendar(presentation.calendarSystem),
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(dateOnlyAsUtcNoon(value));
}

export function formatInstant(
  value: Instant,
  context: DateTimeContext,
  locale: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: intlCalendar(context.calendarSystem),
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: context.timeZone,
  }).format(new Date(value));
}

export function toPersianDateKey(value: LocalDate): string {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    calendar: "persian",
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
    year: "numeric",
  }).formatToParts(dateOnlyAsUtcNoon(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");

  if (!year || !month || !day) {
    throw new RangeError("Intl could not format the Persian calendar date.");
  }

  return `${year.padStart(4, "0")}-${month}-${day}`;
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value);
}
