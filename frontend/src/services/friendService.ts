import api from "@/lib/axios";

export const friendService = {
  async searchByUsername(username: string) {
    const res = await api.get(`/users/search?username=${username}`);
    return res.data;
  },

  async sendFriendRequest(to: string, message?: string) {
    const res = await api.post("/friend-requests", {
      to: to,
      message: message,
    });
    return res.data;
  },

  async getAllFriendRequests() {
    try {
      const res = await api.get("/friend-requests");
      const { sent, received } = res.data;
      return { sent, received };
    } catch (error) {
      console.error("Lỗi khi get friend request", error);
    }
  },

  async acceptFriendRequest(requestId: number) {
    try {
      const res = await api.post(`/friend-requests/${requestId}/accept`);
      return res.data;
    } catch (error) {
      console.error("Lỗi khi chấp nhận lời mời kết bạn", error);
    }
  },

  async declineRequest(requestId: number) {
    try {
      await api.post(`/friend-requests/${requestId}/reject`);
    } catch (error) {
      console.error("Lỗi khi từ chối lời mời kết bạn", error);
    }
  },

  async getFriendList() {
    const res = await api.get("/friends");
    return res.data;
  },
};
