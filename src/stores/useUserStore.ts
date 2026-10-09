import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { useAvatarStore } from "./useAvatarStore";

export const useUserStore = create<UserState>((set) => ({
  isSaving: false,

  updateProfile: async (formData) => {
    try {
      set({ isSaving: true });
      const { user, setUser } = useAuthStore.getState();
      const updatedUser = await userService.updateProfile(formData);

      if (user) {
        setUser(updatedUser);
      }
      toast.success("Cập nhật thông tin thành công!");
    } catch (error) {
      console.log("Lỗi xảy ra khi updateProfile", error);
      toast.error(
        "Có lỗi xảy ra khi cập nhật thông tin người dùng! Vui lòng thử lại.",
      );
    } finally {
      set({ isSaving: false });
      useAvatarStore.getState().setAvatarFile(null);
      useAvatarStore.getState().setPreviewUrl(null);
    }
  },
}));
