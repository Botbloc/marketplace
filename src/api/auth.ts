import { fetchWithSessionAuth, fetchWithTokenAuth } from "./client";
import type { NewUserResponse, SessionResponse, SessionUser } from "../types/Auth";

export const fetchSession = () =>
  fetchWithSessionAuth<SessionResponse>("/api/auth/me");

export const createUserProfile = (username: string) =>
  fetchWithTokenAuth<NewUserResponse>("/api/auth/newUser", { method: "POST" }, { username });

export const loginSession = (idToken: string) =>
  fetchWithSessionAuth<SessionUser>("/api/auth/sessionLogin", { method: "POST" }, { idToken });

export const logoutSession = () =>
  fetchWithSessionAuth<void>("/api/auth/sessionLogout", { method: "POST" });

export const verifyUserEmail = () =>
  fetchWithTokenAuth<void>("/api/auth/verification", { method: "PATCH" });
