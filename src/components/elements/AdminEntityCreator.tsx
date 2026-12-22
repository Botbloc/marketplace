"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import InputField from "./InputField";
import { uploadImageAndGetUrl } from "../../api/storage";

import type {
  AdminEntityCreatorProps,
  AdminEntityFieldConfig,
  AdminEntityFieldValue,
} from "../../types/Index";

import {
  generateDocumentId,
  initiateFormValues,
  normalizeValue,
} from "../../utils/inputFormUtils/InputHelper";
import {
  addImageListItem,
  getImageListValue,
  normalizeImageListValue,
  removeImageListItem,
  updateImageListItem,
} from "../../utils/inputFormUtils/ImageHelper";


/** Edits configured entity fields, uploads images, and delegates saving to its parent. */
export default function AdminEntityCreator({
  buttonLabel,
  title,
  parentPath,
  fields,
  documentIdLabel = "Document ID",
  onSave,
  open,
  onOpenChange,
  showTrigger = true,
  triggerClassName = "admin-add-entity-button",
  showPrefixPlus = true,
  initialDocumentId,
  initialValues,
  showAutoId = true,
  syncFieldWithDocumentId,
}: AdminEntityCreatorProps) {

  const defaultValues = useMemo(
    () => initiateFormValues(fields, initialValues),
    [fields, initialValues]
  );
  const isControlled = open !== undefined;
  const isEditing = Boolean(initialDocumentId);
  const [internalOpen, setInternalOpen] = useState(false);
  const [documentId, setDocumentId] = useState("");
  const [formValues, setFormValues] =
    useState<Record<string, AdminEntityFieldValue>>(defaultValues);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingFields, setUploadingFields] = useState<Record<string, boolean>>(
    {}
  );
  const [submitError, setSubmitError] = useState("");
  const isOpen = isControlled ? open : internalOpen;
  const isUploading = Object.values(uploadingFields).some(Boolean);

  const setOpenState = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  useEffect(() => {
    setFormValues(defaultValues);
    setDocumentId(initialDocumentId ?? "");
    setSubmitError("");
  }, [defaultValues, initialDocumentId]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenState(false);
      }
    };

    document.body.classList.add("admin-overlay-open");
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.classList.remove("admin-overlay-open");
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, setOpenState]);

  const closeOverlay = () => {
    setOpenState(false);
    setDocumentId(initialDocumentId ?? "");
    setFormValues(defaultValues);
    setIsSaving(false);
    setUploadingFields({});
    setSubmitError("");
  };

  const openOverlay = () => {
    setDocumentId(initialDocumentId ?? "");
    setFormValues(defaultValues);
    setUploadingFields({});
    setSubmitError("");
    setOpenState(true);
  };

  const updateDocumentId = (value: string) => {
    setDocumentId(value);

    if (!isEditing && syncFieldWithDocumentId) {
      setFormValues((currentValues) => ({
        ...currentValues,
        [syncFieldWithDocumentId]: value,
      }));
    }
  };

  const updateFieldValue = (name: string, value: AdminEntityFieldValue) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  };

  const updateImageItem = (fieldName: string, index: number, value: string) =>
    updateFieldValue(
      fieldName,
      updateImageListItem(formValues[fieldName], index, value)
    );

  const addImageItem = (fieldName: string) =>
    updateFieldValue(fieldName, addImageListItem(formValues[fieldName]));

  const removeImageItem = (fieldName: string, index: number) =>
    updateFieldValue(
      fieldName,
      removeImageListItem(formValues[fieldName], index)
    );

  const ensureDocumentId = useCallback(() => {
    const trimmedDocumentId = documentId.trim();

    if (trimmedDocumentId) {
      return trimmedDocumentId;
    }

    const generatedDocumentId = generateDocumentId();
    setDocumentId(generatedDocumentId);

    if (!isEditing && syncFieldWithDocumentId) {
      setFormValues((currentValues) => ({
        ...currentValues,
        [syncFieldWithDocumentId]: generatedDocumentId,
      }));
    }

    return generatedDocumentId;
  }, [documentId, isEditing, syncFieldWithDocumentId]);

  const setFieldUploading = (fieldName: string, isFieldUploading: boolean) => {
    setUploadingFields((currentState) => ({
      ...currentState,
      [fieldName]: isFieldUploading,
    }));
  };

  const getFieldId = (fieldName: string) => `field-${fieldName}`;

  const isFieldSyncedToDocumentId = (fieldName: string) =>
    shouldForceDocumentIdSync && syncFieldWithDocumentId === fieldName;

  const renderTextInput = (
    fieldName: string,
    value: string | number,
    options?: {
      id?: string;
      type?: "text" | "email" | "number";
      placeholder?: string;
      required?: boolean;
      disabled?: boolean;
      onChange?: (value: string) => void;
      wrapperClassName?: string;
      className?: string;
    }
  ) => (
    <InputField
      id={options?.id ?? getFieldId(fieldName)}
      name={fieldName}
      type={options?.type ?? "text"}
      value={String(value)}
      onChange={(event) =>
        options?.onChange
          ? options.onChange(event.target.value)
          : updateFieldValue(fieldName, event.target.value)
      }
      placeholder={options?.placeholder}
      required={options?.required}
      disabled={options?.disabled}
      wrapperClassName={options?.wrapperClassName}
      className={options?.className}
    />
  );

  const uploadImageFile = async (
    fieldName: string,
    index: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const entityId = ensureDocumentId();
    try {
      setSubmitError("");
      setFieldUploading(fieldName, true);
      const downloadUrl = await uploadImageAndGetUrl({
        parentPath,
        entityId,
        fieldName,
        file,
      });
      updateImageItem(fieldName, index, downloadUrl);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to upload image"
      );
    } finally {
      setFieldUploading(fieldName, false);
      event.target.value = "";
    }
  };

  const shouldForceDocumentIdSync = !isEditing && Boolean(syncFieldWithDocumentId);

  const renderImageListField = (field: AdminEntityFieldConfig) => {
    const imageValues = getImageListValue(formValues[field.name]);
    const isFieldUploading = Boolean(uploadingFields[field.name]);

    return (
      <div className="admin-entity-image-list">
        {imageValues.map((imageValue, index) => (
          <div
            key={`${field.name}-${index}`}
            className="admin-entity-image-item"
          >
            <div className="admin-entity-image-row">
              {renderTextInput(field.name, imageValue, {
                id: `${getFieldId(field.name)}-${index}`,
                placeholder: field.placeholder,
                required: field.required && index === 0,
                disabled: isSaving || isUploading,
                onChange: (value) => updateImageItem(field.name, index, value),
              })}
              <button
                type="button"
                className="admin-entity-remove-image"
                onClick={() => removeImageItem(field.name, index)}
                disabled={imageValues.length === 1 || isUploading}
              >
                Remove
              </button>
            </div>

            <InputField
              id={`upload-${field.name}-${index}`}
              type="file"
              accept="image/*"
              onChange={(event) => uploadImageFile(field.name, index, event)}
              disabled={isSaving || isUploading}
            />

            {isFieldUploading ? (
              <p className="admin-entity-helper">Uploading image...</p>
            ) : null}

            {imageValue ? (
              <div className="admin-entity-image-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageValue} alt={`Preview ${index + 1}`} />
              </div>
            ) : null}
          </div>
        ))}

        <button
          type="button"
          className="admin-entity-add-image"
          onClick={() => addImageItem(field.name)}
          disabled={isSaving || isUploading}
        >
          + {field.addItemLabel ?? `Add ${field.label}`}
        </button>
      </div>
    );
  };

  const renderFieldControl = (field: AdminEntityFieldConfig) => {
    if (field.type === "textarea") {
      return (
        <textarea
          id={getFieldId(field.name)}
          value={String(formValues[field.name] ?? "")}
          onChange={(event) => updateFieldValue(field.name, event.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          rows={field.rows ?? 4}
          disabled={isFieldSyncedToDocumentId(field.name)}
        />
      );
    }

    if (field.type === "image-list") {
      return renderImageListField(field);
    }

    if (field.type === "select") {
      return (
        <select
          id={getFieldId(field.name)}
          value={String(formValues[field.name] ?? "")}
          onChange={(event) => updateFieldValue(field.name, event.target.value)}
          required={field.required}
          disabled={isFieldSyncedToDocumentId(field.name)}
        >
          <option value="">Select an option</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "checkbox") {
      return (
        <label className="admin-entity-checkbox">
          <input
            id={getFieldId(field.name)}
            type="checkbox"
            checked={Boolean(formValues[field.name])}
            onChange={(event) =>
              updateFieldValue(field.name, event.target.checked)
            }
          />
          <span>{field.placeholder ?? field.label}</span>
        </label>
      );
    }

    return renderTextInput(field.name, String(formValues[field.name] ?? ""), {
      type: field.type,
      placeholder: field.placeholder,
      required: field.required,
      disabled: isFieldSyncedToDocumentId(field.name),
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isUploading) {
      setSubmitError("Please wait for image uploads to finish before saving.");
      return;
    }

    const normalizedValues = fields.reduce<Record<string, AdminEntityFieldValue>>(
      (accumulator, field) => {
        accumulator[field.name] = normalizeValue(field, formValues[field.name]);
        return accumulator;
      },
      {}
    );

    if (shouldForceDocumentIdSync && syncFieldWithDocumentId) {
      normalizedValues[syncFieldWithDocumentId] = documentId.trim();
    }

    if (!onSave) {
      closeOverlay();
      return;
    }

    try {
      setSubmitError("");
      setIsSaving(true);
      await onSave({
        id: documentId.trim() || undefined,
        originalDocumentId: initialDocumentId?.trim() || undefined,
        values: normalizedValues,
      });
      closeOverlay();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to save changes"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {showTrigger ? (
        <button
          type="button"
          className={triggerClassName}
          onClick={openOverlay}
        >
          {showPrefixPlus ? `+ ${buttonLabel}` : buttonLabel}
        </button>
      ) : null}

      {isOpen ? (
        <div className="admin-entity-overlay" onClick={closeOverlay}>
          <div
            className="admin-entity-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-entity-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-entity-header">
              <div>
                <h2 id="admin-entity-title">{title}</h2>
                <p>Parent path</p>
                <strong>{parentPath}</strong>
              </div>
              <button
                type="button"
                className="admin-entity-close"
                onClick={closeOverlay}
                aria-label="Close add entity form"
              >
                x
              </button>
            </div>

            <form className="admin-entity-form" onSubmit={handleSubmit}>
              <div className="admin-entity-document-row">
                <label>
                  <span>{documentIdLabel}</span>
                  {renderTextInput("documentId", documentId, {
                    id: "document-id",
                    onChange: updateDocumentId,
                    placeholder: isEditing
                      ? "Document ID cannot be changed"
                      : "Leave blank to use an auto-generated ID",
                    disabled: isEditing,
                    required: shouldForceDocumentIdSync,
                  })}
                </label>
                {showAutoId ? (
                  <button
                    type="button"
                    className="admin-entity-auto-id"
                    onClick={() => updateDocumentId(generateDocumentId())}
                  >
                    Auto-ID
                  </button>
                ) : null}
              </div>

              <div className="admin-entity-fields">
                {fields.map((field) => (
                  <div key={field.name} className="admin-entity-field-card">
                    <div className="admin-entity-field-meta">
                      <label htmlFor={getFieldId(field.name)}>{field.label}</label>
                      <span>{field.type}</span>
                    </div>

                    {renderFieldControl(field)}

                    {field.helperText ? (
                      <p className="admin-entity-helper">{field.helperText}</p>
                    ) : null}
                  </div>
                ))}
              </div>

              {submitError ? (
                <p className="admin-entity-submit-error">{submitError}</p>
              ) : null}

              <div className="admin-entity-actions">
                <button type="button" onClick={closeOverlay}>
                  {"Cancel"}
                </button>
                <button type="submit" disabled={isSaving || isUploading}>
                  {isSaving ? "Saving..." : isUploading ? "Uploading..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
