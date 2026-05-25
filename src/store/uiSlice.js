import { create } from "zustand";

/**
 * UI store: view routing, sidebar, theme.
 *
 * State migrated from:
 *   - App.jsx: view ("dashboard" | "exams" | "exam-runner")
 *   - (future) sidebar collapsed/expanded
 *   - (future) theme dark/light
 */
const useUIStore = create((set) => ({
  /* ── view routing (replaces conditional rendering in App.jsx) ── */
  view: "dashboard",

  /* ── sidebar (for future AppLayout) ── */
  sidebarOpen: true,

  /* ── theme ── */
  theme: "dark",

  /* ── focus mode (hide navbar for immersive exam) ── */
  focusMode: false,

  /* ── actions: view ── */
  setView: (view) => set({ view }),

  navigateTo: (view, payload) =>
    set({ view, ...(payload ? { ...payload } : {}) }),

  /* ── actions: sidebar ── */
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  /* ── actions: theme ── */
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),

  /* ── actions: focus mode ── */
  setFocusMode: (on) => set({ focusMode: on }),
  toggleFocusMode: () =>
    set((state) => ({ focusMode: !state.focusMode })),
}));

export { useUIStore };
