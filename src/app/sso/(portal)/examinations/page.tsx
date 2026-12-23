"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  RotateCcw,
  GraduationCap,
  CalendarDays,
  MapPin,
  Languages,
  ClipboardList,
  Hash,
  Send,
  Loader2,
  CircleAlert,
  CheckCircle2,
  Clock3,
  Award,
  X,
  Upload,
  Download,
} from "lucide-react";

import CommonModal from "@/components/common/commonModal";
import { appUrl } from "@/lib/app-url";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";
import { ApiError } from "@/lib/api-core";

interface ExamLanguage {
  id: number;
  language: string | null;
}

interface ExamCenter {
  id: number;
  center: string;
  district: string | null;
  state: string | null;
  pincode: string | null;
  address1: string | null;
  address2: string | null;
  address3: string | null;
}

interface ExaminationDetails {
  urn: string | null;
  examStatus: string | null;
  preferredLanguageId: number | null;
  spLanguageId: number | null;
  examDate1: string | null;
  examDate2: string | null;
  examDate3: string | null;
  preferredLocation: string | null;
  paymentMode: string | null;
  spRemarks: string | null;
  reqReceivedDate: string | null;
  examAppearedDate: string | null;
  examEndDate: string | null;
  examEnrollmentNo: string | null;
  examinationBatchNo: string | null;
  batchId: string | null;
  examResultDate: string | null;
  examResult: string | null;
  examMarks: number | null;
  scoreCardRegNo: string | null;
}

interface TrainingDetails {
  trainingStatus: string | null;
  trainingComplete: boolean | null;
  trainingHrsSelected: number | null;
  trainingHrsCompleted: number | null;
  trainingPayment: boolean | null;
  trainingStartDate: string | null;
  trainingEndDate: string | null;
}

interface SPApplication {
  applicationId: number;
  applicationNumber: string;
  candidateName: string | null;
  rrbSpNumber: string | null;
  rrbEmployeeId: string | null;
  rrbEmployeeName: string | null;
  pan: string | null;
  applicationStatus: string;
  training: TrainingDetails;
  examination: ExaminationDetails | null;
  requestSubmitted: boolean;
  canSubmitExamRequest: boolean;
}

interface ExaminationForm {
  spLanguageId: string;
  examDate1: string;
  examDate2: string;
  examDate3: string;
  preferredLocation: string;
  paymentMode: string;
  spRemarks: string;
  applicationId: number;
  applicationNumber: string;
}

interface ApplicationsResponse {
  applications: SPApplication[];
  examLanguages: ExamLanguage[];
  examCenters: ExamCenter[];
  total: number;
}

const initialForm: ExaminationForm = {
  spLanguageId: "",
  examDate1: "",
  examDate2: "",
  examDate3: "",
  preferredLocation: "",
  paymentMode: "",
  spRemarks: "",
  applicationId: 0,
  applicationNumber: "",
};

const toLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getExamDateRange = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minDate = new Date(today);
  minDate.setDate(minDate.getDate() + 30);

  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 60);

  return {
    min: toLocalDateString(minDate),
    max: toLocalDateString(maxDate),
  };
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";

  const datePart = value.substring(0, 10);
  const parts = datePart.split("-");

  if (parts.length !== 3) return "—";

  const [year, month, day] = parts.map(Number);

  if (!year || !month || !day) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
};

const getLabel = (value?: string | null) =>
  value ? value.replace(/_/g, " ") : "—";

const getExamStatus = (exam?: ExaminationDetails | null) => {
  if (!exam) return "URN Pending";
  if (exam.examMarks !== null && exam.examMarks !== undefined) {
    return "Result Declared";
  }
  if (exam.examAppearedDate || exam.examinationBatchNo || exam.batchId) {
    return "Scheduled";
  }
  if (exam.reqReceivedDate) return "Request Submitted";
  if (exam.urn) return "URN Generated";
  return "URN Pending";
};

const getStatusClass = (status: string) => {
  switch (status) {
    case "COMPLETED":
    case "Scheduled":
    case "Result Declared":
      return "bg-green-100 text-green-700";

    case "IN_PROGRESS":
    case "Request Submitted":
      return "bg-blue-100 text-blue-700";

    default:
      return "bg-amber-100 text-amber-700";
  }
};

