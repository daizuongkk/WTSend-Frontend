export interface Participant {
  id: number;
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
  lastReadAt?: string | null;
  lastSeenMessageId: number | null;
  unreadCounts: number;
  joinedAt: string;
}

export interface SeenUser {
  id: string;
  displayName?: string;
  avatarUrl?: string | null;
}

export interface GroupInfo {
  name: string;
  createdBy: string;
  creatorId: string;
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

export interface Conversation {
  id: number;
  type: "DIRECT" | "GROUP";
  groupInfo: GroupInfo;
  participants: Participant[];
  lastMessageAt: string;
  // seenBy: SeenUser[];
  lastMessage?: LastMessage | null;
  // unreadCounts?: Record<string, number>; // key = userId, value = unread count
  createdAt: string;
  updatedAt: string;
}

export interface ConversationResponse {
  conversations: Conversation[];
}

export interface Message {
  id: number;
  conversationId: number;
  sender: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
  content: string | null;
  updatedAt?: string | null;
  media?: Media | null;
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
}
