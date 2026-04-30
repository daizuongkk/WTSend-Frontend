import type { FriendState } from "@/types/store";
import { create } from "zustand";
import { friendService } from "../services/friendService";

export const useFriendState = create<FriendState>((set, get) => ({
  loading: false,
  searchByUsername: async (username) => {
    try {
      set({ loading: true });
      const user = await friendService.searchByUsername(username);
      return user;
    } catch (error) {
      console.error("Lỗi xảy ra khi search friend", error);
      return null;
    } finally {
      set({ loading: false });
    }
  },

  addFriend: async (to, message) => {
    try {
      set({ loading: true });
      const res = await friendService.sendFriendRequest(to, message);
      return res;
    } catch (error) {
      console.error("lỗi xảy ra khi add Friend", error);
      return "Lỗi xảy ra khi gửi lời mời kết bạn. Hãy thử lại.";
    } finally {
      set({ loading: false });
    }
  },
}));
