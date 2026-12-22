export type ApiRequestBody = Record<string, unknown> | unknown[] | null;

export type ApiErrorResponse = {
  error?: string;
  message?: string;
};

export type AdminWriteMethod = "POST" | "PATCH";

export type AdminWriteResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
  [key: string]: unknown;
};

export type AdminListResponse<T> = T[] | {
  data?: T[];
  items?: T[];
  users?: T[];
};
