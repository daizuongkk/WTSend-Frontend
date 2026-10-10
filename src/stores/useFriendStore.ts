import type { FriendState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { friendService } from "../services/friendService";

export const useFriendStore = create<FriendState>((set) => ({
  loading: false,
  receivedList: [],
  sentList: [],
  friends: [],
  searchByUsername: async (username) => {
    try {
      set({ loading: true });
      await new Promise((r) => setTimeout(r, 300));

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
      // Rethrown, not returned as a string. The caller passed whatever came
      // back to toast.success, so a refusal -- already friends, request
      // already sent, user not found -- appeared as a green toast carrying the
      // error text, and the dialog closed as though it had worked.
      throw error;
    } finally {
      set({ loading: false });
    }
  },
  getAllFriendRequests: async () => {
    try {
      set({ loading: true });
      const result = await friendService.getAllFriendRequests();

      if (!result) return;
      const { received, sent } = result;
      set({ receivedList: received, sentList: sent });
    } catch (error) {
      console.error("Lỗi xảy ra khi get friend request", error);
      toast.error("Không tải được danh sách lời mời kết bạn.");
    } finally {
      set({ loading: false });
    }
  },
  acceptRequest: async (requestId) => {
    try {
      set({ loading: true });
      await friendService.acceptFriendRequest(requestId);
      // Only now. The service used to swallow its own failure, so this ran
      // regardless and the request vanished from the list whether or not the
      // friendship was ever created.
      set((state) => ({
        receivedList: state.receivedList.filter((r) => r.id !== requestId),
      }));
    } catch (error) {
      console.error("Lỗi xảy ra khi accept friend request", error);
      toast.error("Không chấp nhận được lời mời. Hãy thử lại.");
    } finally {
      set({ loading: false });
    }
  },
  declineRequest: async (requestId) => {
    try {
      set({ loading: true });
      await friendService.declineRequest(requestId);
      set((state) => ({
        receivedList: state.receivedList.filter((r) => r.id !== requestId),
      }));
    } catch (error) {
      console.error("Lỗi xảy ra khi decline friend request", error);
      toast.error("Không từ chối được lời mời. Hãy thử lại.");
    } finally {
      set({ loading: false });
    }
  },

  getFriends: async () => {
    try {
      set({ loading: true });
      const friends = await friendService.getFriendList();
      set({ friends: friends });
    } catch (error) {
      console.error("Lỗi xảy ra khi load friends", error);
      set({ friends: [] });
      toast.error("Không tải được danh sách bạn bè.");
    } finally {
      set({ loading: false });
    }
  },
}));
