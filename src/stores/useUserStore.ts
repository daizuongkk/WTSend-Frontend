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

  updateProfile: async ({
    username,
    displayName,
    email,
    phone,
    birthday,
    bio,
  }) => {
    try {
      const { user, setUser } = useAuthStore.getState();
      const updatedUser = await userService.updateProfile(
        username,
        displayName,
        email,
        phone ?? "",
        birthday ?? "",
        bio ?? "",
      );

      if (user) {
        setUser(updatedUser);
      }
    } catch (error) {
      console.log("Lỗi xảy ra khi updateProfile", error);
    }
  },
}));
