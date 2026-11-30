"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ApplicationFormLayout from "@/components/sp/application/ApplicationFormLayout";

type DocumentKey =
  | "candidatePhoto"
  | "candidateSignature"
  | "panCard"
  | "addressProof"
  | "educationProof"
  | "employeeIdCard"
  | "otherDocument";

type BackendDocumentType =
  | "candidate_photo"
  | "candidate_signature"
  | "pan_card"
  | "address_proof"
  | "education_proof"
  | "emp_id_card"
  | "other_doc";

type DocumentConfig = {
  key: DocumentKey;
  backendType: BackendDocumentType;
  label: string;
  mandatory: boolean;
  maxSize: number;
  allowedExtensions?: string[];
  description: string;
};

type UploadedDocument = {
  id?: number;
  documentType?: string;
  fileName?: string | null;
  actualFileName?: string | null;
  mimeType?: string | null;
  createdAt?: string | null;
} | null;

type DocumentStatus = {
  applicationId: number;
  totalDocuments: number;
  uploadedCount: number;
  pendingCount: number;
  optionalPendingCount: number;
  allMandatoryUploaded: boolean;
  canSubmit: boolean;
  documents: Record<string, UploadedDocument> | UploadedDocument[];
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";

const KB = 1024;

const documentConfigs: DocumentConfig[] = [
  {
    key: "candidatePhoto",
    backendType: "candidate_photo",
    label: "Candidate Photo",
    mandatory: true,
    maxSize: 100 * KB,
    allowedExtensions: [".jpg", ".jpeg"],
    description: "JPG / JPEG only, maximum 100 KB",
  },
  {
    key: "candidateSignature",
    backendType: "candidate_signature",
    label: "Candidate Signature",
    mandatory: true,
    maxSize: 100 * KB,
    allowedExtensions: [".jpg", ".jpeg"],
    description: "JPG / JPEG only, maximum 100 KB",
  },
  {
    key: "panCard",
    backendType: "pan_card",
    label: "PAN Card",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "addressProof",
    backendType: "address_proof",
    label: "Address Proof",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "educationProof",
    backendType: "education_proof",
    label: "Education Proof",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "employeeIdCard",
    backendType: "emp_id_card",
    label: "Employee ID Card",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "otherDocument",
    backendType: "other_doc",
    label: "Other / Extra Document",
    mandatory: false,
    maxSize: 500 * KB,
    description: "Optional · JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
];

const documentKeyByBackendType: Record<BackendDocumentType, DocumentKey> = {
  candidate_photo: "candidatePhoto",
  candidate_signature: "candidateSignature",
  pan_card: "panCard",
  address_proof: "addressProof",
  education_proof: "educationProof",
  emp_id_card: "employeeIdCard",
  other_doc: "otherDocument",
};

const emptyUploadedDocuments = (): Record<DocumentKey, UploadedDocument> => ({
  candidatePhoto: null,
  candidateSignature: null,
  panCard: null,
  addressProof: null,
  educationProof: null,
  employeeIdCard: null,
  otherDocument: null,
});

const formatFileSize = (bytes: number) =>
  bytes < KB ? `${bytes} bytes` : `${(bytes / KB).toFixed(2)} KB`;

function getErrorMessage(response: any, fallback: string) {
  const message = response?.message;

  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string") return message;

  return fallback;
}

function normalizeDocuments(
  documents: DocumentStatus["documents"] | undefined,
): Record<DocumentKey, UploadedDocument> {
  const result = emptyUploadedDocuments();

  if (!documents) return result;

  const entries = Array.isArray(documents)
    ? documents.map(
        (document) => [document?.documentType ?? "", document] as const,
      )
    : Object.entries(documents);

  for (const [type, document] of entries) {
    if (!document) continue;

    const key = documentKeyByBackendType[type as BackendDocumentType];

    if (key) {
      result[key] = document;
    }
  }

  return result;
}

export default function DocumentUploadPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const applicationId = Number(params.id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [uploadedDocuments, setUploadedDocuments] = useState<
    Record<DocumentKey, UploadedDocument>
  >(emptyUploadedDocuments);

  const [selectedFiles, setSelectedFiles] = useState<
    Partial<Record<DocumentKey, File>>
  >({});

  const [errors, setErrors] = useState<Partial<Record<DocumentKey, string>>>(
    {},
  );

  const [uploading, setUploading] = useState<
    Partial<Record<DocumentKey, boolean>>
  >({});

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [status, setStatus] = useState<DocumentStatus | null>(null);

  const loadDocumentStatus = useCallback(async (id: number) => {
    const response = await fetch(
      `${API_BASE_URL}/sp-applications/${id}/documents/sso`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        getErrorMessage(result, "Unable to load document status."),
      );
    }

    const data: DocumentStatus = result.data;

    setStatus(data);
    setUploadedDocuments(normalizeDocuments(data.documents));
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initializePage = async () => {
      try {
        setLoading(true);
        setPageError("");

        if (!Number.isInteger(applicationId) || applicationId <= 0) {
          throw new Error("Invalid application ID.");
        }

        await loadDocumentStatus(applicationId);
      } catch (error) {
        if (!cancelled) {
          setPageError(
            error instanceof Error
              ? error.message
              : "Unable to load application documents.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initializePage();

    return () => {
      cancelled = true;
    };
  }, [applicationId, loadDocumentStatus]);

  const handleFileChange = async (key: DocumentKey, file: File | null) => {
    if (!file || !applicationId) return;

    const config = documentConfigs.find((item) => item.key === key);

    if (!config) return;

    if (config.allowedExtensions) {
      const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;

      if (!config.allowedExtensions.includes(extension)) {
        setErrors((previous) => ({
          ...previous,
          [key]: "Only JPG / JPEG files are allowed.",
        }));
        return;
      }

      if (file.type && file.type !== "image/jpeg") {
        setErrors((previous) => ({
          ...previous,
          [key]: "Please select a valid JPEG image.",
        }));
        return;
      }
    } else {
      const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];
      const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;

      if (!allowedExtensions.includes(extension)) {
        setErrors((previous) => ({
          ...previous,
          [key]: "Only JPG, JPEG, PNG, and PDF files are allowed.",
        }));
        return;
      }
    }

    if (file.size > config.maxSize) {
      setErrors((previous) => ({
        ...previous,
        [key]: `File size must not exceed ${config.maxSize / KB} KB.`,
      }));
      return;
    }

    setSelectedFiles((previous) => ({
      ...previous,
      [key]: file,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: "",
    }));

    setUploading((previous) => ({
      ...previous,
      [key]: true,
    }));

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", config.backendType);

      const response = await fetch(
        `${API_BASE_URL}/sp-applications/${applicationId}/documents/sso`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      const responseText = await response.text();

      let result: any = null;

      if (responseText.trim()) {
        try {
          result = JSON.parse(responseText);
        } catch {
          result = null;
        }
      }

      if (!response.ok) {
        throw new Error(getErrorMessage(result, "Document upload failed."));
      }

      if (result?.data) {
        const data: DocumentStatus = result.data;

        setStatus(data);
        setUploadedDocuments(normalizeDocuments(data.documents));
      } else {
        // API returned success without a JSON response body.
        // Refresh document status from the backend.
        await loadDocumentStatus(applicationId);
      }

      setErrors((previous) => ({
        ...previous,
        [key]: "",
      }));

      setErrors((previous) => ({
        ...previous,
        [key]: "",
      }));
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        [key]:
          error instanceof Error
            ? error.message
            : "Document upload failed. Please try again.",
      }));
    } finally {
      setUploading((previous) => ({
        ...previous,
        [key]: false,
      }));
    }
  };

  const handleFinalSubmit = async () => {
    if (!applicationId || !status?.canSubmit || isSubmitting) {
      return;
    }

    if (Object.values(uploading).some(Boolean)) {
      setSubmitError("Please wait until all document uploads are complete.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const response = await fetch(
        `${API_BASE_URL}/sp-applications/${applicationId}/submit/sso`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(result, "Application submission failed."),
        );
      }

      alert(result.message || "Application submitted successfully!");

      router.push("/sso/sp-applications");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Application submission failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadedCount = status?.uploadedCount ?? 0;
  const pendingCount = status?.pendingCount ?? 6;
  const allMandatoryUploaded = status?.allMandatoryUploaded ?? false;

  if (loading) {
    return (
      <ApplicationFormLayout
        currentStep={3}
        title="Document Attachments"
        heading="Edit SP Application"
      >
        <div className="py-12 text-center text-sm text-gray-500">
          Loading application documents...
        </div>
      </ApplicationFormLayout>
    );
  }

  return (
    <ApplicationFormLayout
      currentStep={3}
      title="Document Attachments"
      heading="Edit SP Application"
    >
      <div className="space-y-6">
        {pageError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pageError}
          </div>
        )}

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-medium text-blue-900">
            Upload all required documents
          </p>
          <p className="mt-1 text-sm text-blue-700">
            Six documents are mandatory. Other / Extra Document is optional.
            Each document is uploaded as soon as you select it.
          </p>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-900">
            <span>
              Uploaded: <strong>{uploadedCount}/7</strong>
            </span>
            <span>
              Mandatory pending: <strong>{pendingCount}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {documentConfigs.map((config, index) => {
            const uploadedDocument = uploadedDocuments[config.key];
            const selectedFile = selectedFiles[config.key];
            const error = errors[config.key];
            const isUploading = Boolean(uploading[config.key]);

            const fileName =
              uploadedDocument?.actualFileName || uploadedDocument?.fileName;

            return (
              <div
                key={config.key}
                className={`rounded-xl border p-4 sm:p-5 ${
                  error ? "border-red-300 bg-red-50/30" : "border-gray-200"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <label
                      htmlFor={config.key}
                      className="block text-sm font-semibold text-gray-800"
                    >
                      {index + 1}. {config.label}
                      {config.mandatory ? (
                        <span className="ml-1 text-red-500">*</span>
                      ) : (
                        <span className="ml-2 text-xs font-normal text-gray-500">
                          (Optional)
                        </span>
                      )}
                    </label>

                    <p className="mt-1 text-xs text-gray-500">
                      {config.description}
                    </p>
                  </div>

                  {isUploading ? (
                    <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                      Uploading...
                    </span>
                  ) : uploadedDocument ? (
                    <span className="w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      Uploaded
                    </span>
                  ) : (
                    <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                      Pending
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <input
                    id={config.key}
                    type="file"
                    accept={
                      config.allowedExtensions?.join(",") ??
                      ".jpg,.jpeg,.png,.pdf"
                    }
                    disabled={isUploading || !applicationId}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;

                      void handleFileChange(config.key, file);

                      // Allow selecting the same file again.
                      event.target.value = "";
                    }}
                    className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-white text-sm text-gray-700 file:mr-4 file:cursor-pointer file:border-0 file:bg-gray-100 file:px-4 file:py-3 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                {selectedFile && isUploading && (
                  <p className="mt-2 break-all text-xs text-blue-700">
                    Uploading {selectedFile.name}...
                  </p>
                )}

                {uploadedDocument && (
                  <div className="mt-3 rounded-lg bg-green-50 p-3">
                    <p className="break-all text-sm font-medium text-green-800">
                      {fileName || "Document uploaded"}
                    </p>
                    <p className="mt-1 text-xs text-green-700">
                      Saved successfully. Select another file to replace it.
                    </p>
                  </div>
                )}

                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() =>
              router.push(`/sso/sp-applications/${applicationId}/edit/details`)
            }
            className="rounded-lg border border-gray-300 px-6 py-2.5 font-medium hover:bg-gray-50"
          >
            Back
          </button>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            {allMandatoryUploaded ? (
              <p className="text-sm font-medium text-green-700">
                All mandatory documents uploaded.
              </p>
            ) : (
              <p className="text-sm text-gray-500">
                Upload all six mandatory documents to continue.
              </p>
            )}

            {submitError && (
              <p className="text-sm text-red-600">{submitError}</p>
            )}
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={
                !status?.canSubmit ||
                isSubmitting ||
                Object.values(uploading).some(Boolean)
              }
              className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isSubmitting ? "Submitting..." : "Final Submit"}
            </button>
          </div>
        </div>
      </div>
    </ApplicationFormLayout>
  );
}
