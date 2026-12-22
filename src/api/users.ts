import { fetchWithTokenAuth } from "./client";
import type { User_type } from "../types/User";

export const createNewUser = async (newUser: User_type) => {
  try {
    await fetchWithTokenAuth("/api/users", {
      method: "POST",
    }, newUser);
  } catch (err) {
    console.error(err);
  }
};

export const fetchUsers = async (): Promise<User_type[]> => {
  return fetchWithTokenAuth<User_type[]>("/api/users");
};
