import type { AdminEntityFieldValue } from "../../types/Index";

export const getImageListValue = (
  value: AdminEntityFieldValue | undefined
): string[] => (Array.isArray(value) ? value : [""]);

export const updateImageListItem = (
  value: AdminEntityFieldValue | undefined,
  index: number,
  nextValue: string
): string[] => {
  const nextImages = [...getImageListValue(value)];
  nextImages[index] = nextValue;
  return nextImages;
};

export const addImageListItem = (
  value: AdminEntityFieldValue | undefined
): string[] => [...getImageListValue(value), ""];

export const removeImageListItem = (
  value: AdminEntityFieldValue | undefined,
  index: number
): string[] => {
  const nextImages = getImageListValue(value).filter(
    (_, imageIndex) => imageIndex !== index
  );

  return nextImages.length > 0 ? nextImages : [""];
};

export const normalizeImageListValue = (
  value: AdminEntityFieldValue
): string[] =>
  Array.isArray(value) ? value.map((image) => image.trim()).filter(Boolean) : [];
