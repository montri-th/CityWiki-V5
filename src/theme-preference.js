export const THEME_PREFERENCE_STORAGE_KEY = "citywiki-theme-preference-v2";

export function normalizeThemePreference(value) {
  return value === "light" || value === "dark" ? value : "system";
}

export function systemTheme(prefersDark) {
  return prefersDark ? "dark" : "light";
}

export function resolveTheme(preference, prefersDark) {
  const normalized = normalizeThemePreference(preference);
  return normalized === "system" ? systemTheme(prefersDark) : normalized;
}

export function nextThemeOverride(resolvedTheme) {
  return resolvedTheme === "dark" ? "light" : "dark";
}
