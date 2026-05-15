import type { AvatarState } from "@/types/store";
import { create } from "zustand";

export const useAvatarStore = create<AvatarState>((set) => ({
  previewUrl: null,
  avatarFile: null,
  setPreviewUrl: (url) => set({ previewUrl: url }),
  setAvatarFile: (avt) => set({ avatarFile: avt }),
}));
