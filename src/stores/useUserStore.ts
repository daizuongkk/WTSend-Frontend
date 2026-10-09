import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { useAvatarStore } from "./useAvatarStore";

export const useUserStore = create<UserState>((set) => ({
  isSaving: false,

  setOnlineVisibility: async (visible) => {
    const { user, setUser } = useAuthStore.getState();
    const previous = user?.showOnlineStatus ?? true;
    try {
      const updatedUser = await userService.setOnlineVisibility(visible);
      if (user) setUser(updatedUser);
      toast.success(
        visible
          ? "Người khác sẽ thấy khi bạn online."
          : "Bạn sẽ hiện là offline với người khác.",
      );
      return visible;
    } catch (error) {
      console.error("Lỗi xảy ra khi setOnlineVisibility", error);
      toast.error("Không đổi được trạng thái hiển thị. Hãy thử lại.");
      // The switch is optimistic, so the caller needs the old value back --
      // otherwise it keeps showing a setting the server never accepted.
      return previous;
    }
  },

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
