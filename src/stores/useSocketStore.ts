import type { SocketState } from "@/types/store";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { useChatStore } from "./useChatStore";

const baseURL = import.meta.env.VITE_SOCKET_URL;

const MAX_RETRY = 5;
let reconnecting = false;
let retryCount = 0;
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

    socket.on("connect", async () => {
      console.log("Đã kết nối với socket");
      retryCount = 0;

      await useChatStore.getState().refreshActiveConversation();
      await useChatStore.getState().fetchConversations();
    });
    socket.on("online-users", (userIds: string[]) => {
      set({ onlineUsers: userIds });
    });

    socket.on(
      "presence-changed",
      ({ userId, online }: { userId: string; online: boolean }) => {
        set((state) => {
          let onlineUsers = state.onlineUsers;

          if (online && !state.onlineUsers.includes(userId)) {
            onlineUsers = [...state.onlineUsers, userId];
          } else if (!online) {
            onlineUsers = state.onlineUsers.filter((id) => id !== userId);
          }

          return { onlineUsers };
        });
      },
    );

    socket.on("new-message", async ({ message, conversation }) => {
      await useChatStore.getState().addMessage(message);

      useChatStore.getState().updateConversation({ ...conversation });

      if (
        useChatStore.getState().activeConversationId === message.conversationId
      ) {
        await useChatStore.getState().markAsSeen();
      }
    });

    socket.on("read-message", ({ conversation }) => {
      useChatStore.getState().updateConversation(conversation);
    });

    socket.on("accepted-friend", ({ conversation }) => {
      useChatStore.getState().updateConversation(conversation);
    });

    const reconnectWithAFreshToken = async (reason: string) => {
      if (reconnecting) return;

      if (retryCount >= MAX_RETRY) {
        toast.error("Mất kết nối tới server. Hãy tải lại trang.");
        return;
      }

      reconnecting = true;
      try {
        const delay = Math.min(1000 * 2 ** retryCount, 10000);
        await new Promise((res) => setTimeout(res, delay));
        retryCount++;

        await useAuthStore.getState().refresh();

        if (get().socket !== socket) return;
        if (!useAuthStore.getState().accessToken) return;

        socket.disconnect();
        set({ socket: null });
        get().connectSocket();
      } catch (e) {
        console.error(`Không kết nối lại được socket (${reason})`, e);
        useAuthStore.getState().clearState();
      } finally {
        reconnecting = false;
      }
    };

    socket.on("connect_error", async (err) => {
      console.error(err);
      await reconnectWithAFreshToken("connect_error");
    });

    socket.on("disconnect", async (reason) => {
      if (reason !== "io server disconnect") return;
      await reconnectWithAFreshToken(reason);
    });
    socket.on("new-group", (conversation) => {
      useChatStore.getState().addConvo(conversation);
      socket.emit("join-conversation", conversation.id);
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
