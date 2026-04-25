"use client";

import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { useSidebarStore } from "@/stores/sidebarStore";
import { cn } from "@/lib/utils";

export function Topbar() {
  const { theme, toggleTheme } = useThemeStore();
  const { collapsed } = useSidebarStore();

  return (
    <header
      className={cn(
        "hidden lg:flex items-center justify-end h-14 pl-16 pr-6 border-b border-border-subtle bg-bg-surface fixed top-0 right-0 z-30 transition-[left] duration-200",
        collapsed ? "left-16" : "left-[240px]"
      )}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle transition-colors"
          aria-label="Tema değiştir"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
