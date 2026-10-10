import api from "@/lib/axios";

export const friendService = {
  async searchByUsername(username: string) {
    // Encoded: a username with a & or a # was cut off or changed the query
    // string, and the search then looked for something the user never typed.
    const res = await api.get(
      `/users/search?username=${encodeURIComponent(username)}`,
    );
    return res.data;
  },

  async sendFriendRequest(to: string, message?: string) {
    const res = await api.post("/friend-requests", {
      to: to,
      message: message,
    });
    return res.data;
  },

  // None of these three catch. They used to, which made every one of them
  // return undefined on failure instead of throwing -- so the store could not
  // tell a refused accept from an accepted one, and removed the request from
  // the list either way. The user was left believing they had a new friend.
  async getAllFriendRequests() {
    const res = await api.get("/friend-requests");
    const { sent, received } = res.data;
    return { sent, received };
  },

  async acceptFriendRequest(requestId: number) {
    const res = await api.post(`/friend-requests/${requestId}/accept`);
    return res.data;
  },

  async declineRequest(requestId: number) {
    await api.post(`/friend-requests/${requestId}/reject`);
  },

  async getFriendList() {
    const res = await api.get("/friends");
    return res.data;
  },
};
