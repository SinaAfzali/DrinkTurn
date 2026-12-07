"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  readThemePreference,
  resolveTheme,
  storeThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from "./theme-preference";

type ThemeContextValue = {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let initialPreference: ThemePreference = "system";
    try {
      initialPreference = readThemePreference(window.localStorage);
    } catch {
      initialPreference = "system";
    }
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";
    const initialTheme = resolveTheme(initialPreference, systemTheme);
    document.documentElement.dataset.theme = initialTheme;
    setPreference(initialPreference);
    setResolvedTheme(initialTheme);
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const nextResolved = resolveTheme(
        preference,
        media.matches ? "dark" : "light",
      );
      document.documentElement.dataset.theme = nextResolved;
      setResolvedTheme(nextResolved);
    };

    apply();
    if (preference !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [initialized, preference]);

  const persistPreference = useCallback((nextPreference: ThemePreference) => {
    setPreference(nextPreference);
    try {
      storeThemePreference(window.localStorage, nextPreference);
    } catch {
      // The active theme still changes when storage is unavailable.
    }
  }, []);

  const value = useMemo(
    () => ({ preference, resolvedTheme, setPreference: persistPreference }),
    [preference, resolvedTheme, persistPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider.");
  return context;
}
