import type { ThemeMode, ThemeState } from "@/types/store";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

const resolve = (mode: ThemeMode) =>
  mode === "dark" || (mode === "system" && systemDark.matches);

const apply = (isDark: boolean) =>
  document.documentElement.classList.toggle("dark", isDark);

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: "system",
      isDark: systemDark.matches,
      setMode: (mode) => {
        const isDark = resolve(mode);
        apply(isDark);
        set({ mode, isDark });
      },
    }),
    {
      name: "theme-storage",
      version: 1,
      partialize: (state) => ({ mode: state.mode }),
      // v0 lưu { isDark }: giữ nguyên lựa chọn cũ thay vì đổi sang "system".
      migrate: (persisted) => {
        const old = persisted as { isDark?: boolean } | undefined;
        return { mode: old?.isDark ? "dark" : "light" } as ThemeState;
      },
      onRehydrateStorage: () => (state) => state?.setMode(state.mode),
    },
  ),
);

// Đang theo hệ thống thì đổi ngay khi người dùng đổi theme của máy.
systemDark.addEventListener("change", () => {
  const { mode, setMode } = useThemeStore.getState();
  if (mode === "system") setMode(mode);
});
