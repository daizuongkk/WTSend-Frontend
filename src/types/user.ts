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
  /** Whether other people may see this user as online. */
  showOnlineStatus: boolean;
  birthday?: string;
  createdAt?: string;
  updatedAt?: string;
}

// What the API exposes about a user you have no relationship with --
// /users/search returns this, not the full User. Mirrors the backend's
// UserSummaryResponse; a search hit is by definition not a friend yet, so it
// deliberately is not typed as Friend despite the identical shape.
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
