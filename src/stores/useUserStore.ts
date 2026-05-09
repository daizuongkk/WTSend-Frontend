import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";

export const useUserStore = create<UserState>(() => ({
  updateAvatarUrl: async (formData) => {
    try {
      const { user, setUser } = useAuthStore.getState();
      const data = await userService.uploadAvatar(formData);

      if (user) {
        setUser({
          ...user,
          avatarUrl: data.avatarUrl,
        });
      }
    } catch (error) {
      console.error("Lỗi khi updateAvatarUrl", error);
      toast.error("Upload avatar thất bại!");
    }
  },

  updateProfile: async (
    username: string,
    displayName: string,
    email: string,
    phone: string,
    bio: string,
  ) => {
    try {
      const { user, setUser } = useAuthStore.getState();
      const updatedUser = await userService.updateProfile(
        username,
        displayName,
        email,
        phone,
        bio,
      );

      if (user) {
        setUser(updatedUser);
      }
    } catch (error) {
      console.log("Lỗi xảy ra khi updateProfile", error);
      toast.error(
        "Có lỗi xảy ra khi cập nhật thông tin người dùng! Vui lòng thử lại sau.",
      );
    }
  },
}));
