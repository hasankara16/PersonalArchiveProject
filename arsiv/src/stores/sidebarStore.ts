import { create } from "zustand";

interface SidebarState {
  collapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (v: boolean) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: false,
  toggleCollapsed: () =>
    set((state) => {
      const next = !state.collapsed;
      if (typeof window !== "undefined") {
        localStorage.setItem("arkiv-sidebar-collapsed", String(next));
      }
      return { collapsed: next };
    }),
  setCollapsed: (v) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("arkiv-sidebar-collapsed", String(v));
    }
    set({ collapsed: v });
  },
}));
