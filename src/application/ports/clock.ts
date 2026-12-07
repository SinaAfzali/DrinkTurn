import type { Instant } from "@/domain/calendar/time";

export interface Clock {
  now(): Instant;
}
