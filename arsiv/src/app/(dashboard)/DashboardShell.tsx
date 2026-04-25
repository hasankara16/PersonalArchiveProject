"use client";

import { useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Topbar } from "@/components/layout/Topbar";
import { useSidebarStore } from "@/stores/sidebarStore";
import { cn } from "@/lib/utils";

export function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { collapsed, setCollapsed } = useSidebarStore();

  useEffect(() => {
    const stored = localStorage.getItem("arkiv-sidebar-collapsed");
    if (stored !== null) setCollapsed(stored === "true");
  }, [setCollapsed]);

  return (
    <div className="min-h-screen bg-bg-base">
      <Sidebar />
      <MobileNav />

      {/* Ana icerik alani */}
      <div
        className={cn(
          "pb-24 lg:pb-0 transition-[margin-left] duration-200",
          collapsed ? "lg:ml-16" : "lg:ml-sidebar"
        )}
      >
        <Topbar />
        <main className="lg:mt-14">
          <div className="px-6 lg:px-16 py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
