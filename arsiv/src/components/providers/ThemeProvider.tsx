"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/stores/themeStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const setTheme = useThemeStore((s) => s.setTheme);

  useEffect(() => {
    const saved = localStorage.getItem("arkiv-theme") as "dark" | "light" | null;
    const theme = saved || "dark";
    setTheme(theme);
  }, [setTheme]);

  return <>{children}</>;
}
