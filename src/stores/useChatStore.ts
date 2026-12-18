import { chatService } from "@/services/chatService";
import type { Conversation } from "@/types/chat";
import type { ChatState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./useAuthStore";
import { useSocketStore } from "./useSocketStore";
import type {
  AddOptimisticMessageParams,
  Message,
  SendGroupMessageParams,
} from "@/types/message.types";
import type { SendDirectMessageParams } from "../types/message.types";

let optimisticIdSeed = 0;
const nextOptimisticId = () => --optimisticIdSeed;

const pageRequestsInFlight = new Set<number>();

const byRecency = (a: Conversation, b: Conversation) => {
  const left = a.lastMessageAt ? Date.parse(a.lastMessageAt) : 0;
  const right = b.lastMessageAt ? Date.parse(b.lastMessageAt) : 0;
  return right - left || b.id - a.id;
};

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
          set({
            conversations: [...conversations].sort(byRecency),
            convoLoading: false,
          });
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
        if (pageRequestsInFlight.has(convoId)) return;

        const isFirstLoad = !current || current.items.length === 0;

        if (isFirstLoad) {
          set({ initialLoading: true });
        } else {
          set({ messageLoading: true });
        }
        pageRequestsInFlight.add(convoId);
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

            const known = new Set(prev.map((m) => m.id));
            const merged = [
              ...processed.filter((m) => !known.has(m.id)),
              ...prev,
            ];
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
          pageRequestsInFlight.delete(convoId);
          set({ messageLoading: false, initialLoading: false });
        }
      },

      sendDirectMessage: async ({
        clientMessageId = crypto.randomUUID().toString(),
        type,
        recipientId,
        media,
        content,
      }: SendDirectMessageParams) => {
        const conversationId = get().activeConversationId;
        const optimistic = get().addOptimisticMessage({
          clientMessageId: clientMessageId,
          conversationId: conversationId,
          type: type,
          content: content,
          media: media,
          recipientId: recipientId,
        });

        try {
          const saved = await chatService.sendDirectMessage({
            clientMessageId: clientMessageId,
            recipientId: recipientId,
            type: type,
            media: media,
            content: content,
          });
          get().settleOptimisticMessage(conversationId, optimistic, saved);
        } catch (error) {
          console.error("lỗi xảy ra khi gửi direct message", error);
          get().failOptimisticMessage(conversationId, optimistic);
        }
      },

      sendGroupMessage: async ({
        clientMessageId = crypto.randomUUID().toString(),
        type,
        conversationId,
        content,
        media,
      }: SendGroupMessageParams) => {
        const optimistic = get().addOptimisticMessage({
          clientMessageId: clientMessageId,
          type: type,
          conversationId: conversationId,
          content: content,
          media: media,
        });

        try {
          const saved = await chatService.sendGroupMessage({
            clientMessageId: clientMessageId,
            type: type,
            conversationId: conversationId,
            content: content,
            media: media,
          });
          get().settleOptimisticMessage(conversationId, optimistic, saved);
        } catch (error) {
          console.error("Lỗi xảy ra khi gửi group message", error);
          get().failOptimisticMessage(conversationId, optimistic);
        }
      },

      addOptimisticMessage: ({
        clientMessageId,
        type,
        content,
        media,
        conversationId,
        recipientId,
      }: AddOptimisticMessageParams) => {
        const { user } = useAuthStore.getState();

        if (!conversationId || !user) return null;

        const id = nextOptimisticId();

        const optimistic: Message = {
          id: id,
          clientId: clientMessageId,
          type: type,
          conversationId: conversationId,
          sender: {
            id: user.id,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
          },
          content: content ?? null,
          media: media,
          createdAt: new Date().toISOString(),
          isOwn: true,
          pending: true,
          retryRecipientId: recipientId,
        };

        set((state) => {
          const bucket = state.messages[conversationId];
          return {
            messages: {
              ...state.messages,
              [conversationId]: bucket
                ? { ...bucket, items: [...bucket.items, optimistic] }
                : { items: [optimistic], hasMore: true, nextCursor: undefined },
            },
          };
        });

        return id;
      },

      settleOptimisticMessage: (conversationId, optimisticId, saved) => {
        if (!conversationId) return;

        set((state) => {
          const bucket = state.messages[conversationId];

          const withoutEither = (bucket?.items ?? []).filter(
            (m) => m.id !== optimisticId && m.id !== saved.id,
          );

          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                hasMore: bucket?.hasMore ?? true,
                nextCursor: bucket ? bucket.nextCursor : undefined,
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
          await get().sendDirectMessage({
            clientMessageId: failed.clientId,
            type: failed.type,
            content: failed.content,
            conversationId: failed.conversationId,
            recipientId: failed.retryRecipientId,
            media: failed.media,
          });
        } else {
          await get().sendGroupMessage({
            clientMessageId: failed.clientId,
            type: failed.type,
            content: failed.content,
            conversationId: failed.conversationId,
            media: failed.media,
          });
        }
      },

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

            const nothingInCommon =
              bucket.items.length > 0 &&
              fetched.length > 0 &&
              !fetched.some((m) => bucket.items.some((b) => b.id === m.id));

            if (nothingInCommon) {
              const withoutThisThread = { ...state.messages };
              delete withoutThisThread[activeConversationId];
              return { messages: withoutThisThread };
            }

            const byId = new Map(bucket.items.map((m) => [m.id, m]));
            for (const m of fetched) {
              byId.set(m.id, { ...m, isOwn: m.sender.id === user.id });
            }

            const localOnly = bucket.items.filter((m) => m.pending || m.failed);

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
          message.isOwn = message.sender.id === user?.id;
          const convoId = message.conversationId;

          if ((get().messages[convoId]?.items.length ?? 0) === 0)
            await get().fetchMessages(convoId);

          set((state) => {
            const bucket = state.messages[convoId];
            const items = bucket?.items ?? [];
            if (items.some((m) => m.id === message.id)) return state;

            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: [...items, message],

                  hasMore: bucket?.hasMore ?? true,

                  nextCursor: bucket ? bucket.nextCursor : undefined,
                },
              },
            };
          });
        } catch (error) {
          console.error("Lỗi khi add message", error);
        }
      },

      updateConversation: (conversation) => {
        set((state) => {
          const exists = state.conversations.some(
            (c) => c.id === conversation.id,
          );

          const next = exists
            ? state.conversations.map((c) =>
                c.id === conversation.id ? { ...c, ...conversation } : c,
              )
            : [conversation, ...state.conversations];

          return { conversations: next.sort(byRecency) };
        });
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

          const createdByMe = convo.groupInfo?.creatorId === user?.id;

          return {
            conversations: exists
              ? state.conversations
              : [convo, ...state.conversations].sort(byRecency),
            activeConversationId: createdByMe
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
          console.error(
            "Lỗi xảy ra khi gọi createConversation trong store",
            error,
          );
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
