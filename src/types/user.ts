export interface User {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
  phoneVerified: boolean;
  showOnlineStatus: boolean;
  birthday?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface Friend {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface FriendRequest {
  id: number;
  to?: User;
  from?: User;
  message: string;
  createdAt: string;
  updatedAt: string;
}
