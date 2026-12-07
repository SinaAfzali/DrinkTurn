import type { HTMLAttributes, ReactNode } from "react";

type StatusTone = "info" | "success" | "warning" | "error";

export type StatusMessageProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  tone?: StatusTone;
  children: ReactNode;
};

export function StatusMessage({
  children,
  className = "",
  tone = "info",
  ...props
}: StatusMessageProps) {
  const urgent = tone === "error";
  return (
    <div
      {...props}
      aria-live={urgent ? "assertive" : "polite"}
      className={`status-message status-message--${tone} ${className}`.trim()}
      role={urgent ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
