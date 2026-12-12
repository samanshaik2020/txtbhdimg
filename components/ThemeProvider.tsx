"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

// Only a deliberate toggle should override the new light default.
const preferenceKey = "textbehind-editor-theme";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(preferenceKey, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(preferenceKey, onChange);
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(preferenceKey), () => null);
  const theme = saved === "dark" ? "dark" : "light";

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem(preferenceKey, next);
    window.dispatchEvent(new Event(preferenceKey));
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme requires ThemeProvider");
  return context;
}

