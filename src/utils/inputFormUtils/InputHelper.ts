import {
  AdminEntityFieldConfig,
  AdminEntityFieldValue,
} from "../../types/Index";
import { normalizeImageListValue } from "./ImageHelper";

export const generateDocumentId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  }

  return Math.random().toString(36).slice(2, 22);
};

export const initiateFormValues = (
  fields: AdminEntityFieldConfig[],
  initialValues?: Record<string, AdminEntityFieldValue>
) =>
  fields.reduce<Record<string, AdminEntityFieldValue>>((accumulator, field) => {
    if (initialValues && initialValues[field.name] !== undefined) {
      accumulator[field.name] = initialValues[field.name];
      return accumulator;
    }

    if (field.defaultValue !== undefined) {
      accumulator[field.name] = field.defaultValue;
      return accumulator;
    }

    if (field.type === "image-list") {
      accumulator[field.name] = [""];
      return accumulator;
    }

    accumulator[field.name] = field.type === "checkbox" ? false : "";
    return accumulator;
  }, {});

export const normalizeValue = (
    field: AdminEntityFieldConfig,
    value: AdminEntityFieldValue
  ): AdminEntityFieldValue => {
    if (field.type === "number") {
      if (typeof value === "number") {
        return value;
      }

      const nextValue = Number(String(value).trim());
      return Number.isNaN(nextValue) ? 0 : nextValue;
    }

    if (field.type === "image-list") {
      return normalizeImageListValue(value);
    }

    return value;
  };