export default function SSOExaminationsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [applications, setApplications] = useState<SPApplication[]>([]);
  const [languages, setLanguages] = useState<ExamLanguage[]>([]);
  const [centers, setCenters] = useState<ExamCenter[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [formError, setFormError] = useState("");

  const [selectedApplication, setSelectedApplication] =
    useState<SPApplication | null>(null);

  const [showExamModal, setShowExamModal] = useState(false);
  const [form, setForm] = useState<ExaminationForm>(initialForm);

  const dateRange = useMemo(() => getExamDateRange(), []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiFetchClient<ApiResponse<ApplicationsResponse>>(
        "/sp-applications/sso/examinations",
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!result.success || !result.data) {
        throw new Error(
          result.message || "Unable to get examination applications.",
        );
      }

      const data = result.data;

      setApplications(data.applications ?? []);
      setLanguages(data.examLanguages ?? []);
      setCenters(data.examCenters ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to get examination applications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return applications;

    return applications.filter((application) => {
      const searchableValues = [
        application.applicationNumber,
        application.candidateName,
        application.rrbSpNumber,
        application.rrbEmployeeId,
        application.rrbEmployeeName,
        application.examination?.urn,
      ];

      return searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      );
    });
  }, [applications, search]);

  const updateForm = <K extends keyof ExaminationForm>(
    key: K,
    value: ExaminationForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const openExamRequest = (application: SPApplication) => {
    if (!application.canSubmitExamRequest) return;

    setSelectedApplication(application);

    setForm({
      ...initialForm,
      spLanguageId: application.examination?.spLanguageId
        ? String(application.examination.spLanguageId)
        : "",
      preferredLocation: application.examination?.preferredLocation ?? "",
      paymentMode: application.examination?.paymentMode ?? "",
      spRemarks: application.examination?.spRemarks ?? "",
      applicationId: application.applicationId,
      applicationNumber: application.applicationNumber,
    });

    setFormError("");
    setShowExamModal(true);
  };

  const handleSubmitRequest = async () => {
    if (submitting) return;

    setFormError("");

    if (!form.spLanguageId) {
      setFormError("Please select examination language.");
      return;
    }

    if (!form.examDate1 || !form.examDate2 || !form.examDate3) {
      setFormError("Please select all three preferred examination dates.");
      return;
    }

    const dates = [form.examDate1, form.examDate2, form.examDate3];

    if (new Set(dates).size !== 3) {
      setFormError("Please select three different examination dates.");
      return;
    }

    if (dates.some((date) => date < dateRange.min || date > dateRange.max)) {
      setFormError(
        "All examination dates must be between 30 and 60 days from today.",
      );
      return;
    }

    if (!form.preferredLocation) {
      setFormError("Please select preferred examination center.");
      return;
    }

    if (!form.paymentMode) {
      setFormError("Please select payment mode.");
      return;
    }

    if (form.spRemarks.length > 220) {
      setFormError("Remarks cannot exceed 220 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiFetchClient<ApiResponse<null>>(
        "/sp-applications/sso/examinations/request",
        {
          method: "POST",
          body: {
            ...form,
            spLanguageId: Number(form.spLanguageId),
          },
        },
      );

      if (!response.success) {
        throw new Error(
          response.message || "Unable to submit examination request.",
        );
      }

      setShowExamModal(false);
      setSelectedApplication(null);
      setForm(initialForm);

      await fetchApplications();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to submit examination request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;

    setShowExamModal(false);
    setSelectedApplication(null);
    setFormError("");
  };

  const totalCompleted = applications.filter(
    (item) => item.training?.trainingStatus === "COMPLETED",
  ).length;

  const totalPending = applications.filter(
    (item) => !item.requestSubmitted,
  ).length;

  const handleDownloadResponse = async () => {
    try {
      const blob = await apiFetchClient<Blob>(
        "/sso-data/reports/sso/examinations/bulk-upload/response",
        {
          method: "GET",
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "Bulk_Exam_Response.xlsx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Response download error:", error);
      alert("Failed to download bulk exam response file.");
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleFileUpload = async () => {
    if (!selectedFile || uploading) return;

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await apiFetchClient<
        ApiResponse<{
          successCount: number;
          failedCount: number;
        }>
      >("/sso-data/uploads/sso/examinations/bulk-upload", {
        method: "POST",
        body: formData,
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || "Bulk exam request upload failed.");
      }

      const data = response.data;

      alert(
        `Bulk exam request upload completed.\nSuccessful: ${data.successCount}\nFailed: ${data.failedCount}`,
      );

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchApplications();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to upload file.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          SP Examinations
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage SP training eligibility and examination requests.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
        {/* Column 1: Search Applications */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Search Applications</h2>
            <p className="mt-1 text-xs text-muted">
              Search using application number, candidate name, SP number, RRB
              employee ID or URN.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search applications..."
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="button"
              onClick={() => void fetchApplications()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted/50 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Column 2: Compact Summary */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 font-semibold">Summary</h2>

          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="flex-1 text-xs text-muted">
                Total Applications
              </span>
              <span className="text-base font-bold">{applications.length}</span>
            </div>

            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 shrink-0 text-green-600" />
              <span className="flex-1 text-xs text-muted">
                Training Completed
              </span>
              <span className="text-base font-bold">{totalCompleted}</span>
            </div>

            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="flex-1 text-xs text-muted">Request Pending</span>
              <span className="text-base font-bold">{totalPending}</span>
            </div>
          </div>
        </div>

        {/* Column 3: File Actions */}
        <div className="flex min-w-0 flex-col justify-center gap-2 rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold">File Actions</h2>

          {/* Download Row */}
          <a
            href={appUrl("/downloads/Exam_Bulk_Request_Format.xlsx")}
            download
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted/50"
          >
            <Download size={17} className="text-blue-600" />
            Reference Format - Bulk Exam Request
          </a>

          {/* Upload + Submit Row */}
          <div className="flex gap-2">
            <label className="inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium transition hover:bg-muted/50">
              <Upload size={17} className="shrink-0 text-green-600" />
              <span className="min-w-0 flex-1 truncate text-center">
                {selectedFile ? selectedFile.name : "Bulk Exam Request Upload"}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleFileUpload}
              disabled={!selectedFile || uploading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Upload size={17} />
              )}
              {uploading ? "Uploading" : "Submit"}
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadResponse}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted/50"
          >
            <Download size={17} className="text-blue-600" />
            Last Exam Bulk Request Status
          </button>
        </div>
      </div>

      {/* Applications table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-2 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Examination Applications</h2>
            <p className="mt-1 text-xs text-muted">
              Applications with training in progress or completed.
            </p>
          </div>

          <span className="text-sm font-medium text-muted">
            Showing {filteredApplications.length} of {applications.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-left text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b border-border">
                <th className="px-4 py-4 font-semibold">SP Details</th>
                <th className="px-4 py-4 font-semibold">RRB Employee</th>
                <th className="px-4 py-4 font-semibold">Application No.</th>
                <th className="px-4 py-4 font-semibold">Training</th>
                <th className="px-4 py-4 font-semibold">URN Number</th>
                <th className="px-4 py-4 font-semibold">Exam Status</th>
                <th className="px-4 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Loading examination applications...
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <CircleAlert className="mx-auto h-7 w-7 text-red-500" />
                    <p className="mt-2 font-medium text-red-600">
                      Unable to load applications
                    </p>
                    <p className="mt-1 text-xs text-muted">{error}</p>
                    <button
                      type="button"
                      onClick={() => void fetchApplications()}
                      className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Search className="mx-auto h-7 w-7 text-muted" />
                    <p className="mt-2 font-medium">
                      No examination applications found
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Try changing your search criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredApplications.map((application) => {
                  const exam = application.examination;
                  const training = application.training;
                  const examStatus = getExamStatus(exam);

                  return (
                    <tr
                      key={application.applicationId}
                      className="border-b border-border last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-foreground">
                          {application.candidateName || "—"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          SP No: {application.rrbSpNumber || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {application.rrbEmployeeName || "—"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          ID: {application.rrbEmployeeId || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {application.applicationNumber}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {application.applicationStatus}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(training?.trainingStatus || "")}`}
                        >
                          {getLabel(training?.trainingStatus)}
                        </span>
                        <p className="mt-2 text-xs text-muted">
                          {training?.trainingHrsCompleted ?? 0}
                          {" / "}
                          {training?.trainingHrsSelected ?? 0} hours
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span className="font-medium">{exam?.urn || "—"}</span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(examStatus)}`}
                        >
                          {examStatus}
                        </span>
                        {exam?.examMarks !== null &&
                          exam?.examMarks !== undefined && (
                            <p className="mt-1 text-xs text-muted">
                              Marks: {exam.examMarks}
                            </p>
                          )}
                      </td>

                      <td className="px-4 py-4 text-center">
                        {application.requestSubmitted ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                            <CheckCircle2 size={15} />
                            Submitted
                          </span>
                        ) : application.canSubmitExamRequest ? (
                          <button
                            type="button"
                            onClick={() => openExamRequest(application)}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <Send size={14} />
                            Request Exam
                          </button>
                        ) : (
                          <span className="text-xs text-muted">
                            {!training?.trainingComplete
                              ? "Training pending"
                              : !exam?.urn
                                ? "URN pending"
                                : "Not eligible"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examination request modal */}
      <CommonModal
        open={showExamModal}
        onClose={closeModal}
        title="Examination Request"
        description="Submit examination preferences on behalf of the selected SP."
        icon={<GraduationCap size={30} />}
        maxWidth="max-w-3xl"
        contentClassName="max-h-[65vh] overflow-y-auto"
        closeDisabled={submitting}
        showCloseButton
        buttons={[
          {
            label: "Cancel",
            variant: "secondary",
            onClick: closeModal,
            disabled: submitting,
          },
          {
            label: "Submit Request",
            variant: "success",
            onClick: handleSubmitRequest,
            loading: submitting,
            loadingText: "Submitting...",
            disabled: submitting,
          },
        ]}
      >
        <div className="space-y-5 pb-4">
          {/* Selected SP */}
          <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-indigo-700">Candidate Name</p>
                <p className="mt-1 font-semibold text-indigo-950">
                  {selectedApplication?.candidateName || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-indigo-700">SP Number</p>
                <p className="mt-1 font-semibold text-indigo-950">
                  {selectedApplication?.rrbSpNumber || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-indigo-700">Application Number</p>
                <p className="mt-1 font-semibold text-indigo-950">
                  {selectedApplication?.applicationNumber || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-indigo-700">RRB Employee ID</p>
                <p className="mt-1 font-semibold text-indigo-950">
                  {selectedApplication?.rrbEmployeeId || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* URN */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                URN Number
              </label>
              <input
                type="text"
                value={selectedApplication?.examination?.urn ?? ""}
                readOnly
                className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2.5 text-sm text-gray-600"
              />
            </div>

            {/* Language */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Examination Language <span className="text-red-500">*</span>
              </label>
              <select
                value={form.spLanguageId}
                onChange={(event) =>
                  updateForm("spLanguageId", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select examination language</option>
                {languages.map((language) => (
                  <option key={language.id} value={language.id}>
                    {language.language}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date window */}
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
            <div className="flex items-start gap-2">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Examination Date Selection
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Select three different preferred dates between{" "}
                  <strong>{formatDate(dateRange.min)}</strong> and{" "}
                  <strong>{formatDate(dateRange.max)}</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Preferred dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(
              [
                ["examDate1", "First Preferred Date"],
                ["examDate2", "Second Preferred Date"],
                ["examDate3", "Third Preferred Date"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  {label} <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  min={dateRange.min}
                  max={dateRange.max}
                  value={form[key]}
                  onChange={(event) => updateForm(key, event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Center */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Preferred Examination Center{" "}
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.preferredLocation}
                onChange={(event) =>
                  updateForm("preferredLocation", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select examination center</option>
                {centers.map((center) => (
                  <option key={center.id} value={center.center}>
                    {center.center}
                    {center.district ? ` - ${center.district}` : ""}
                    {center.state ? `, ${center.state}` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Payment Mode <span className="text-red-500">*</span>
              </label>
              <select
                value={form.paymentMode}
                onChange={(event) =>
                  updateForm("paymentMode", event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select payment mode</option>
                <option value="online">Online</option>
                <option value="bank">Bank</option>
              </select>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Remarks
            </label>
            <textarea
              rows={3}
              maxLength={220}
              value={form.spRemarks}
              onChange={(event) => updateForm("spRemarks", event.target.value)}
              placeholder="Enter remarks, if any..."
              className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {form.spRemarks.length}/220
            </p>
          </div>

          {/* Form error */}
          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="text-sm text-red-700">{formError}</p>
            </div>
          )}
        </div>
      </CommonModal>
    </div>
  );
}
