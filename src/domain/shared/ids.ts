declare const entityIdBrand: unique symbol;

export type EntityId<Name extends string> = string & {
  readonly [entityIdBrand]: Name;
};

export type UserId = EntityId<"UserId">;
export type MiniAppId = EntityId<"MiniAppId">;
export type ParticipantId = EntityId<"ParticipantId">;
export type CycleId = EntityId<"CycleId">;
export type CycleParticipantId = EntityId<"CycleParticipantId">;
export type ScheduleSlotId = EntityId<"ScheduleSlotId">;
export type AssignmentAttemptId = EntityId<"AssignmentAttemptId">;
export type AuditEventId = EntityId<"AuditEventId">;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseId<Name extends string>(value: string): EntityId<Name> {
  if (!uuidPattern.test(value)) {
    throw new TypeError("Expected a UUID identifier.");
  }

  return value.toLowerCase() as EntityId<Name>;
}
