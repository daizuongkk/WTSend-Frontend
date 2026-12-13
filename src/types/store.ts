import { type Socket } from "socket.io-client";
import type { Conversation } from "./chat";
import type { Friend, FriendRequest, User, UserSummary } from "./user";
import type {
  AddOptimisticMessageParams,
  Media,
  Message,
  SendDirectMessageParams,
} from "./message.types";
export interface AuthState {
  accessToken: string | null;
  user: User | null;
  loading: boolean;
  authInitialized: boolean;
  isLogingout: boolean;
  clearState: () => void;
  register: (email: string, password: string) => Promise<void>;
  sendVerifyEmail: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  facebookLogin: (accessToken: string) => Promise<void>;
  handleLoginSuccess: (accessToken: string) => Promise<void>;
  logout: () => Promise<void>;

  fetchMe: () => Promise<void>;

  refresh: () => Promise<void>;
  /** Clears the cached conversation list. For leaving an account, not for losing a session. */
  forgetConversations: () => void;

  initAuth: () => Promise<void>;

  verifyEmail: (token: string) => Promise<void>;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
}

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeState {
  mode: ThemeMode;
  // Suy ra từ mode (và hệ thống khi mode = "system"), không lưu.
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
}

export interface ChatState {
  conversations: Conversation[];
  messages: Record<
    string,
    {
      items: Message[];
      hasMore: boolean;
      nextCursor?: string | null;
    }
  >;
  activeConversationId: number | null;
  convoLoading: boolean;
  initialLoading: boolean;
  messageLoading: boolean;
  loading: boolean;
  reset: () => void;
  setActiveConversation: (id: number | null) => void;
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId?: number) => Promise<void>;
  sendDirectMessage: (request: SendDirectMessageParams) => Promise<void>;

  sendGroupMessage: (
    // clientMessageId: string,
    conversationId: number,
    content: string,
    media?: Media,
  ) => Promise<void>;

  addMessage: (message: Message) => Promise<void>;

  // Optimistic send. addOptimisticMessage returns the placeholder id, or null
  // when there is no conversation to show it in yet.
  addOptimisticMessage: (params: AddOptimisticMessageParams) => number | null;
  settleOptimisticMessage: (
    conversationId: number | null,
    optimisticId: number | null,
    saved: Message,
  ) => void;
  failOptimisticMessage: (
    conversationId: number | null,
    optimisticId: number | null,
  ) => void;
  retryMessage: (conversationId: number, messageId: number) => Promise<void>;

  // Re-reads the newest page and merges by id. Recovery path for a realtime
  // frame missed while the socket was down -- fetchMessages cannot do this,
  // since it only ever pages backwards.
  refreshActiveConversation: () => Promise<void>;

  updateConversation: (conversation: Conversation) => void;
  markAsSeen: () => Promise<void>;
  addConvo: (convo: Conversation) => void;
  createConversation: (
    type: "GROUP" | "DIRECT",
    name: string,
    memberIds: string[],
  ) => Promise<void>;
}

export interface SocketState {
  socket: Socket | null;
  connectSocket: () => void;
  onlineUsers: string[];
  disconnectSocket: () => void;
}

export interface FriendState {
  friends: Friend[];

  loading: boolean;
  receivedList: FriendRequest[];
  sentList: FriendRequest[];
  searchByUsername: (username: string) => Promise<UserSummary | null>;
  addFriend: (to: string, message?: string) => Promise<string>;
  getAllFriendRequests: () => Promise<void>;
  acceptRequest: (requestId: number) => Promise<void>;
  declineRequest: (requestId: number) => Promise<void>;
  getFriends: () => Promise<void>;
}

export interface UpdateUserParams {
  username: string;
  displayName: string;
  avatar: File | null;
  email: string;
  phone: string | null;
  birthday: string | null;
  bio: string | null;
}
export interface UserState {
  isSaving: boolean;
  updateProfile: (formData: FormData) => Promise<void>;
  /** Resolves to the value that is actually stored, so a failed call can revert the switch. */
  setOnlineVisibility: (visible: boolean) => Promise<boolean>;
}

export interface AvatarState {
  previewUrl: string | null;
  avatarFile: File | null;
  setPreviewUrl: (url: string | null) => void;
  setAvatarFile: (avt: File | null) => void;
}
