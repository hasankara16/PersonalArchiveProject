"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Film,
  Sparkles,
  PenLine,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  Tv,
  Quote,
  StickyNote,
  FolderOpen,
  Target,
  BarChart3,
  CalendarDays,
  Sun,
  Moon,
  LogOut,
  X,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { signOut } from "@/app/(auth)/actions";

const mainItems = [
  { href: "/", label: "Özet", icon: LayoutDashboard },
  { href: "/books", label: "Kitaplar", icon: BookOpen },
  { href: "/movies", label: "Filmler", icon: Film },
  { href: "/series", label: "Diziler", icon: Tv },
];

const moreItems = [
  { href: "/anime", label: "Anime", icon: Sparkles },
  { href: "/writings", label: "Yazılar", icon: PenLine },
  { href: "/quotes", label: "Alıntılar", icon: Quote },
  { href: "/notes", label: "Notlar", icon: StickyNote },
  { href: "/collections", label: "Koleksiyonlar", icon: FolderOpen },
  { href: "/goals", label: "Hedefler", icon: Target },
  { href: "/statistics", label: "İstatistikler", icon: BarChart3 },
  { href: "/timeline", label: "Zaman Çizelgesi", icon: CalendarDays },
];

export function MobileNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { theme, toggleTheme } = useThemeStore();

  return (
    <>
      {/* More menu overlay */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Ek navigasyon menüsü">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setMoreOpen(false)}
          />
          <div className="absolute bottom-16 left-0 right-0 bg-bg-elevated border-t border-border rounded-t-lg p-4 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-sm text-text-primary">Daha Fazla</h3>
              <button
                onClick={() => setMoreOpen(false)}
                className="text-text-muted"
                aria-label="Menüyü kapat"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {moreItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 py-3 rounded-card text-xs transition-colors",
                    pathname.startsWith(item.href)
                      ? "bg-accent-subtle text-accent-primary"
                      : "text-text-secondary hover:bg-bg-subtle"
                  )}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <div className="flex gap-2 mt-4 pt-4 border-t border-border">
              <button
                onClick={toggleTheme}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs text-text-secondary hover:bg-bg-subtle rounded-button transition-colors"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                {theme === "dark" ? "Aydınlık" : "Koyu"}
              </button>
              <button
                onClick={() => signOut()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs text-text-secondary hover:text-status-error rounded-button transition-colors"
              >
                <LogOut size={16} />
                Çıkış
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-bg-surface border-t border-border-subtle pb-[env(safe-area-inset-bottom)]" aria-label="Ana navigasyon">
        <div className="flex items-center justify-around h-16">
          {mainItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-1 px-3 min-w-[44px] min-h-[44px] justify-center",
                  "text-xs transition-colors",
                  isActive ? "text-accent-primary" : "text-text-muted"
                )}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={cn(
              "flex flex-col items-center gap-1 py-1 px-3 min-w-[44px] min-h-[44px] justify-center",
              "text-xs transition-colors",
              moreOpen ? "text-accent-primary" : "text-text-muted"
            )}
          >
            <MoreHorizontal size={20} />
            <span>Daha</span>
          </button>
        </div>
      </nav>
    </>
  );
}
