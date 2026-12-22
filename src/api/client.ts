import { getAuth } from "firebase/auth";
import type { ApiErrorResponse, ApiRequestBody } from "../types/Api";

/** Resolve backend paths in one place; absolute URLs remain usable. */
const apiUrl = (path: string) => {
  if (/^https?:\/\//i.test(path)) return path;
  const baseUrl = (process.env.NEXT_PUBLIC_URL ?? "").replace(/\/+$/, "");
  return `${baseUrl}/${path.replace(/^\/+/, "")}`;
};

const parseApiResponse = async <T>(response: Response): Promise<T> => {
  if (response.status === 204 || response.status === 205) return undefined as T;

  const text = await response.text();
  if (!text) return undefined as T;

  return response.headers.get("content-type")?.includes("json")
    ? JSON.parse(text) as T
    : text as T;
};

/** Shared JSON encoding, response parsing, and backend error handling. */
export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {},
  body?: ApiRequestBody
): Promise<T> => {
  const headers = new Headers(options.headers);
  const hasJsonBody = body !== undefined && body !== null;
  if (hasJsonBody) headers.set("Content-Type", "application/json");

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
    body: hasJsonBody ? JSON.stringify(body) : options.body,
  });

  if (!response.ok) {
    const error: ApiErrorResponse = await response.json().catch(() => ({}));
    throw new Error(error?.error || error?.message || "Request failed");
  }

  return parseApiResponse<T>(response);
};

/** Cookie sessions are used by the storefront and admin endpoints. */
export const fetchWithSessionAuth = <T>(
  path: string,
  options: RequestInit = {},
  body?: ApiRequestBody
): Promise<T> => apiRequest<T>(path, { ...options, credentials: "include" }, body);

/** Firebase tokens are used for account creation and verification. */
export const fetchWithTokenAuth = async <T>(
  path: string,
  options: RequestInit = {},
  body?: ApiRequestBody
): Promise<T> => {
  const user = getAuth().currentUser;
  if (!user) throw new Error("User not authenticated");

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  return apiRequest<T>(path, { ...options, headers }, body);
};
