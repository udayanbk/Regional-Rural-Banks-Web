"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, Image as ImageIcon } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";

type DocumentKey =
  | "candidate_photo"
  | "candidate_signature"
  | "pan_card"
  | "address_proof"
  | "education_proof"
  | "emp_id_card"
  | "other_doc";

type DocumentMetadata = {
  uploaded: boolean;
  documentId?: number;
  mimeType?: string;
  fileName?: string;
  actualFileName?: string;
};

type DocumentItem = {
  key: DocumentKey;
  label: string;
  uploaded: boolean;
  documentId?: number;
  mimeType?: string;
  fileName?: string;
  actualFileName?: string;
  previewUrl?: string;
  previewError?: string;
};

const documentLabels: Record<DocumentKey, string> = {
  candidate_photo: "Candidate Photo",
  candidate_signature: "Candidate Signature",
  pan_card: "PAN Card",
  address_proof: "Address Proof",
  education_proof: "Education Proof",
  emp_id_card: "Employee ID Card",
  other_doc: "Other Document",
};

const documentOrder: DocumentKey[] = [
  "candidate_photo",
  "candidate_signature",
  "pan_card",
  "address_proof",
  "education_proof",
  "emp_id_card",
  "other_doc",
];

export default function SPApplicationDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [zipLoading, setZipLoading] = useState(false);
  const [documentsPdfLoading, setDocumentsPdfLoading] = useState(false);
  const [spKycLoading, setSpKycLoading] = useState(false);
  const applicationId = params.id;

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const getDocumentUrl = (documentId: number) =>
    `${API_BASE_URL}/sp-applications/${applicationId}/documents/${documentId}/file`;

  const loadDocuments = useCallback(async () => {
    const previewUrls: string[] = [];

    try {
      setIsLoading(true);
      setApiError("");

      const response = await fetch(
        `${API_BASE_URL}/sp-applications/${applicationId}/documents`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load documents.");
      }

      const documentData = result.data.documents as Record<
        string,
        DocumentMetadata
      >;

      const items: DocumentItem[] = documentOrder.map((key) => {
        const metadata = documentData[key];

        return {
          key,
          label: documentLabels[key],
          uploaded: metadata?.uploaded ?? false,
          documentId: metadata?.documentId,
          mimeType: metadata?.mimeType,
          fileName: metadata?.fileName,
          actualFileName: metadata?.actualFileName,
        };
      });

      const previewItems = await Promise.all(
        items.map(async (item) => {
          if (!item.uploaded || !item.documentId) {
            return item;
          }

          try {
            const fileResponse = await fetch(
              `${API_BASE_URL}/sp-applications/${applicationId}/documents/${item.documentId}/file`,
              {
                method: "GET",
                credentials: "include",
                cache: "no-store",
              },
            );

            if (!fileResponse.ok) {
              const errorResult = await fileResponse.json().catch(() => null);
              throw new Error(
                errorResult?.message || "Unable to preview document.",
              );
            }

            const blob = await fileResponse.blob();
            const previewUrl = URL.createObjectURL(blob);

            previewUrls.push(previewUrl);

            return {
              ...item,
              previewUrl,
            };
          } catch (error) {
            return {
              ...item,
              previewError:
                error instanceof Error
                  ? error.message
                  : "Unable to preview document.",
            };
          }
        }),
      );

      setDocuments(previewItems);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading documents.",
      );
    } finally {
      setIsLoading(false);
    }

    return previewUrls;
  }, [applicationId]);

  useEffect(() => {
    let previewUrls: string[] = [];
    let cancelled = false;

    const load = async () => {
      const urls = await loadDocuments();

      if (cancelled) {
        urls.forEach((url) => URL.revokeObjectURL(url));
      } else {
        previewUrls = urls;
      }
    };

    void load();

    return () => {
      cancelled = true;
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [loadDocuments]);

  const renderPreview = (document: DocumentItem) => {
    if (!document.uploaded || !document.documentId) {
      return (
        <div className="flex h-48 items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-400">
          Document not uploaded
        </div>
      );
    }

    if (document.previewError || !document.previewUrl) {
      return (
        <div className="flex h-48 items-center justify-center rounded-lg bg-gray-50 text-sm text-red-500">
          {document.previewError || "Unable to load preview"}
        </div>
      );
    }

    const documentUrl = getDocumentUrl(document.documentId);

    return (
      <a
        href={documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open ${document.label} in a new tab`}
        aria-label={`Open ${document.label} in a new tab`}
        className="group block cursor-pointer overflow-hidden rounded-lg border border-gray-200 transition-all hover:border-blue-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {document.mimeType?.startsWith("image/") ? (
          <img
            src={document.previewUrl}
            alt={document.label}
            className="h-64 w-full bg-gray-50 object-contain"
          />
        ) : document.mimeType === "application/pdf" ? (
          <iframe
            src={document.previewUrl}
            title={document.label}
            tabIndex={-1}
            className="pointer-events-none h-64 w-full bg-gray-50"
          />
        ) : (
          <div className="flex h-64 items-center justify-center bg-gray-50 text-sm text-muted">
            Preview unavailable
          </div>
        )}
      </a>
    );
  };

  const handleGeneratePdf = async () => {
    let pdfWindow: Window | null = null;
    try {
      setPdfLoading(true);
      pdfWindow = window.open("", "_blank");
      if (!pdfWindow) {
        throw new Error("Please allow pop-ups to open the PDF.");
      }
      pdfWindow.document.write("Generating PDF...");
      const API_URL =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";
      const response = await fetch(
        `${API_URL}/sp-applications/${applicationId}/sp-pdf`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.message || "Unable to generate application PDF.",
        );
      }

      const blob = await response.blob();
      const pdfUrl = URL.createObjectURL(blob);

      pdfWindow.location.href = pdfUrl;

      // Keep the object URL alive while the browser loads the PDF.
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
    } catch (error) {
      if (pdfWindow && !pdfWindow.closed) {
        pdfWindow.close();
      }

      console.error("PDF generation failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to generate application PDF.",
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadDocumentsZip = async () => {
    try {
      setZipLoading(true);

      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${API_URL}/sp-applications/${applicationId}/sp-documents/zip`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Unable to download documents ZIP.",
        );
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `application_${applicationId}_sp_documents.zip`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Documents ZIP download failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to download documents ZIP.",
      );
    } finally {
      setZipLoading(false);
    }
  };

  const handleDownloadDocumentsPdf = async () => {
    try {
      setDocumentsPdfLoading(true);

      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${API_URL}/sp-applications/${applicationId}/sp-documents/pdf`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Unable to generate documents PDF.",
        );
      }

      //   const blob = await response.blob();
      //   const downloadUrl = window.URL.createObjectURL(blob);

      //   const link = document.createElement("a");
      //   link.href = downloadUrl;
      //   link.download = `application_${applicationId}_sp_documents.pdf`;

      //   document.body.appendChild(link);
      //   link.click();
      //   link.remove();

      //   window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);

      const blob = await response.blob();
      const pdfUrl = window.URL.createObjectURL(blob);

      window.open(pdfUrl, "_blank");

      window.setTimeout(() => {
        window.URL.revokeObjectURL(pdfUrl);
      }, 60000);
    } catch (error) {
      console.error("Documents PDF generation failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to generate documents PDF.",
      );
    } finally {
      setDocumentsPdfLoading(false);
    }
  };

  const handleGenerateSpFormWithKyc = async () => {
    const pdfWindow = window.open("", "_blank");

    if (!pdfWindow) {
      alert("Please allow pop-ups to open the PDF.");
      return;
    }

    try {
      setSpKycLoading(true);

      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${API_URL}/sp-applications/${applicationId}/pdf-with-kyc`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Unable to generate SP Form with KYC.",
        );
      }

      const blob = await response.blob();
      const pdfUrl = URL.createObjectURL(blob);

      pdfWindow.location.href = pdfUrl;

      window.setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 60000);
    } catch (error) {
      pdfWindow.close();

      console.error("SP Form with KYC generation failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to generate SP Form with KYC.",
      );
    } finally {
      setSpKycLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => router.push("/sso/sp-applications")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to Applications
          </button>

          <h1 className="text-xl font-semibold">SP Application Documents</h1>

          <p className="mt-1 text-sm text-muted">
            Application ID: {applicationId}
          </p>
        </div>
      </div>

      {/* Documents */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Uploaded Documents</h2>
          </div>

          <span className="text-sm text-muted">
            {documents.filter((doc) => doc.uploaded).length} /{" "}
            {documents.length} Uploaded
          </span>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted">
            Loading documents...
          </div>
        ) : apiError ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{apiError}</p>
            <button
              type="button"
              onClick={() => void loadDocuments()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {documents.map((document) => (
              <div
                key={document.key}
                className="min-w-0 overflow-hidden rounded-xl border border-border p-4"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    {document.mimeType?.startsWith("image/") ? (
                      <ImageIcon size={18} className="shrink-0 text-blue-600" />
                    ) : (
                      <FileText size={18} className="shrink-0 text-blue-600" />
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">
                        {document.label}
                      </h3>
                      <p className="mt-1 break-all text-xs text-muted">
                        {document.actualFileName || "No file selected"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      document.uploaded
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {document.uploaded ? "Uploaded" : "Pending"}
                  </span>
                </div>

                {renderPreview(document)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Application Actions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Application Actions</h2>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled
            title="Approve SP Application"
            className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white opacity-60 cursor-not-allowed"
          >
            Approve Application
          </button>
          <button
            type="button"
            disabled
            title="Raise Discrepancy"
            className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 opacity-60 cursor-not-allowed"
          >
            Raise Discrepancy
          </button>
        </div>
      </div>

      {/* Download Options */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Download Documents</h2>
        <p className="mt-1 text-xs text-muted">
          Download application forms and supporting documents.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={pdfLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pdfLoading ? "Generating..." : "SP Form PDF"}
          </button>
          <button
            type="button"
            onClick={handleDownloadDocumentsZip}
            disabled={zipLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {zipLoading ? "Building..." : "Documents in ZIP"}
          </button>
          <button
            type="button"
            onClick={handleDownloadDocumentsPdf}
            disabled={documentsPdfLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {documentsPdfLoading ? "Generating..." : "Documents in One PDF"}
          </button>
          <button
            type="button"
            onClick={handleGenerateSpFormWithKyc}
            disabled={spKycLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {spKycLoading ? "Generating..." : "SP Form with KYC"}
          </button>
          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={pdfLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pdfLoading ? "Downloading..." : "Training Certificate"}
          </button>
          <button
            type="button"
            onClick={handleGeneratePdf}
            disabled={pdfLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pdfLoading ? "Downloading..." : "Score Card"}
          </button>
        </div>
      </div>
    </div>
  );
}
