export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = Exclude<ThemePreference, "system">;
export const THEME_STORAGE_KEY = "drinkturn-theme";

export type ThemeStorage = Pick<Storage, "getItem" | "removeItem" | "setItem">;

export function parseThemePreference(value: string | null): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

export function resolveTheme(
  preference: ThemePreference,
  systemTheme: ResolvedTheme,
): ResolvedTheme {
  return preference === "system" ? systemTheme : preference;
}

export function readThemePreference(storage: ThemeStorage): ThemePreference {
  return parseThemePreference(storage.getItem(THEME_STORAGE_KEY));
}

export function storeThemePreference(
  storage: ThemeStorage,
  preference: ThemePreference,
): void {
  if (preference === "system") storage.removeItem(THEME_STORAGE_KEY);
  else storage.setItem(THEME_STORAGE_KEY, preference);
}
