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
};
