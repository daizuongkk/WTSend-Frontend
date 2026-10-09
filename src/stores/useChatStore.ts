import { chatService } from "@/services/chatService";
import type { Message } from "@/types/chat";
import type { ChatState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./useAuthStore";
import { useSocketStore } from "./useSocketStore";

// Placeholder ids for messages that exist only on this client. Negative so they
// can never collide with a server id, which is what makes "replace the
// optimistic row with the stored one" a plain filter by id.
let optimisticIdSeed = 0;
const nextOptimisticId = () => --optimisticIdSeed;

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      messages: {},
      activeConversationId: null,
      convoLoading: false,
      initialLoading: false,
      messageLoading: false,
      loading: false,
      setActiveConversation: (id) => set({ activeConversationId: id }),
      reset: () => {
        set({
          conversations: [],
          messages: {},
          activeConversationId: null,
          convoLoading: false,
          messageLoading: false,
        });
      },

      fetchConversations: async () => {
        try {
          set({ convoLoading: true });
          await new Promise((r) => setTimeout(r, 500));
          const conversations = await chatService.fetchConversations();
          set({ conversations, convoLoading: false });
        } catch (err) {
          console.error(err);
          toast.error("Không tải được danh sách trò chuyện.");
          set({ convoLoading: false });
        }
      },

      fetchMessages: async (conversationId) => {
        const { activeConversationId, messages } = get();
        const { user } = useAuthStore.getState();
        const convoId = conversationId ?? activeConversationId;

        if (!convoId) return;
        const current = messages?.[convoId];
        const nextCursor =
          current?.nextCursor === undefined ? "" : current?.nextCursor;

        if (nextCursor === null) return;

        const isFirstLoad = !current || current.items.length === 0;

        if (isFirstLoad) {
          set({ initialLoading: true });
        } else {
          set({ messageLoading: true });
        }
        await new Promise((r) => setTimeout(r, 500));
        try {
          const { messages: fetched, cursor } = await chatService.fetchMessages(
            convoId,
            nextCursor,
          );
          const processed = fetched.map((m) => ({
            ...m,
            isOwn: m.sender.id === user?.id,
          }));

          set((state) => {
            const prev = state.messages[convoId]?.items ?? [];
            const merged =
              prev.length > 0 ? [...processed, ...prev] : processed;
            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: merged,
                  hasMore: !!cursor,
                  nextCursor: cursor ?? null,
                },
              },
            };
          });
        } catch (error) {
          console.error("Có lỗi xảy ra khi fetchMessages", error);
          toast.error("Không tải được tin nhắn.");
        } finally {
          set({ messageLoading: false, initialLoading: false });
        }
      },

      sendDirectMessage: async (recipientId, content, imgUrl) => {
        const conversationId = get().activeConversationId;
        const optimistic = get().addOptimisticMessage(
          conversationId,
          content,
          imgUrl,
          recipientId,
        );

        try {
          const saved = await chatService.sendDirectMessage(
            recipientId,
            conversationId || undefined,
            imgUrl,
            content,
          );
          get().settleOptimisticMessage(conversationId, optimistic, saved);
        } catch (error) {
          console.error("lỗi xảy ra khi gửi direct message", error);
          get().failOptimisticMessage(conversationId, optimistic);
          toast.error("Không gửi được tin nhắn. Bấm để thử lại.");
        }
      },

      sendGroupMessage: async (conversationId, content, imgUrl) => {
        const optimistic = get().addOptimisticMessage(
          conversationId,
          content,
          imgUrl,
          null,
        );

        try {
          const saved = await chatService.sendGroupMessage(
            conversationId,
            content,
            imgUrl,
          );
          get().settleOptimisticMessage(conversationId, optimistic, saved);
        } catch (error) {
          console.error("Lỗi xảy ra khi gửi group message", error);
          get().failOptimisticMessage(conversationId, optimistic);
          toast.error("Không gửi được tin nhắn. Bấm để thử lại.");
        }
      },

      // The message appears immediately instead of only when its own socket
      // echo arrives. Before this, a sender saw nothing until the round trip
      // completed -- and nothing at all if the socket had dropped while the
      // POST still succeeded.
      addOptimisticMessage: (conversationId, content, imgUrl, recipientId) => {
        const { user } = useAuthStore.getState();
        // No conversation yet (the very first message to a friend), so there is
        // no thread to show it in. The POST still goes through.
        if (!conversationId || !user) return null;

        const id = nextOptimisticId();
        const optimistic: Message = {
          id,
          conversationId,
          sender: {
            id: user.id,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
          },
          content: content ?? null,
          imgUrl: imgUrl ?? null,
          createdAt: new Date().toISOString(),
          isOwn: true,
          pending: true,
          retryRecipientId: recipientId,
        };

        set((state) => {
          const bucket = state.messages[conversationId];
          if (!bucket) return state;
          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...bucket,
                items: [...bucket.items, optimistic],
              },
            },
          };
        });

        return id;
      },

      settleOptimisticMessage: (conversationId, optimisticId, saved) => {
        if (!conversationId) return;

        set((state) => {
          const bucket = state.messages[conversationId];
          if (!bucket) return state;

          // Filtering the real id too, because the socket echo can land before
          // this response does -- in which case the row is already here.
          const withoutEither = bucket.items.filter(
            (m) => m.id !== optimisticId && m.id !== saved.id,
          );

          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...bucket,
                items: [...withoutEither, { ...saved, isOwn: true }],
              },
            },
          };
        });
      },

      failOptimisticMessage: (conversationId, optimisticId) => {
        if (!conversationId || optimisticId === null) return;

        set((state) => {
          const bucket = state.messages[conversationId];
          if (!bucket) return state;
          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...bucket,
                items: bucket.items.map((m) =>
                  m.id === optimisticId
                    ? { ...m, pending: false, failed: true }
                    : m,
                ),
              },
            },
          };
        });
      },

      // Drops the failed bubble and sends again, so the text the user typed is
      // never lost to a network blip.
      retryMessage: async (conversationId, messageId) => {
        const failed = get().messages[conversationId]?.items.find(
          (m) => m.id === messageId,
        );
        if (!failed?.failed) return;

        set((state) => {
          const bucket = state.messages[conversationId];
          if (!bucket) return state;
          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...bucket,
                items: bucket.items.filter((m) => m.id !== messageId),
              },
            },
          };
        });

        if (failed.retryRecipientId) {
          await get().sendDirectMessage(
            failed.retryRecipientId,
            failed.content ?? "",
            failed.imgUrl ?? undefined,
          );
        } else {
          await get().sendGroupMessage(
            conversationId,
            failed.content ?? "",
            failed.imgUrl ?? undefined,
          );
        }
      },

      // fetchMessages only ever walks backwards: it uses nextCursor and
      // prepends, and refuses once the cursor is exhausted. So recovering after
      // a dropped socket needs its own path -- this one asks for the newest
      // page and merges by id, leaving older pages already loaded in place.
      //
      // This is the real safety net for a missed realtime frame, whatever the
      // cause: a socket drop, a server restart, a laptop lid. Without it a
      // message delivered while the socket was down stays invisible until a
      // full reload.
      refreshActiveConversation: async () => {
        const { activeConversationId } = get();
        const { user } = useAuthStore.getState();
        if (!activeConversationId || !user) return;

        try {
          const { messages: fetched } = await chatService.fetchMessages(
            activeConversationId,
            "",
          );

          set((state) => {
            const bucket = state.messages[activeConversationId];
            if (!bucket) return state;

            const byId = new Map(bucket.items.map((m) => [m.id, m]));
            for (const m of fetched) {
              byId.set(m.id, { ...m, isOwn: m.sender.id === user.id });
            }

            // A pending or failed send has no server row yet, so it would be
            // dropped by a merge keyed on stored ids.
            const localOnly = bucket.items.filter(
              (m) => m.pending || m.failed,
            );

            const merged = [...byId.values()]
              .filter((m) => !m.pending && !m.failed)
              .sort(
                (a, b) =>
                  new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime() || a.id - b.id,
              );

            return {
              messages: {
                ...state.messages,
                [activeConversationId]: {
                  ...bucket,
                  items: [...merged, ...localOnly],
                },
              },
            };
          });
        } catch (error) {
          console.error("Có lỗi khi làm mới cuộc trò chuyện", error);
        }
      },

      addMessage: async (message) => {
        try {
          const { user } = useAuthStore.getState();
          const { fetchMessages } = get();
          message.isOwn = message.sender.id === user?.id;
          const convoId = message.conversationId;

          let prevItems = get().messages[convoId]?.items ?? [];
          if (prevItems.length === 0) {
            await fetchMessages(message.conversationId);
            prevItems = get().messages[convoId]?.items ?? [];
          }

          set((state) => {
            if (prevItems.some((m) => m.id === message.id)) return state;

            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: [...prevItems, message],
                  hasMore: state.messages[convoId].hasMore,
                  nextCursor: state.messages[convoId].nextCursor ?? undefined,
                },
              },
            };
          });
        } catch (error) {
          console.error("Lỗi khi add message", error);
        }
      },

      updateConversation: (conversation) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversation.id ? { ...c, ...conversation } : c,
          ),
        }));
      },
      markAsSeen: async () => {
        try {
          const { user } = useAuthStore.getState();
          const { activeConversationId, conversations } = get();

          if (!activeConversationId || !user) return;

          const convo = conversations.find(
            (c) => c.id === activeConversationId,
          );
          if (!convo) return;
          const participant = convo.participants.find(
            (p) => p.userId === user.id,
          );

          if (!participant) return;

          if (participant.unreadCounts === 0) return;

          await chatService.markAsSeen(activeConversationId);

          // Clear the badge here rather than waiting for the read-message echo.
          // The server is the source of truth, and its event will overwrite this
          // with the same value -- but if the socket is down the badge would
          // otherwise stay lit on a conversation the user is looking at.
          set((state) => ({
            conversations: state.conversations.map((c) =>
              c.id === activeConversationId
                ? {
                    ...c,
                    participants: c.participants.map((p) =>
                      p.userId === user.id ? { ...p, unreadCounts: 0 } : p,
                    ),
                  }
                : c,
            ),
          }));
        } catch (error) {
          console.error("Lỗi khi mark as seen", error);
        }
      },

      addConvo: (convo) => {
        const user = useAuthStore.getState().user;
        set((state) => {
          const exists = state.conversations.some((c) => c.id === convo.id);

          if (exists) get().fetchMessages(convo.id);
          return {
            conversations: exists
              ? state.conversations
              : [convo, ...state.conversations],
            activeConversationId:
              convo.groupInfo?.creatorId === user?.id || convo.type === "DIRECT"
                ? convo.id
                : state.activeConversationId,
          };
        });
      },
      createConversation: async (type, name, memberIds) => {
        try {
          set({ loading: true });
          const conversation = await chatService.createConversation(
            type,
            name,
            memberIds,
          );
          get().addConvo(conversation);
          useSocketStore
            .getState()
            .socket?.emit("join-conversation", conversation.id);
        } catch (error) {
          console.error("Lỗi xảy ra khi gọi createConversation trong store", error);
          toast.error("Không tạo được cuộc trò chuyện.");
        } finally {
          set({ loading: false });
        }
      },
    }),
    {
      name: "chat-storage",
      partialize: (state) => ({ conversations: state.conversations }),
    },
  ),
);
