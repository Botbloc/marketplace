import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../lib/firebase";
import type { ImageUploadRequest } from "../types/Storage";

export const sanitizeStorageSegment = (value: string) =>
  value.trim().replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9/_-]/g, "-").replace(/-+/g, "-");

export const buildImageStoragePath = (
  parentPath: string,
  entityId: string,
  fieldName: string,
  fileName: string
) => [
  "admin",
  sanitizeStorageSegment(parentPath) || "uploads",
  sanitizeStorageSegment(entityId) || "draft",
  sanitizeStorageSegment(fieldName) || "images",
  `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "-")}`,
].join("/");

/** Upload an admin image and return the URL stored in the entity form. */
export const uploadImageAndGetUrl = async ({
  parentPath, entityId, fieldName, file,
}: ImageUploadRequest): Promise<string> => {
  const storageReference = ref(storage, buildImageStoragePath(parentPath, entityId, fieldName, file.name));
  await uploadBytes(storageReference, file, {
    contentType: file.type || "application/octet-stream",
  });
  return getDownloadURL(storageReference);
};
