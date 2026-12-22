import type { User } from "firebase/auth";
import type { Dispatch, SetStateAction } from "react";

export type NewUserResponse = {
  accountType?: string;
  message?: string;
};

export type AuthState = {
  isLoggedIn: boolean;
  sessionLoading: boolean;
  account_type: string;
};

export type UserData = {
  id: string;
  username?: string;
  name: string;
  profile_picture: string;
  email: string;
};

export type SessionUser = UserData & { accountType?: string };

export type SessionResponse = {
  user: SessionUser;
  error?: string;
};

export type AuthContextType = {
  auth_in_context: AuthState;
  userData: UserData | null;
  firebaseLoading: boolean;
  signup: (email: string, password: string, username: string) => Promise<NewUserResponse>;
  login_auth: (firebaseIdToken: string) => Promise<AuthState | undefined>;
  logout_auth: () => Promise<void>;
  set_user_detail: (userId: string, data: Omit<UserData, "id">, type: "user" | "admin") => void;
  refresh_auth: () => Promise<void>;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  refreshUser: () => Promise<boolean>;
  resendVerification: () => Promise<void>;
  firebaseUser: User | null;
  verificationWithCreatedUser: (user: User) => Promise<void>;
  appReady: boolean;
};
