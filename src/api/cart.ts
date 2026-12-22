import { fetchWithSessionAuth } from "./client";
import type { CartMergeRequest, CartMergeResponse, CartMutationResponse, CartResponse } from "../types/Cart";

export const fetchUserCart = () =>
  fetchWithSessionAuth<CartResponse>("/api/user/getCart");

export const mergeUserCart = (request: CartMergeRequest) =>
  fetchWithSessionAuth<CartMergeResponse>("/api/user/mergeCart", { method: "POST" }, request);

export const addUserCartItem = (id: string, quantity: number) =>
  fetchWithSessionAuth<CartMutationResponse>("/api/user/addCart", { method: "POST" }, { id, quantity });

export const removeUserCartItems = (ids: string[]) =>
  fetchWithSessionAuth<CartMutationResponse>("/api/user/removeCart", { method: "DELETE" }, { ids });
