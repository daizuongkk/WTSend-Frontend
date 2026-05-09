import type { AvatarState } from "@/types/store";
import { create } from "zustand";

export const useAvatarStore = create<AvatarState>((set) => ({
  previewUrl: null,
  formAvatar: null,
  setPreviewUrl: (url) => set({ previewUrl: url }),
  setFormAvatar: (avt) => set({ formAvatar: avt }),
}));
