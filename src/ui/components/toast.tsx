"use client";

import type { ReactNode } from "react";
import { Button } from "./button";
import { StatusMessage } from "./status-message";

type ToastProps = {
  message: ReactNode;
  dismissLabel: string;
  tone?: "info" | "success" | "warning" | "error";
  onDismiss?: () => void;
};

export function Toast({
  dismissLabel,
  message,
  onDismiss,
  tone = "info",
}: ToastProps) {
  return (
    <div className="toast" data-dismissible={onDismiss ? "true" : "false"}>
      <StatusMessage tone={tone}>{message}</StatusMessage>
      {onDismiss ? (
        <Button
          aria-label={dismissLabel}
          className="toast__dismiss"
          onClick={onDismiss}
          variant="ghost"
        >
          <span aria-hidden="true">×</span>
        </Button>
      ) : null}
    </div>
  );
}
