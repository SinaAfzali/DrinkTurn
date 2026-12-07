export const domainErrorCodes = [
  "invalid_input",
  "not_found",
  "ownership_denied",
  "conflict",
  "stale_version",
  "cycle_inactive",
  "not_eligible",
  "app_limit_reached",
  "calendar_unavailable",
  "invalid_transition",
] as const;

export type DomainErrorCode = (typeof domainErrorCodes)[number];

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "DomainError";
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}
