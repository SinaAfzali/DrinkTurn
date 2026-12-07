"use client";

import { useRef, type KeyboardEvent } from "react";
import type { LocalDate } from "@/domain/calendar/date";

type CalendarDay = {
  date: LocalDate;
  label: string;
  accessibleLabel: string;
  inCurrentMonth: boolean;
  isToday?: boolean;
  disabled?: boolean;
};

type CalendarGridProps = {
  label: string;
  weekdays: readonly string[];
  weeks: readonly (readonly CalendarDay[])[];
  selectedDate?: LocalDate;
  direction?: "ltr" | "rtl";
  onSelect: (date: LocalDate) => void;
};

export function CalendarGrid({
  label,
  onSelect,
  selectedDate,
  direction = "ltr",
  weekdays,
  weeks,
}: CalendarGridProps) {
  if (weekdays.length !== 7 || weeks.some((week) => week.length !== 7)) {
    throw new RangeError(
      "CalendarGrid requires seven weekday headers and seven days per week.",
    );
  }

  const gridRef = useRef<HTMLDivElement>(null);
  const days = weeks.flat();
  const focusDate =
    days.find((day) => day.date === selectedDate && !day.disabled)?.date ??
    days.find((day) => day.isToday && !day.disabled)?.date ??
    days.find((day) => !day.disabled)?.date;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const active = event.target;
    if (!(active instanceof HTMLButtonElement)) return;
    const buttons = Array.from(
      gridRef.current?.querySelectorAll<HTMLButtonElement>(
        ".calendar-grid__day",
      ) ?? [],
    );
    const currentIndex = buttons.indexOf(active);
    if (currentIndex < 0) return;

    let movement = 0;
    let step = 1;
    if (event.key === "ArrowRight") movement = direction === "rtl" ? -1 : 1;
    else if (event.key === "ArrowLeft") movement = direction === "rtl" ? 1 : -1;
    else if (event.key === "ArrowDown") movement = 7;
    else if (event.key === "ArrowUp") movement = -7;
    else if (event.key === "Home") movement = -(currentIndex % 7);
    else if (event.key === "End") movement = 6 - (currentIndex % 7);
    else return;
    if (Math.abs(movement) === 7) step = movement;
    else if (event.key === "Home") step = 1;
    else if (event.key === "End") step = -1;
    else step = movement < 0 ? -1 : 1;

    event.preventDefault();
    let targetIndex = currentIndex + movement;
    while (
      targetIndex >= 0 &&
      targetIndex < days.length &&
      days[targetIndex].disabled
    ) {
      targetIndex += step;
    }
    if (targetIndex < 0 || targetIndex >= days.length) return;
    buttons[targetIndex]?.focus();
  }

  return (
    <div
      aria-label={label}
      className="calendar-grid"
      dir={direction}
      onKeyDown={handleKeyDown}
      ref={gridRef}
      role="grid"
    >
      <div
        className="calendar-grid__row calendar-grid__row--weekdays"
        role="row"
      >
        {weekdays.map((weekday, index) => (
          <div
            className="calendar-grid__weekday"
            key={`${weekday}-${index}`}
            role="columnheader"
          >
            {weekday}
          </div>
        ))}
      </div>
      {weeks.map((week, weekIndex) => (
        <div className="calendar-grid__row" key={weekIndex} role="row">
          {week.map((day) => (
            <div
              aria-selected={day.date === selectedDate}
              className="calendar-grid__cell"
              key={day.date}
              role="gridcell"
            >
              <button
                aria-current={day.isToday ? "date" : undefined}
                aria-label={day.accessibleLabel}
                className="calendar-grid__day"
                data-in-month={day.inCurrentMonth ? "true" : "false"}
                disabled={day.disabled}
                onClick={() => onSelect(day.date)}
                tabIndex={day.date === focusDate && !day.disabled ? 0 : -1}
                type="button"
              >
                {day.label}
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
