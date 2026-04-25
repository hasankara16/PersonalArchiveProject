"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Film,
  Tv,
  Sparkles,
  PenLine,
  Quote,
  StickyNote,
  FolderOpen,
  Target,
  BarChart3,
  CalendarDays,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/(auth)/actions";
import { useSidebarStore } from "@/stores/sidebarStore";

const navItems = [
  { href: "/", label: "Özet", icon: LayoutDashboard },
  { href: "/books", label: "Kitaplar", icon: BookOpen },
  { href: "/movies", label: "Filmler", icon: Film },
  { href: "/series", label: "Diziler", icon: Tv },
  { href: "/anime", label: "Animeler", icon: Sparkles },
  { href: "/writings", label: "Yazılar", icon: PenLine },
  { href: "/quotes", label: "Alıntılar", icon: Quote },
  { href: "/notes", label: "Notlar", icon: StickyNote },
  { href: "/collections", label: "Koleksiyonlar", icon: FolderOpen },
  { href: "/goals", label: "Hedefler", icon: Target },
  { href: "/statistics", label: "İstatistikler", icon: BarChart3 },
  { href: "/timeline", label: "Zaman Çizelgesi", icon: CalendarDays },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed } = useSidebarStore();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col h-screen bg-bg-surface border-r border-border-subtle fixed left-0 top-0 z-40 transition-[width] duration-200",
        collapsed ? "w-16" : "w-sidebar"
      )}
      aria-label="Ana navigasyon"
    >
      {/* Logo + toggle */}
      <div
        className={cn(
          "border-b border-border-subtle flex items-center",
          collapsed ? "justify-center p-3" : "justify-between p-6"
        )}
      >
        {!collapsed && (
          <Link href="/" className="block">
            <h1 className="font-display text-2xl text-text-primary">Kişisel Arşiv</h1>
            <div className="w-8 h-px bg-accent-primary mt-1" />
          </Link>
        )}
        <button
          onClick={toggleCollapsed}
          className="p-1.5 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle transition-colors"
          aria-label={collapsed ? "Sidebar'ı aç" : "Sidebar'ı gizle"}
          title={collapsed ? "Sidebar'ı aç" : "Sidebar'ı gizle"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Navigasyon */}
      <nav className={cn("flex-1 py-4 overflow-y-auto", collapsed ? "px-2" : "px-3")}>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center rounded-button text-sm transition-colors",
                    collapsed
                      ? "justify-center px-2 py-2.5"
                      : "gap-3 px-3 py-2.5",
                    isActive
                      ? collapsed
                        ? "bg-accent-subtle text-accent-primary"
                        : "bg-accent-subtle text-accent-primary border-l-2 border-accent-primary"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
                  )}
                >
                  <item.icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Alt kisim */}
      <div className={cn("border-t border-border-subtle", collapsed ? "p-2" : "p-3")}>
        <button
          onClick={() => signOut()}
          title={collapsed ? "Çıkış Yap" : undefined}
          className={cn(
            "flex items-center text-sm text-text-secondary hover:text-status-error hover:bg-bg-subtle rounded-button transition-colors w-full",
            collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
          )}
        >
          <LogOut size={18} />
          {!collapsed && <span>Çıkış Yap</span>}
        </button>
      </div>
    </aside>
  );
}
