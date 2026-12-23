"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";
import {
  SSO_EDITOR_ROLES,
  SSO_LICENSING_ROLES,
  SSO_URN_BATCH_ID_ROLES,
} from "@/config/constants";
import CommonModal from "@/components/common/commonModal";

type PdfAction = {
  endpoint: string;
  errorMessage: string;
  setLoading: (loading: boolean) => void;
  setStatus: (status: string) => void;
};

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
  previewLoading?: boolean;
};

type DiscrepancyReason = {
  id: number;
  discrepancy: string | null;
};

type ApplicationDocumentsData = {
  applicationId: number;
  applicationStatus: string;
  applicationNumber: string;
  training: TrainingDetails;
  urn: string | null;
  documents: Partial<Record<DocumentKey, DocumentMetadata>>;
  userRole: string;
};

type SPApplicationDetailsClientProps = {
  applicationId: string;
  initialData: ApplicationDocumentsData | null;
  initialError: string;
};

type DiscrepancyData = DiscrepancyReason[];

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

type TrainingDetails = {
  trainingHrsSelected: number | null;
  trainingHrsCompleted: number | null;
  trainingComplete: boolean | null;
  trainingPayment: boolean | null;
  trainingStatus: string | null;
};

export default function SPApplicationDetailsClient({
  applicationId,
  initialData,
  initialError,
}: SPApplicationDetailsClientProps) {
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  // const params = useParams<{ id: string }>();
  const router = useRouter();
  // const applicationId = params.id;
  const [pdfLoading, setPdfLoading] = useState(false);
  const [applicationNumber, setApplicationNumber] = useState(
    initialData?.applicationNumber ?? "",
  );
  const [zipLoading, setZipLoading] = useState(false);
  const [documentsPdfLoading, setDocumentsPdfLoading] = useState(false);
  const [spKycLoading, setSpKycLoading] = useState(false);

  const [otherRemarks, setOtherRemarks] = useState("");
  const [discrepancySubmitting, setDiscrepancySubmitting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showUrnModal, setShowUrnModal] = useState(false);

  const [documents, setDocuments] = useState<DocumentItem[]>(() =>
    documentOrder.map((key) => {
      const metadata = initialData?.documents?.[key];
      const uploaded = metadata?.uploaded ?? false;

      return {
        key,
        label: documentLabels[key],
        uploaded,
        documentId: metadata?.documentId,
        mimeType: metadata?.mimeType,
        fileName: metadata?.fileName,
        actualFileName: metadata?.actualFileName,
        previewLoading: uploaded && !!metadata?.documentId,
      };
    }),
  );

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(initialError);

  const [userRole, setUserRole] = useState(initialData?.userRole ?? "");
  const [urnNumber, setUrnNumber] = useState("");
  const [applicationStatus, setApplicationStatus] = useState(
    initialData?.applicationStatus ?? "",
  );
  const [documentsRefreshKey, setDocumentsRefreshKey] = useState(0);
  const [applicationUrn, setApplicationUrn] = useState(initialData?.urn ?? "");
  const [pdfActionStatus, setPdfActionStatus] = useState("");

  const [showDiscrepancyModal, setShowDiscrepancyModal] = useState(false);
  const [discrepancyReasons, setDiscrepancyReasons] = useState<
    DiscrepancyReason[]
  >([]);
  const [selectedDiscrepancyIds, setSelectedDiscrepancyIds] = useState<
    number[]
  >([]);
  const [discrepancyLoading, setDiscrepancyLoading] = useState(false);
  const [isGeneratingUrn, setIsGeneratingUrn] = useState(false);
  const [discrepancyError, setDiscrepancyError] = useState("");
  const [urnGenerateError, setUrnGenerateError] = useState("");

  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [trainingStatusLoading, setTrainingStatusLoading] = useState(false);
  const [trainingData, setTrainingData] = useState<TrainingDetails | undefined>(
    initialData?.training,
  );
  const [isTrainingUpdating, setIsTrainingUpdating] = useState(false);

  const [trainingForm, setTrainingForm] = useState({
    trainingPayment: false,
    trainingHrsSelected: 0,
    trainingHrsCompleted: 0,
    trainingStatus: "NOT_STARTED",
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!initialData) {
      setApiError(initialError);
      return;
    }

    setApplicationNumber(initialData.applicationNumber ?? "");
    setUserRole(initialData.userRole ?? "");
    setApplicationStatus(initialData.applicationStatus ?? "");
    setApplicationUrn(initialData.urn ?? "");
    setTrainingData(initialData.training);
    setApiError("");
    setIsLoading(false);

    setDocuments(
      documentOrder.map((key) => {
        const metadata = initialData.documents?.[key];
        const uploaded = metadata?.uploaded ?? false;

        return {
          key,
          label: documentLabels[key],
          uploaded,
          documentId: metadata?.documentId,
          mimeType: metadata?.mimeType,
          fileName: metadata?.fileName,
          actualFileName: metadata?.actualFileName,
          previewLoading: uploaded && !!metadata?.documentId,
        };
      }),
    );
  }, [initialData, initialError]);

  const loadDocuments = useCallback(
    async (signal: AbortSignal) => {
      const previewUrls: string[] = [];

      try {
        setIsLoading(true);
        setApiError("");

        const response = await apiFetchClient<
          ApiResponse<ApplicationDocumentsData>
        >(`/sp-applications/${applicationId}/documents/sso`, {
          method: "GET",
          cache: "no-store",
          signal,
        });

        if (!response.success || !response.data) {
          throw new Error(response.message || "Unable to load documents.");
        }
        console.log("response----detail--", response);
        if (signal.aborted) return [];

        const result = response.data;

        setUserRole(result.userRole ?? "");
        setApplicationStatus(result.applicationStatus ?? "");
        setApplicationNumber(result.applicationNumber ?? "");
        setTrainingData(result.training);
        setApplicationUrn(result.urn ?? "");

        const documentData = result.documents ?? {};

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
            if (!item.uploaded || !item.documentId) return item;

            try {
              const blob = await apiFetchClient<Blob>(
                `/sp-applications/${applicationId}/documents/sso/${item.documentId}/file`,
                {
                  method: "GET",
                  responseType: "blob",
                  cache: "no-store",
                  signal,
                },
              );

              if (signal.aborted) return item;

              const previewUrl = URL.createObjectURL(blob);
              previewUrls.push(previewUrl);

              return {
                ...item,
                previewUrl,
              };
            } catch (error) {
              if (signal.aborted) return item;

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

        if (signal.aborted) {
          previewUrls.forEach((url) => URL.revokeObjectURL(url));
          return [];
        }

        setDocuments(previewItems);
        setIsLoading(false);

        return previewUrls;
      } catch (error) {
        if (!signal.aborted) {
          setApiError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading documents.",
          );
        }

        previewUrls.forEach((url) => URL.revokeObjectURL(url));
        return [];
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [applicationId, documentsRefreshKey],
  );

  useEffect(() => {
    if (!initialData) return;

    const controller = new AbortController();
    let previewUrls: string[] = [];

    const loadInitialPreviews = async () => {
      const uploadedDocuments: DocumentItem[] = documentOrder.map((key) => {
        const metadata = initialData.documents?.[key];
        const uploaded = metadata?.uploaded ?? false;

        return {
          key,
          label: documentLabels[key],
          uploaded,
          documentId: metadata?.documentId,
          mimeType: metadata?.mimeType,
          fileName: metadata?.fileName,
          actualFileName: metadata?.actualFileName,
          previewLoading: uploaded && !!metadata?.documentId,
        };
      });

      const urls: string[] = [];

      const previewItems: DocumentItem[] = await Promise.all(
        uploadedDocuments.map(async (item): Promise<DocumentItem> => {
          if (!item.uploaded || !item.documentId) return item;

          try {
            const blob = await apiFetchClient<Blob>(
              `/sp-applications/${applicationId}/documents/sso/${item.documentId}/file`,
              {
                method: "GET",
                responseType: "blob",
                cache: "no-store",
                signal: controller.signal,
              },
            );

            if (controller.signal.aborted) return item;

            const previewUrl = URL.createObjectURL(blob);
            urls.push(previewUrl);

            return {
              ...item,
              previewUrl,
              previewLoading: false,
            };
          } catch (error) {
            if (controller.signal.aborted) return item;

            return {
              ...item,
              previewLoading: false,
              previewError:
                error instanceof Error
                  ? error.message
                  : "Unable to load document preview.",
            };
          }
        }),
      );

      if (controller.signal.aborted) {
        urls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }

      previewUrls = urls;
      setDocuments(previewItems);
      setIsLoading(false);
    };

    void loadInitialPreviews();

    return () => {
      controller.abort();
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [initialData, applicationId]);

  useEffect(() => {
    if (documentsRefreshKey === 0) return;

    const controller = new AbortController();
    let previewUrls: string[] = [];

    const load = async () => {
      const urls = await loadDocuments(controller.signal);

      if (controller.signal.aborted) {
        urls.forEach((url) => URL.revokeObjectURL(url));
      } else {
        previewUrls = urls;
      }
    };

    void load();

    return () => {
      controller.abort();
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [loadDocuments, documentsRefreshKey]);

  const handleRaiseDiscrepancy = async () => {
    try {
      setDiscrepancyLoading(true);
      setDiscrepancyError("");

      const response = await apiFetchClient<ApiResponse<DiscrepancyData>>(
        "/sp-applications/discrepancies",
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to load discrepancy reasons.",
        );
      }

      setDiscrepancyReasons(response.data);
      setSelectedDiscrepancyIds([]);
      setShowDiscrepancyModal(true);
    } catch (error) {
      setDiscrepancyError(
        error instanceof Error
          ? error.message
          : "Unable to load discrepancy reasons.",
      );
    } finally {
      setDiscrepancyLoading(false);
    }
  };

  const handleApprove = () => {
    console.log("approving starts...");
    setShowApproveModal(true);
  };

  const cancelUrnModal = () => {
    setShowUrnModal(false);
    setUrnGenerateError("");
  };

  const confirmApprove = async () => {
    try {
      setIsApproving(true);

      const response = await apiFetchClient<ApiResponse<null>>(
        `/sp-applications/${applicationId}/approve`,
        {
          method: "PATCH",
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to approve application.");
      }

      setShowApproveModal(false);
      showToast(
        "success",
        response.message || "SP application has been approved successfully.",
      );

      router.refresh();
    } catch (error) {
      setShowApproveModal(false);

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Unable to approve application.",
      );
    } finally {
      setIsApproving(false);
    }
  };

  const handleDiscrepancySelection = (id: number) => {
    setSelectedDiscrepancyIds((previous) => {
      const isSelected = previous.includes(id);

      if (id === 22 && isSelected) {
        setOtherRemarks("");
      }

      return isSelected
        ? previous.filter((item) => item !== id)
        : [...previous, id];
    });
  };

  const renderPreview = (document: DocumentItem) => {
    if (!document.uploaded || !document.documentId) {
      return (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 text-sm text-gray-400">
          <FileText size={28} className="text-gray-300" />
          Document not uploaded
        </div>
      );
    }

    // Loading skeleton
    if (document.previewLoading) {
      return (
        <div className="relative flex h-64 animate-pulse flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
          <div className="h-12 w-12 rounded-lg bg-gray-200" />
          <div className="h-3 w-32 rounded bg-gray-200" />
          <div className="h-2 w-20 rounded bg-gray-200" />

          <span className="absolute bottom-4 text-xs text-gray-500">
            Loading preview...
          </span>
        </div>
      );
    }

    if (document.previewError || !document.previewUrl) {
      return (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 text-sm text-red-500">
          <AlertCircle size={24} />
          {document.previewError || "Unable to load preview"}
        </div>
      );
    }

    return (
      <a
        href={document.previewUrl}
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

  const handleDownloadDocumentsZip = async () => {
    try {
      setZipLoading(true);

      const blob = await apiFetchClient<Blob>(
        `/sp-applications/${applicationId}/sp-documents/zip`,
        {
          method: "GET",
          responseType: "blob",
          cache: "no-store",
        },
      );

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

  const handlePdfAction = async ({
    endpoint,
    errorMessage,
    setLoading,
    setStatus,
  }: PdfAction) => {
    // Open synchronously during the click event to avoid popup blocking.
    const pdfWindow = window.open("", "_blank");

    if (!pdfWindow) {
      alert("Please allow pop-ups to open the PDF.");
      return;
    }

    try {
      setLoading(true);
      setStatus("Generating PDF...");

      pdfWindow.document.title = "Generating PDF";
      pdfWindow.document.body.innerHTML = `
      <div style="font-family: Arial, sans-serif; padding: 30px; text-align: center;">
        <p>Generating PDF. Please wait...</p>
      </div>
    `;

      const blob = await apiFetchClient<Blob>(endpoint, {
        method: "GET",
        responseType: "blob",
        cache: "no-store",
      });

      setStatus("Preparing PDF...");

      if (!blob.size) {
        throw new Error("The generated PDF is empty.");
      }

      const pdfUrl = URL.createObjectURL(blob);

      // Show the PDF only after the complete response is received.
      pdfWindow.location.replace(pdfUrl);

      // Keep URL alive while the browser PDF viewer loads it.
      window.setTimeout(
        () => {
          URL.revokeObjectURL(pdfUrl);
        },
        5 * 60 * 1000,
      );
    } catch (error) {
      if (!pdfWindow.closed) {
        pdfWindow.close();
      }

      console.error("PDF generation failed:", error);

      alert(error instanceof Error ? error.message : errorMessage);
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  const handleGeneratePdf = () =>
    handlePdfAction({
      endpoint: `/sp-applications/${applicationId}/sp-pdf`,
      errorMessage: "Unable to generate application PDF.",
      setLoading: setPdfLoading,
      setStatus: setPdfActionStatus,
    });

  const handleDownloadDocumentsPdf = () =>
    handlePdfAction({
      endpoint: `/sp-applications/${applicationId}/sp-documents/pdf`,
      errorMessage: "Unable to generate documents PDF.",
      setLoading: setDocumentsPdfLoading,
      setStatus: setPdfActionStatus,
    });

  const handleGenerateSpFormWithKyc = () =>
    handlePdfAction({
      endpoint: `/sp-applications/${applicationId}/pdf-with-kyc`,
      errorMessage: "Unable to generate SP Form with KYC.",
      setLoading: setSpKycLoading,
      setStatus: setPdfActionStatus,
    });

  const handleSubmitDiscrepancy = async () => {
    if (selectedDiscrepancyIds.length === 0) return;

    if (selectedDiscrepancyIds.includes(22) && otherRemarks.trim().length < 5) {
      return;
    }

    try {
      setDiscrepancySubmitting(true);
      setDiscrepancyError("");

      const response = await apiFetchClient<ApiResponse<null>>(
        `/sp-applications/${applicationId}/discrepancy`,
        {
          method: "POST",
          body: {
            discrepancyIds: selectedDiscrepancyIds,
            otherRemarks: otherRemarks.trim(),
          },
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to raise discrepancy.");
      }

      setShowDiscrepancyModal(false);
      setSelectedDiscrepancyIds([]);
      setOtherRemarks("");

      showToast(
        "success",
        response.message || "Discrepancy has been raised successfully.",
      );

      router.replace("/sso/sp-applications");
    } catch (error) {
      setDiscrepancyError(
        error instanceof Error ? error.message : "Unable to raise discrepancy.",
      );
    } finally {
      setDiscrepancySubmitting(false);
    }
  };

  const handleGenerateUrn = async () => {
    try {
      setIsGeneratingUrn(true);
      setUrnGenerateError("");

      const response = await apiFetchClient<ApiResponse<null>>(
        "/sp-applications/generate-urn",
        {
          method: "POST",
          body: {
            applicationId: Number(applicationId),
            urnNumber,
          },
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to generate URN.");
      }

      setShowUrnModal(false);
      setDocumentsRefreshKey((prev) => prev + 1);
      showToast("success", response.message || "URN generated successfully.");
    } catch (error) {
      setUrnGenerateError(
        error instanceof Error ? error.message : "Unable to generate URN.",
      );
    } finally {
      setIsGeneratingUrn(false);
    }
  };

  const handleUpdateTrainingStatus = async () => {
    if (isTrainingUpdating) return;

    setIsTrainingUpdating(true);

    try {
      const payload = {
        applicationId: Number(applicationId),
        trainingPayment: trainingForm.trainingPayment,
        trainingHrsCompleted: trainingForm.trainingHrsCompleted,
        trainingStatus: trainingForm.trainingStatus,
      };

      const response = await apiFetchClient<ApiResponse<null>>(
        "/sp-applications/sso/update-sp-training",
        {
          method: "POST",
          body: payload,
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to update training.");
      }

      setShowTrainingModal(false);
      showToast("success", response.message || "Training data updated.");
      setDocumentsRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error("Training update error:", error);

      showToast(
        "error",
        error instanceof Error ? error.message : "Unable to update training.",
      );
    } finally {
      setIsTrainingUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-5 top-5 z-[100] w-[calc(100%-40px)] max-w-md animate-in slide-in-from-top-3 fade-in duration-300">
          <div
            className={`flex items-start gap-3 rounded-xl border bg-white p-4 shadow-xl ${
              toast.type === "success" ? "border-green-200" : "border-red-200"
            }`}
          >
            <div
              className={`mt-0.5 rounded-full p-2 ${
                toast.type === "success"
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900">
                {toast.type === "success" ? "Success" : "Something went wrong"}
              </p>
              <p className="mt-1 text-sm leading-5 text-gray-600">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close notification"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <CommonModal
        open={showUrnModal}
        onClose={cancelUrnModal}
        title="Generate URN Number"
        description="Please enter the URN number to generate for this application."
        icon={<ShieldCheck size={30} />}
        closeDisabled={isGeneratingUrn}
        buttons={[
          {
            label: "Cancel",
            variant: "secondary",
            onClick: cancelUrnModal,
            disabled: isGeneratingUrn,
          },
          {
            label: "Generate URN",
            variant: "primary",
            onClick: handleGenerateUrn,
            loading: isGeneratingUrn,
            loadingText: "Generating...",
            disabled: !urnNumber.trim(),
          },
        ]}
      >
        <div>
          <p className="mb-4 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
            Application Number:{" "}
            <span className="font-semibold text-gray-900">
              {applicationNumber}
            </span>
          </p>

          <label
            htmlFor="urnNumber"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            URN Number <span className="text-red-500">*</span>
          </label>

          <input
            id="urnNumber"
            type="text"
            maxLength={25}
            value={urnNumber}
            onChange={(e) => setUrnNumber(e.target.value)}
            placeholder="Enter URN number"
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {urnNumber.length}/25 characters
          </p>

          {urnGenerateError && (
            <p className="mt-3 text-sm text-red-600">{urnGenerateError}</p>
          )}
        </div>
      </CommonModal>
      <CommonModal
        open={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve SP Application?"
        description="Are you sure you want to approve this application? Once approved, its status will change to Approved."
        icon={<ShieldCheck size={30} />}
        closeDisabled={isApproving}
        buttons={[
          {
            label: "Cancel",
            variant: "secondary",
            onClick: () => setShowApproveModal(false),
            disabled: isApproving,
          },
          {
            label: "Yes, Approve",
            variant: "primary",
            onClick: confirmApprove,
            loading: isApproving,
            loadingText: "Approving...",
            disabled: isApproving,
          },
        ]}
      >
        <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
          Application Number:{" "}
          <span className="font-semibold text-gray-900">
            {applicationNumber}
          </span>
        </p>
      </CommonModal>
      <CommonModal
        open={showTrainingModal}
        onClose={() => setShowTrainingModal(false)}
        title="Update Training Status"
        description="Update the training payment and completion details for this application."
        icon={<GraduationCap size={30} />}
        closeDisabled={trainingStatusLoading}
        buttons={[
          {
            label: "Cancel",
            variant: "secondary",
            onClick: () => setShowTrainingModal(false),
            disabled: trainingStatusLoading,
          },
          {
            label: "Update Training",
            variant: "primary",
            onClick: handleUpdateTrainingStatus,
            loading: trainingStatusLoading,
            loadingText: "Updating...",
            disabled: trainingStatusLoading,
          },
        ]}
      >
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Training Payment Done
            </label>
            <select
              value={trainingForm.trainingPayment ? "1" : "0"}
              onChange={(e) =>
                setTrainingForm((prev) => ({
                  ...prev,
                  trainingPayment: e.target.value === "1",
                }))
              }
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Training Hours Selected
            </label>
            <input
              type="number"
              value={trainingForm.trainingHrsSelected}
              readOnly
              className="w-full rounded-md border border-border bg-gray-100 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Training Hours Completed
            </label>
            <input
              type="number"
              min={0}
              max={trainingForm.trainingHrsSelected}
              value={trainingForm.trainingHrsCompleted || ""}
              onChange={(e) =>
                setTrainingForm((prev) => ({
                  ...prev,
                  trainingHrsCompleted:
                    e.target.value === "" ? 0 : Number(e.target.value),
                }))
              }
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Training Status
            </label>
            <select
              value={trainingForm.trainingStatus}
              onChange={(e) =>
                setTrainingForm((prev) => ({
                  ...prev,
                  trainingStatus: e.target.value,
                }))
              }
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="NOT_STARTED">Not Started</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </CommonModal>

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
            Application Number: {applicationNumber}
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
              onClick={() => {
                const controller = new AbortController();
                void loadDocuments(controller.signal);
              }}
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
                      {/* <p className="mt-1 break-all text-xs text-muted">
                        {document.actualFileName || "No file selected"}
                      </p> */}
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

      {/* Application Actions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Application Actions</h2>

        <div className="mt-5 flex flex-wrap gap-3">
          {/* DISCREPANCY: Only Edit SP Form */}
          {applicationStatus === "DISCREPANCY" &&
            SSO_EDITOR_ROLES.includes(userRole) && (
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/sso/sp-applications/${applicationId}/edit/primary`,
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Edit SP Form
              </button>
            )}

          {/* SUBMITTED: Only Approve and Raise Discrepancy */}
          {applicationStatus === "SUBMITTED" &&
            SSO_LICENSING_ROLES.includes(userRole) && (
              <>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed"
                >
                  {isApproving ? "Approving..." : "Approve"}
                </button>

                <button
                  type="button"
                  onClick={handleRaiseDiscrepancy}
                  disabled={discrepancyLoading}
                  className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed"
                >
                  {discrepancyLoading ? "Loading..." : "Raise Discrepancy"}
                </button>
              </>
            )}

          {/* APPROVED: Generate URN only (if authorized) */}
          {applicationStatus === "APPROVED" &&
            SSO_URN_BATCH_ID_ROLES.includes(userRole) && (
              <button
                type="button"
                onClick={() => setShowUrnModal(true)}
                disabled={isGeneratingUrn}
                className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGeneratingUrn ? "Loading..." : "Generate URN"}
              </button>
            )}

          {/* Training: Show only when status is not DRAFT, DISCREPANCY or SUBMITTED */}
          {applicationStatus &&
            !["DRAFT", "DISCREPANCY", "SUBMITTED"].includes(
              applicationStatus,
            ) &&
            applicationUrn?.trim() && (
              <button
                type="button"
                onClick={() => {
                  setTrainingForm({
                    trainingPayment: trainingData?.trainingPayment ?? false,
                    trainingHrsSelected: trainingData?.trainingHrsSelected ?? 0,
                    trainingHrsCompleted:
                      trainingData?.trainingHrsCompleted ?? 0,
                    trainingStatus:
                      trainingData?.trainingStatus ?? "NOT_STARTED",
                  });

                  setShowTrainingModal(true);
                }}
                disabled={trainingStatusLoading}
                className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                Update Training Status
              </button>
            )}
          {applicationStatus === "APPROVED" && !applicationUrn?.trim() && (
            <span className="rounded-md bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800">
              SSE will generate URN
            </span>
          )}
        </div>
      </div>

      {showDiscrepancyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Raise Discrepancy
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Select one or more discrepancy reasons.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDiscrepancyModal(false)}
                className="text-xl text-gray-500 hover:text-gray-800"
              >
                &times;
              </button>
            </div>

            <div className="max-h-[40vh] overflow-y-auto px-6 py-4">
              {discrepancyReasons.map((reason) => (
                <label
                  key={reason.id}
                  className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-3 hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedDiscrepancyIds.includes(reason.id)}
                    onChange={() => handleDiscrepancySelection(reason.id)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  <span className="text-sm text-gray-700">
                    {reason.discrepancy}
                  </span>
                </label>
              ))}
            </div>
            {selectedDiscrepancyIds.includes(22) && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <label
                  htmlFor="otherRemarks"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Other Discrepancy Remarks{" "}
                  <span className="text-red-600">*</span>
                </label>

                <textarea
                  id="otherRemarks"
                  value={otherRemarks}
                  onChange={(e) => setOtherRemarks(e.target.value)}
                  placeholder="Please describe the discrepancy..."
                  rows={3}
                  maxLength={1000}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Minimum 5 characters required.
                </p>
              </div>
            )}
            <div className="border-t px-6 py-4">
              {discrepancyError && (
                <p className="mb-3 text-right text-sm text-red-600">
                  {discrepancyError}
                </p>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  {selectedDiscrepancyIds.length} selected
                </span>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDiscrepancyModal(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmitDiscrepancy}
                    disabled={
                      discrepancySubmitting ||
                      selectedDiscrepancyIds.length === 0 ||
                      (selectedDiscrepancyIds.includes(22) &&
                        otherRemarks.trim().length < 5)
                    }
                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {discrepancySubmitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {pdfLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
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
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {documentsPdfLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            {documentsPdfLoading ? "Generating..." : "Documents in One PDF"}
          </button>
          <button
            type="button"
            onClick={handleGenerateSpFormWithKyc}
            disabled={spKycLoading}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {spKycLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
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
