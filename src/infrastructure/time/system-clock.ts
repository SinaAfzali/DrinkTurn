import type { Clock } from "@/application/ports/clock";
import { parseInstant } from "@/domain/calendar/time";

export const systemClock: Clock = {
  now: () => parseInstant(new Date().toISOString()),
};
