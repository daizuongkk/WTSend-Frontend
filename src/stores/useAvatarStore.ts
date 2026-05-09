import type { AvatarState } from "@/types/store";
import { create } from "zustand";

export const useAvatarStore = create<AvatarState>((set) => ({
  previewUrl: null,
  setPreviewUrl: (url) => set({ previewUrl: url }),
}));
