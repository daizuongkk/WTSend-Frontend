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
      // WebSocket only, no HTTP long-polling fallback. This is what lets the
      // backend run behind a plain load balancer without sticky sessions: a
      // polling handshake spreads one session across several requests, which
      // then have to land on the same instance. One socket, one instance.
      transports: ["websocket"],
    });

    set({ socket });

    socket.on("connect", () => {
      console.log("Đã kết nối với socket");

      // Anything delivered while this socket was down was simply missed -- the
      // server broadcasts to live rooms and does not replay. Re-reading on every
      // connect covers the reconnect case as well as the first one, where it is
      // a cheap no-op because nothing is loaded yet.
      useChatStore.getState().fetchConversations();
      useChatStore.getState().refreshActiveConversation();
    });
    // Snapshot, sent once to this socket when it connects.
    socket.on("online-users", (userIds: string[]) => {
      set({ onlineUsers: userIds });
    });

    // Delta. The server used to rebroadcast the whole list to every socket on
    // each connect and disconnect, which grew with the square of the user count.
    socket.on(
      "presence-changed",
      ({ userId, online }: { userId: string; online: boolean }) => {
        set((state) => ({
          onlineUsers: online
            ? state.onlineUsers.includes(userId)
              ? state.onlineUsers
              : [...state.onlineUsers, userId]
            : state.onlineUsers.filter((id) => id !== userId),
        }));
      },
    );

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

    // lastMessage comes with the event but the conversation payload already
    // carries it, so only the conversation is applied.
    socket.on("read-message", ({ conversation }) => {
      useChatStore.getState().updateConversation(conversation);
    });
    let reconnecting = false;
    let retryCount = 0;
    const MAX_RETRY = 5;

    socket.on("connect_error", async (err) => {
      console.log(err);

      if (reconnecting || retryCount >= MAX_RETRY) return;

      reconnecting = true;

      const delay = Math.min(1000 * 2 ** retryCount, 10000); // exponential backoff
      await new Promise((res) => setTimeout(res, delay));

      retryCount++;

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
