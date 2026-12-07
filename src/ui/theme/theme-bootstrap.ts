import { THEME_STORAGE_KEY } from "./theme-preference";

export const themeBootstrapScript = `(() => {
  try {
    const saved = window.localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    const dark = saved === "dark" || (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch {
    document.documentElement.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
})();`;
