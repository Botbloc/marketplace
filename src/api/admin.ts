import { fetchWithSessionAuth } from "./client";
import type { AdminEntityCreatorPayload } from "../types/AdminEntityCreator";
import type { AdminListResponse, AdminWriteMethod, AdminWriteResponse } from "../types/Api";

/** Normalise supported list envelopes before data reaches table components. */
export const fetchAdminEntities = async <T>(endpoint: string, signal?: AbortSignal): Promise<T[]> => {
  const result = await fetchWithSessionAuth<AdminListResponse<T>>(endpoint, { signal });
  const rows = Array.isArray(result)
    ? result
    : result?.data || result?.items || result?.users || [];
  return Array.isArray(rows) ? rows : [];
};

const buildAdminRequestBody = (
  payload: AdminEntityCreatorPayload,
  mode: "create" | "update"
) => ({
  id: payload.id,
  originalDocumentId:
    mode === "update" ? payload.originalDocumentId : undefined,
  ...payload.values,
});

const writeAdminEntity = async (
  endpoint: string,
  method: AdminWriteMethod,
  payload: AdminEntityCreatorPayload,
  mode: "create" | "update"
) => {
  return fetchWithSessionAuth<AdminWriteResponse>(
    endpoint,
    { method },
    buildAdminRequestBody(payload, mode)
  );
};

export const createAdminEntity = async (
  endpoint: string,
  payload: AdminEntityCreatorPayload
) => writeAdminEntity(endpoint, "POST", payload, "create");

export const updateAdminEntity = async (
  endpoint: string,
  payload: AdminEntityCreatorPayload
) => writeAdminEntity(endpoint, "PATCH", payload, "update");

export const deleteAdminEntity = async (endpoint: string) => {
  return fetchWithSessionAuth<AdminWriteResponse>(endpoint, {
    method: "DELETE",
  });
};
