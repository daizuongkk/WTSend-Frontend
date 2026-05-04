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
  imgUrl?: string | null;
  updatedAt?: string | null;
  createdAt: string;
  isOwn?: boolean;
  isLastSeen?: boolean;
}
