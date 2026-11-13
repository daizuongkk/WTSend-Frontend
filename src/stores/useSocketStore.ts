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

    socket.on("connect", async () => {
      console.log("Đã kết nối với socket");
      // A connection that worked restores the full retry budget.
      retryCount = 0;

      // Everything delivered while this socket was down was missed -- the
      // server broadcasts to live rooms and does not replay -- so both halves
      // are re-read: the open thread's messages, and the conversation list,
      // whose last-message line and unread badges are otherwise frozen at
      // whatever storage rehydrated.
      await useChatStore.getState().refreshActiveConversation();
      await useChatStore.getState().fetchConversations();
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

      // Applied BEFORE markAsSeen, and the order is load-bearing. markAsSeen
      // reads the store to decide whether there is anything to mark, and it
      // gives up on `unreadCounts === 0`. Called first, it was always reading
      // the state from before this message arrived: in an already-open thread
      // the count was still 0, so no POST was sent at all -- and then this line
      // wrote the new count in, lighting a badge on the conversation the user
      // was looking at and leaving the sender without a read receipt.
      useChatStore.getState().updateConversation({ ...conversation });

      if (
        useChatStore.getState().activeConversationId === message.conversationId
      ) {
        await useChatStore.getState().markAsSeen();
      }
    });

    // lastMessage comes with the event but the conversation payload already
    // carries it, so only the conversation is applied.
    socket.on("read-message", ({ conversation }) => {
      useChatStore.getState().updateConversation(conversation);
    });

    socket.on("accepted-friend", ({ conversation }) => {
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

    socket.on("connect_error", async (err) => {
      console.error(err);
      await reconnectWithAFreshToken("connect_error");
    });

    // The server closes the socket when the access token that opened it
    // expires, and socket.io does NOT retry a disconnect the server initiated.
    // Without this the app went quiet after five minutes, still looking
    // connected, until the page was reloaded.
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
