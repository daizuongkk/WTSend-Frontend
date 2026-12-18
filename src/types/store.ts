import { type Socket } from "socket.io-client";
import type { Conversation, ConversationType } from "./chat";
import type {
  AddOptimisticMessageParams,
  Message,
  SendDirectMessageParams,
  SendGroupMessageParams,
} from "./message.types";
import type { Friend, FriendRequest, User, UserSummary } from "./user";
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
  forgetConversations: () => void;

  initAuth: () => Promise<void>;

  verifyEmail: (token: string) => Promise<void>;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
}

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeState {
  mode: ThemeMode;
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
  sendDirectMessage: (params: SendDirectMessageParams) => Promise<void>;

  sendGroupMessage: (params: SendGroupMessageParams) => Promise<void>;

  addMessage: (message: Message) => Promise<void>;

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
  refreshActiveConversation: () => Promise<void>;

  updateConversation: (conversation: Conversation) => void;
  markAsSeen: () => Promise<void>;
  addConvo: (convo: Conversation) => void;
  createConversation: (
    type: ConversationType,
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
  setOnlineVisibility: (visible: boolean) => Promise<boolean>;
}

export interface AvatarState {
  previewUrl: string | null;
  avatarFile: File | null;
  setPreviewUrl: (url: string | null) => void;
  setAvatarFile: (avt: File | null) => void;
}
