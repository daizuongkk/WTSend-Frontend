export interface Message {
  id: number;
  clientId?: string;
  type: MessageType;
  conversationId: number;
  sender: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
  content?: string | null;
  updatedAt?: string | null;
  media?: Media;
  createdAt: string;
  isOwn?: boolean;
  isLastSeen?: boolean;

  // Client-only, set on an optimistic message and never sent to the API. A
  // pending message carries a negative placeholder id; the stored row replaces
  // it once the POST returns.
  pending?: boolean;
  failed?: boolean;
  // Kept on the message so a failed send can be retried without the component
  // having to re-derive who it was addressed to.
  retryRecipientId?: string | null;
}
export interface Media {
  id: string;
  messageId: number;
  thumbnailUrl: string;
}
export interface LastMessage {
  id: number;
  content: string;
  createdAt: string;
  sender: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
}

export interface SendDirectMessageParams {
  clientMessageId?: string;
  type: MessageType;
  recipientId: string;
  conversationId?: number | null;
  media?: Media;
  content?: string | null;
}

export interface SendGroupMessageParams {
  clientMessageId?: string;
  type: MessageType;
  conversationId: number | null;
  media?: Media;
  content?: string | null;
}

export interface AddOptimisticMessageParams {
  clientMessageId?: string;
  type: MessageType;
  content?: string | null;
  media?: Media;
  conversationId?: number | null;
  recipientId?: string | null;
}

export const MessageType = {
  TEXT: "TEXT",
  IMAGE: "IMAGE",
} as const;

export type MessageType = (typeof MessageType)[keyof typeof MessageType];
