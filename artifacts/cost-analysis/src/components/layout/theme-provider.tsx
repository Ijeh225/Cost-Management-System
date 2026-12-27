import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

/**
 * New look (Batch UI-A): four themes. Glass is the default.
 * Each theme is also "dark" or "light", so the existing `dark:` styles keep working.
 * The choice is saved on this device only (localStorage key "theme"), like the old switch.
 * Old saved values carry over: "dark" becomes Glass, "light" becomes Clean light.
 */
export type ThemeName = "glass" | "clean" | "modern" | "warm";
type Mode = "dark" | "light";

export const THEMES: { name: ThemeName; label: string; mode: Mode; swatches: [string, string, string] }[] = [
  { name: "glass",  label: "Glass",             mode: "dark",  swatches: ["#0b1220", "#2563eb", "#0d9488"] },
  { name: "clean",  label: "Clean light",       mode: "light", swatches: ["#f6f7f9", "#ffffff", "#4f46e5"] },
  { name: "modern", label: "Modern dark",       mode: "dark",  swatches: ["#09090b", "#141417", "#22c55e"] },
  { name: "warm",   label: "Warm professional", mode: "light", swatches: ["#f4f1ea", "#16302b", "#2a8a72"] },
];
export const DEFAULT_THEME: ThemeName = "glass";

export function readSavedTheme(saved: string | null): ThemeName {
  if (saved === "dark") return "glass";
  if (saved === "light") return "clean";
  return THEMES.some(t => t.name === saved) ? (saved as ThemeName) : DEFAULT_THEME;
}

const ThemeContext = createContext<{
  theme: Mode;
  themeName: ThemeName;
  setThemeName: (name: ThemeName) => void;
  toggleTheme: () => void;
}>({
  theme: "dark",
  themeName: DEFAULT_THEME,
  setThemeName: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    try {
      return readSavedTheme(localStorage.getItem("theme"));
    } catch {
      return DEFAULT_THEME;
    }
  });
  const mode: Mode = THEMES.find(t => t.name === themeName)?.mode ?? "dark";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(mode);
    root.setAttribute("data-theme", themeName);
    try {
      localStorage.setItem("theme", themeName);
    } catch {}
  }, [themeName, mode]);

  const toggleTheme = () => setThemeName(t => (t === "glass" || t === "modern" ? "clean" : "glass"));

  return (
    <ThemeContext.Provider value={{ theme: mode, themeName, setThemeName, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
