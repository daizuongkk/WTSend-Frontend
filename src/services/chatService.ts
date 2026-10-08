import api from "@/lib/axios";
import type { Conversation, Message } from "@/types/chat";

interface FetchMessageProps {
  messages: Message[];
  cursor?: string;
}

const pageLimit = 50;

export const chatService = {
  async fetchConversations(): Promise<Conversation[]> {
    const res = await api.get("/conversations");
    return res.data;
  },

  async fetchMessages(id: number, cursor: string): Promise<FetchMessageProps> {
    // The cursor is opaque -- echo it back untouched, never parse it. Left out
    // entirely when empty: a bare cursor= used to fail server-side binding.
    const params = new URLSearchParams({ limit: String(pageLimit) });
    if (cursor) params.set("cursor", cursor);

    const res = await api.get(`/messages/${id}?${params.toString()}`);
    return {
      messages: res.data.messages,
      cursor: res.data.nextCursor,
    };
  },

  async sendDirectMessage(
    recipientId: string,
    conversationId?: number,
    imgUrl?: string,
    content: string = "",
  ) {
    const res = await api.post("/messages/direct", {
      recipientId,
      content,
      imgUrl,
      conversationId,
    });
    return res.data.message;
  },
  // Parameter order matches ChatState.sendGroupMessage. It used to be
  // (conversationId, imgUrl, content), and the store passed content first --
  // the two swaps cancelled out only because MessageInput pre-swapped as well.
  async sendGroupMessage(
    conversationId: number,
    content: string,
    imgUrl?: string,
  ) {
    const res = await api.post("/messages/group", {
      content,
      imgUrl,
      conversationId,
    });
    return res.data.message;
  },

  async markAsSeen(conversationId: number) {
    const res = await api.patch(`/conversations/${conversationId}`);
    return res.data;
  },

  async createConversation(
    type: "DIRECT" | "GROUP",
    name: string,
    memberIds: string[],
  ) {
    const res = await api.post("/conversations", { type, name, memberIds });
    return res.data;
  },
};
