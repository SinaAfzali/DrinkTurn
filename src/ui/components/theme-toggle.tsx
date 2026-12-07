"use client";

import { useTheme } from "@/ui/theme/theme-provider";
import { Button } from "./button";

type ThemeToggleLabels = {
  switchToLight: string;
  switchToDark: string;
};

export function ThemeToggle({ labels }: { labels: ThemeToggleLabels }) {
  const { resolvedTheme, setPreference } = useTheme();
  const nextPreference = resolvedTheme === "dark" ? "light" : "dark";
  const label =
    nextPreference === "light" ? labels.switchToLight : labels.switchToDark;

  return (
    <Button
      aria-label={label}
      onClick={() => setPreference(nextPreference)}
      variant="secondary"
    >
      {label}
    </Button>
  );
}
