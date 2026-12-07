import type { HTMLAttributes } from "react";

type BadgeTone = "neutral" | "success" | "warning" | "danger";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

export function Badge({ className = "", tone = "neutral", ...props }: BadgeProps) {
  return <span {...props} className={`badge badge--${tone} ${className}`.trim()} />;
}
