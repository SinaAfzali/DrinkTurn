import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { parseLocalDate } from "../../src/domain/calendar/date";
import { CalendarGrid } from "../../src/ui/components/calendar-grid";
import { Dialog } from "../../src/ui/components/dialog";
import { ParticipantList } from "../../src/ui/components/participant-list";
import { StatusMessage } from "../../src/ui/components/status-message";
import { TextField } from "../../src/ui/components/text-field";

describe("accessible UI primitives", () => {
  it("associates field labels and validation descriptions", () => {
    const markup = renderToStaticMarkup(
      <TextField error="Enter a valid email." label="Email" name="email" />,
    );

    expect(markup).toContain("<label");
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('aria-describedby="');
    expect(markup).toContain("field__error");
  });

  it("announces urgent status changes accessibly", () => {
    const markup = renderToStaticMarkup(
      <StatusMessage tone="error">Save failed.</StatusMessage>,
    );

    expect(markup).toContain('role="alert"');
    expect(markup).toContain('aria-live="assertive"');
  });

  it("provides keyboard-operable participant reordering controls", () => {
    const markup = renderToStaticMarkup(
      <ParticipantList
        items={[
          { id: "a", label: "Mina" },
          { id: "b", label: "Reza" },
        ]}
        moveDownLabel={(name) => `Move ${name} down`}
        moveDownText="Down"
        moveUpLabel={(name) => `Move ${name} up`}
        moveUpText="Up"
        onMove={() => undefined}
      />,
    );

    expect(markup).toContain('aria-label="Move Mina up"');
    expect(markup).toContain('aria-label="Move Reza down"');
    expect(markup).toContain("disabled");
  });

  it("uses the native modal dialog semantics and labeled day grid", () => {
    const dialogMarkup = renderToStaticMarkup(
      <Dialog
        closeLabel="Close"
        onOpenChange={() => undefined}
        open
        title="Confirm"
      >
        Body
      </Dialog>,
    );
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const week = weekdays.map((weekday, index) => {
      const day = 17 + index;
      return {
        accessibleLabel: `${weekday}, March ${day}, 2024`,
        date: parseLocalDate(`2024-03-${String(day).padStart(2, "0")}`),
        inCurrentMonth: true,
        isToday: day === 20,
        label: String(day),
      };
    });
    const gridMarkup = renderToStaticMarkup(
      <CalendarGrid
        label="March 2024"
        onSelect={() => undefined}
        weekdays={weekdays}
        weeks={[week]}
      />,
    );

    expect(dialogMarkup).toContain("<dialog");
    expect(dialogMarkup).toContain("aria-labelledby=");
    expect(gridMarkup).toContain('role="grid"');
    expect(gridMarkup).toContain('aria-label="Wednesday, March 20, 2024"');
    expect(gridMarkup).toContain('aria-current="date"');
  });
});
