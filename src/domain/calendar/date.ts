import { DomainError } from "@/domain/shared/errors";

declare const localDateBrand: unique symbol;

export type LocalDate = string & { readonly [localDateBrand]: "LocalDate" };

const localDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function parseLocalDate(value: string): LocalDate {
  const match = localDatePattern.exec(value);
  if (!match) {
    throw new DomainError("invalid_input", "Date must use YYYY-MM-DD format.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const daysInMonth = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];

  if (year < 1 || month < 1 || month > 12 || !daysInMonth || day < 1 || day > daysInMonth) {
    throw new DomainError("invalid_input", "Date is not a valid Gregorian calendar day.");
  }

  return value as LocalDate;
}

export function compareLocalDates(left: LocalDate, right: LocalDate): number {
  return left < right ? -1 : left > right ? 1 : 0;
}
