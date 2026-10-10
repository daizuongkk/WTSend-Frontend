import type { SocketState } from "@/types/store";
import { io, type Socket } from "socket.io-client";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { useChatStore } from "./useChatStore";

const baseURL = import.meta.env.VITE_SOCKET_URL;

// Outside connectSocket, and that is the whole point: the retry path calls
// connectSocket again, so a counter declared inside it came back as zero on
// every attempt. MAX_RETRY was therefore never reached and a backend that
// stays down was retried for ever, once per backoff, until the tab was closed.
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
      // WebSocket only, no HTTP long-polling fallback. This is what lets the
      // backend run behind a plain load balancer without sticky sessions: a
      // polling handshake spreads one session across several requests, which
      // then have to land on the same instance. One socket, one instance.
      transports: ["websocket"],
    });

    set({ socket });

    socket.on("connect", () => {
      console.log("Đã kết nối với socket");
      // A connection that worked restores the full retry budget.
      retryCount = 0;

      // Messages delivered while this socket was down were missed -- the server
      // broadcasts to live rooms and does not replay -- so the open thread is
      // re-read. The conversation list is not: it is restored from storage and
      // fetched after login, the way it was before.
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
    const reconnectWithAFreshToken = async (reason: string) => {
      if (reconnecting) return;

      if (retryCount >= MAX_RETRY) {
        // Said out loud. Giving up in silence left the app looking connected
        // and simply never delivering anything again.
        toast.error("Mất kết nối tới server. Hãy tải lại trang.");
        return;
      }

      reconnecting = true;
      try {
        const delay = Math.min(1000 * 2 ** retryCount, 10000);
        await new Promise((res) => setTimeout(res, delay));
        retryCount++;

        // Throws now, so the branch below is reachable. While refresh()
        // swallowed its own failure this catch was dead code and a dead
        // session produced an endless retry loop instead of a sign-out.
        await useAuthStore.getState().refresh();

        // Two things can have changed during the backoff, and both used to be
        // assumed away: this closure's socket may no longer be the current one
        // (tearing down get().socket then killed a live connection somebody
        // else had just opened), and the user may have logged out (reconnecting
        // then opened a socket with no token behind it).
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

    socket.on("connect_error", (err) => {
      console.error(err);
      reconnectWithAFreshToken("connect_error");
    });

    // The server closes the socket when the access token that opened it
    // expires, and socket.io does NOT retry a disconnect the server initiated.
    // Without this the app went quiet after five minutes, still looking
    // connected, until the page was reloaded.
    socket.on("disconnect", (reason) => {
      if (reason !== "io server disconnect") return;
      reconnectWithAFreshToken(reason);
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
