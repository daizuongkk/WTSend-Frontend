import type { SocketState } from "@/types/store";
import { io, type Socket } from "socket.io-client";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { useChatStore } from "./useChatStore";

const baseURL = import.meta.env.VITE_SOCKET_URL;
export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  connectSocket: () => {
    const accessToken = useAuthStore.getState().accessToken;
    const exixtingSocket = get().socket;
    if (exixtingSocket) return;
    const socket: Socket = io(baseURL, {
      query: {
        token: accessToken,
      },
      transports: ["websocket"],
    });

    set({ socket });

    socket.on("connect", () => {
      console.log("Đã kết nối với socket");
    });
    socket.on("online-users", (userIds) => {
      set({ onlineUsers: userIds });
    });

    socket.on("new-message", ({ message, conversation }) => {
      useChatStore.getState().addMessage(message);

      const updatedConversation = {
        ...conversation,
      };

      if (
        useChatStore.getState().activeConversationId === message.conversationId
      ) {
        useChatStore.getState().markAsSeen();
      }

      useChatStore.getState().updateConversation(updatedConversation);
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    socket.on("read-message", ({ conversation, lastMessage }) => {
      useChatStore.getState().updateConversation(conversation);
    });
    let reconnecting = false;
    socket.on("connect_error", async (err) => {
      console.log(err);
      if (reconnecting) return;
      reconnecting = true;

      try {
        await useAuthStore.getState().refresh();
        socket.disconnect();
        set({ socket: null });
        get().connectSocket();
      } catch (e) {
        console.error(e);
        useAuthStore.getState().clearState();
      } finally {
        reconnecting = false;
      }
    });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
