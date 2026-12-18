import api from "@/lib/axios";
import type { Conversation, ConversationType } from "@/types/chat";
import type { Message, SendDirectMessageParams } from "@/types/message.types";
import type { SendGroupMessageParams } from "../types/message.types";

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
    const params = new URLSearchParams({ limit: String(pageLimit) });
    if (cursor) params.set("cursor", cursor);

    const res = await api.get(`/messages/${id}?${params.toString()}`);
    return {
      messages: res.data.messages,
      cursor: res.data.nextCursor,
    };
  },

  async sendDirectMessage({
    clientMessageId,
    type,
    recipientId,
    conversationId,
    media,
    content,
  }: SendDirectMessageParams) {
    const res = await api.post<Message>("/messages/direct", {
      clientMessageId: clientMessageId,
      type: type,
      recipientId: recipientId,
      content: content,
      media: media,
      conversationId: conversationId,
    });

    return res.data;
  },

  async sendGroupMessage({
    clientMessageId,
    type,
    conversationId,
    content,
    media,
  }: SendGroupMessageParams) {
    const res = await api.post<Message>("/messages/group", {
      clientMessageId,
      type,
      content,
      media,
      conversationId,
    });
    return res.data;
  },

  async markAsSeen(conversationId: number) {
    const res = await api.patch(`/conversations/${conversationId}`);
    return res.data;
  },

  async createConversation(
    type: ConversationType,
    name: string,
    memberIds: string[],
  ) {
    const res = await api.post("/conversations", { type, name, memberIds });
    return res.data;
  },
};
