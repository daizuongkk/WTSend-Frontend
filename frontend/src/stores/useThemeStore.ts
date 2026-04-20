import type { ThemeState } from "@/types/store";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDark: false,
      toggleTheme: () => {
        const newVal = !get().isDark;
        set({ isDark: newVal });
        if (newVal) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      },
      setTheme: (dark: boolean) => {
        set({ isDark: dark });
        if (dark) document.documentElement.classList.add("dark");
        else document.documentElement.classList.remove("dark");
      },
    }),
    {
      name: "theme-storage",
    },
  ),
);
