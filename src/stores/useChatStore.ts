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

// Placeholder ids for messages that exist only on this client. Negative so they
// can never collide with a server id, which is what makes "replace the
// optimistic row with the stored one" a plain filter by id.
let optimisticIdSeed = 0;
const nextOptimisticId = () => --optimisticIdSeed;

// Conversations with a page request already in flight.
//
// Module-level rather than store state on purpose: it is never rendered, and a
// flag in the store would be written by `set` during a request that may never
// return -- a failed fetch would then leave that conversation permanently
// unloadable. Two concurrent calls for one conversation both read the same
// nextCursor and both prepended the same page, which is how the same messages
// appeared twice after a fast scroll to the top.
const pageRequestsInFlight = new Set<number>();

/**
 * Newest conversation first, which is the order the API already returns and
 * the order the sidebar never had.
 *
 * Nothing on the render path sorted, so a conversation that received a message
 * updated its preview line and its badge and then stayed exactly where it was,
 * jumping to the top only on the next full load. lastMessageAt was in the
 * socket payload the whole time and simply unused.
 *
 * A conversation with no message yet has no lastMessageAt; id descending puts
 * the most recently created of those first, which is the only sensible guess.
 */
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
            // By id, because a message can arrive twice: the socket delivers
            // one that this page then also returns, and a keyset page can
            // repeat a row across a boundary.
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
          const saved = await chatService.sendDirectMessage(
            {
              clientMessageId: clientMessageId,
              recipientId: recipientId,
              type: type,
              media: media,
              content: content,
            },
            // recipientId,
            // conversationId || undefined,
            // media,
            // content,
          );
          get().settleOptimisticMessage(conversationId, optimistic, saved);
        } catch (error) {
          console.error("lỗi xảy ra khi gửi direct message", error);
          get().failOptimisticMessage(conversationId, optimistic);
        }
      },

      sendGroupMessage: async ({
        clientMessageId,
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
          // get().failOptimisticMessage(conversationId, optimistic);
        }
      },

      // The message appears immediately instead of only when its own socket
      // echo arrives. Before this, a sender saw nothing until the round trip
      // completed -- and nothing at all if the socket had dropped while the
      // POST still succeeded.
      addOptimisticMessage: ({
        clientMessageId,
        type,
        content,
        media,
        conversationId,
        recipientId,
      }: AddOptimisticMessageParams) => {
        const { user } = useAuthStore.getState();
        // No conversation yet (the very first message to a friend), so there is
        // no thread to show it in. The POST still goes through.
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
                : // No bucket means this thread has never been opened.
                  // Returning state unchanged meant the bubble never appeared
                  // at all, and settle and fail then had nothing to update
                  // either -- so a message that sent perfectly well looked
                  // lost.
                  { items: [optimistic], hasMore: true, nextCursor: undefined },
            },
          };
        });

        return id;
      },

      settleOptimisticMessage: (conversationId, optimisticId, saved) => {
        if (!conversationId) return;

        set((state) => {
          const bucket = state.messages[conversationId];

          // Filtering the real id too, because the socket echo can land before
          // this response does -- in which case the row is already here.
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
            {
              clientMessageId: failed.clientId,
              type: failed.type,
              content: failed.content,
              conversationId: failed.conversationId,
              recipientId: failed.retryRecipientId,
              media: failed.media,
            },
            // failed.clientId,
            // failed.retryRecipientId,
            // failed.content ?? "",
            // failed.media ?? undefined,
          );
        } else {
          await get().sendGroupMessage(
            {
              clientMessageId: failed.clientId,
              type: failed.type,
              content: failed.content,
              conversationId: failed.conversationId,
              media: failed.media,
            },
            // failed.clientId,
            // conversationId,
            // failed.content ?? "",
            // failed.media ?? undefined,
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

            // A gap: this page overlaps nothing already loaded, so more
            // messages arrived while the socket was down than one page holds
            // and the ones in between are missing. Merging would splice the
            // newest page onto the old history with a hole in the middle and no
            // cursor that could ever fill it, so the bucket goes instead and
            // the next open loads the thread from the top.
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

            // A pending or failed send has no server row yet, so it would be
            // dropped by a merge keyed on stored ids.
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

          // Pull the first page for a thread nobody has opened, so the new
          // message does not sit alone above an empty history.
          if ((get().messages[convoId]?.items.length ?? 0) === 0)
            await get().fetchMessages(convoId);

          set((state) => {
            // Read inside set(), not before the await above: the fetch lands in
            // between, and the stale copy then overwrote the page it had just
            // loaded with a single message.
            const bucket = state.messages[convoId];
            const items = bucket?.items ?? [];
            if (items.some((m) => m.id === message.id)) return state;

            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: [...items, message],
                  // Both guarded: the fetch above can fail, and reading
                  // .hasMore off a bucket that was never created threw a
                  // TypeError inside set() -- which loses the message and the
                  // update together.
                  hasMore: bucket?.hasMore ?? true,
                  // `null` means the history is exhausted, `undefined` that it
                  // was never loaded; they are not interchangeable. `??
                  // undefined` turned the first into the second, so the next
                  // fetch asked for page one again and prepended a second copy
                  // of every message in the thread.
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

          // Inserted when absent, not only merged. The first message to a new
          // friend arrives carrying a conversation the sidebar has never seen,
          // and map() over a list that does not contain it is a no-op -- so
          // that message, the one that creates the thread, appeared nowhere at
          // all until a full reload.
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

          // Opened only for whoever created it. `type === "DIRECT"` meant the
          // recipient was yanked out of whatever thread they were reading the
          // moment somebody started a new one with them -- and now that DIRECT
          // conversations are announced too, that would happen for real.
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
