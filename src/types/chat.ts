import type { LastMessage } from "./message.types";

export const ConversationType = {
  DIRECT: "DIRECT",
  GROUP: "GROUP",
} as const;
export type ConversationType =
  (typeof ConversationType)[keyof typeof ConversationType];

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
  avatarUrl: string;
  createdBy: string;
  creatorId: string;
}

export interface Conversation {
  id: number;
  type: ConversationType;
  groupInfo: GroupInfo;
  participants: Participant[];
  lastMessageAt: string;
  lastMessage?: LastMessage | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationResponse {
  conversations: Conversation[];
}
