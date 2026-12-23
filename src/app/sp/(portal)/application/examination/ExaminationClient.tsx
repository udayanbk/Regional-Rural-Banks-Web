"use client";

import { useCallback, useMemo, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Languages,
  ClipboardList,
  Award,
  Clock3,
  GraduationCap,
  Hash,
  CheckCircle2,
  CircleAlert,
  FileText,
  Send,
  Loader2,
} from "lucide-react";

import CommonModal from "@/components/common/commonModal";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";

interface TrainingDetails {
  trainingComplete: boolean | null;
  trainingStatus: string | null;
}

interface ExaminationPageData {
  applicationId: number;
  applicationNumber: string | null;
  examination: ExaminationDetails | null;
  examLanguages: ExamLanguage[];
  examCenters: ExamCenter[];
  requestSubmitted: boolean;
}

interface TrainingApiData {
  training: TrainingDetails | null;
}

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

  examAppearedDate: string | null;
  examEndDate: string | null;
  examEnrollmentNo: string | null;
  examinationBatchNo: string | null;
  batchId: string | null;

  examResultDate: string | null;
  examResult: string | null;
  examMarks: number | null;
  scoreCardRegNo: string | null;
  applicationId: number | null;
  applicationNumber: string | null;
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

interface ExaminationClientProps {
  initialTraining: TrainingDetails | null;
  initialExaminationData: ExaminationPageData | null;
  initialError: string;
}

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
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
};

const getExamStatusLabel = (status?: string | null) => {
  if (!status) return "Not Requested";

  return status.replace(/_/g, " ");
};

export default function ExaminationClient({
  initialTraining,
  initialExaminationData,
  initialError,
}: ExaminationClientProps) {
  const [training, setTraining] = useState<TrainingDetails | null>(
    initialTraining,
  );

  const [examination, setExamination] = useState<ExaminationDetails | null>(
    initialExaminationData?.examination ?? null,
  );

  const [languages, setLanguages] = useState<ExamLanguage[]>(
    initialExaminationData?.examLanguages ?? [],
  );

  const [centers, setCenters] = useState<ExamCenter[]>(
    initialExaminationData?.examCenters ?? [],
  );

  const [applicationId, setApplicationId] = useState(
    initialExaminationData?.applicationId ?? 0,
  );

  const [applicationNumber, setApplicationNumber] = useState(
    initialExaminationData?.applicationNumber ?? "",
  );

  const [requestSubmitted, setRequestSubmitted] = useState(
    initialExaminationData?.requestSubmitted === true,
  );

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showExamModal, setShowExamModal] = useState(false);

  const [form, setForm] = useState<ExaminationForm>(initialForm);

  const [error, setError] = useState(initialError);
  const [formError, setFormError] = useState("");

  const dateRange = useMemo(() => getExamDateRange(), []);

  const isTrainingComplete = training?.trainingComplete === true;

  const isResultDeclared =
    examination?.examMarks !== null && examination?.examMarks !== undefined;

  const fetchExaminationData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [trainingResponse, examResponse] = await Promise.all([
        apiFetchClient<ApiResponse<TrainingApiData>>(
          "/sp-applications/sp/training",
          { method: "GET" },
        ),
        apiFetchClient<ApiResponse<ExaminationPageData>>(
          "/sp-applications/sp/examination",
          { method: "GET" },
        ),
      ]);

      if (!trainingResponse?.success || !trainingResponse.data) {
        throw new Error(
          trainingResponse?.message || "Unable to get training details.",
        );
      }

      if (!examResponse?.success || !examResponse.data) {
        throw new Error(
          examResponse?.message || "Unable to get examination details.",
        );
      }

      const trainingData = trainingResponse.data;
      const examData = examResponse.data;

      setTraining(trainingData.training ?? null);

      setApplicationNumber(examData.applicationNumber ?? "");
      setApplicationId(examData.applicationId);

      setExamination(examData.examination ?? null);
      setLanguages(examData.examLanguages ?? []);
      setCenters(examData.examCenters ?? []);

      setRequestSubmitted(examData.requestSubmitted === true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load examination details.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const openExamRequest = () => {
    setForm({
      ...initialForm,
      spLanguageId: examination?.spLanguageId
        ? String(examination.spLanguageId)
        : "",
      preferredLocation: examination?.preferredLocation ?? "",
      paymentMode: examination?.paymentMode ?? "",
      spRemarks: examination?.spRemarks ?? "",
      applicationId,
      applicationNumber,
    });

    setFormError("");
    setShowExamModal(true);
  };

  const handleSubmitRequest = async () => {
    if (submitting) return;

    setFormError("");

    if (!form.spLanguageId) {
      setFormError("Please select examination languages.");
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
      setFormError("Please select your preferred examination center.");
      return;
    }

    if (!form.paymentMode) {
      setFormError("Please select a payment mode.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiFetchClient<ApiResponse<null>>(
        "/sp-applications/sp/examination/request",
        {
          method: "POST",
          body: form,
        },
      );

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to submit examination request.",
        );
      }

      setShowExamModal(false);

      await fetchExaminationData();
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

  const updateForm = <K extends keyof ExaminationForm>(
    key: K,
    value: ExaminationForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading examination details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 font-semibold text-red-700">
          <CircleAlert className="h-5 w-5" />
          Unable to load examination details
        </div>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={fetchExaminationData}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const examStatus = examination?.examStatus;

  const examScheduled = Boolean(
    examination?.examAppearedDate ||
    examination?.examinationBatchNo ||
    examination?.batchId,
  );

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Examination</h1>

        <p className="mt-1 text-sm text-muted">
          View your examination schedule, center and result details.
        </p>
      </div>

      {/* Examination Status Banner */}
      <div className="overflow-hidden rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-blue-50">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-indigo-100 p-3">
              <GraduationCap className="h-7 w-7 text-indigo-700" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Examination Overview
              </p>

              <h2 className="mt-1 text-lg font-bold text-indigo-900">
                {isResultDeclared
                  ? "Examination Result Declared"
                  : examScheduled
                    ? "Examination Scheduled"
                    : requestSubmitted
                      ? "Examination Request Submitted"
                      : "Examination"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isResultDeclared
                  ? "Your examination result is now available."
                  : examScheduled
                    ? "Your examination schedule is available below."
                    : requestSubmitted
                      ? "Your examination request is being processed."
                      : isTrainingComplete
                        ? "You are eligible to submit your examination request."
                        : "Complete your training to become eligible for examination registration."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-white px-5 py-4 shadow-sm">
            <div className="rounded-lg bg-indigo-100 p-2.5">
              <ClipboardList className="h-6 w-6 text-indigo-700" />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Examination Status
              </p>

              <p className="mt-1 text-lg font-bold text-indigo-900">
                {isResultDeclared
                  ? "RESULT DECLARED"
                  : getExamStatusLabel(examStatus)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Training Eligibility */}
      {!isTrainingComplete && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <div>
            <h3 className="font-semibold text-amber-900">
              Training Completion Required
            </h3>

            <p className="mt-1 text-sm text-amber-800">
              You can submit your examination request after completing the
              required training.
            </p>

            <p className="mt-2 text-sm text-amber-800">
              Current training status:{" "}
              <strong>
                {training?.trainingStatus?.replace(/_/g, " ") || "NOT STARTED"}
              </strong>
            </p>
          </div>
        </div>
      )}

      {/* Examination Request */}
      {isTrainingComplete &&
        !requestSubmitted &&
        !examScheduled &&
        !isResultDeclared && (
          <div className="flex flex-col gap-4 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3">
                <CheckCircle2 className="h-7 w-7 text-emerald-700" />
              </div>

              <div>
                <h3 className="font-semibold text-emerald-900">
                  Training Completed
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  You are eligible to request your examination.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openExamRequest}
              disabled={!examination?.urn}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Request Examination
            </button>
          </div>
        )}

      {/* Request Submitted */}
      {requestSubmitted && !examScheduled && !isResultDeclared && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <CheckCircle2 className="h-6 w-6 text-blue-700" />

          <div>
            <h3 className="font-semibold text-blue-900">
              Examination Request Submitted
            </h3>

            <p className="mt-1 text-sm text-blue-800">
              Your examination request has been submitted successfully. Please
              wait for further examination schedule updates.
            </p>
          </div>
        </div>
      )}

      {/* Exam Schedule */}
      {examScheduled && (
        <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-blue-50" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-muted">
                Examination Date
              </p>

              <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                {formatDate(examination?.examAppearedDate)}
              </h2>

              <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                <Clock3 className="h-4 w-4 text-blue-600" />
                Examination schedule
              </div>
            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50">
              <CalendarDays className="h-10 w-10 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Examination Information */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <ClipboardList className="h-5 w-5 text-blue-600" />

          <h2 className="font-semibold text-foreground">
            Examination Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-muted">
              <Hash className="h-4 w-4" />
              <p className="text-sm">URN Number</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {examination?.urn || "—"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted">
              <MapPin className="h-4 w-4" />
              <p className="text-sm">Examination Center</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {examination?.preferredLocation || "Not allotted"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted">
              <Languages className="h-4 w-4" />
              <p className="text-sm">Preferred Language</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {languages.find(
                (item) => item.id === examination?.preferredLanguageId,
              )?.language || "—"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted">
              <Languages className="h-4 w-4" />
              <p className="text-sm">Examination Language</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {languages.find((item) => item.id === examination?.spLanguageId)
                ?.language || "—"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted">
              <Hash className="h-4 w-4" />
              <p className="text-sm">Exam Batch ID</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {examination?.batchId || examination?.examinationBatchNo || "—"}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted">
              <FileText className="h-4 w-4" />
              <p className="text-sm">Enrollment Number</p>
            </div>

            <p className="mt-2 font-semibold text-foreground">
              {examination?.examEnrollmentNo || "—"}
            </p>
          </div>
        </div>

        {/* Preferred Dates */}
        {(examination?.examDate1 ||
          examination?.examDate2 ||
          examination?.examDate3) && (
          <div className="border-t border-border px-5 py-4">
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Preferred Examination Dates
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((number) => {
                const date = [
                  examination?.examDate1,
                  examination?.examDate2,
                  examination?.examDate3,
                ][number - 1];

                return (
                  <div key={number}>
                    <p className="text-sm text-muted">Preference {number}</p>

                    <p className="mt-1 font-semibold text-foreground">
                      {formatDate(date)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Examination Result */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Award className="h-5 w-5 text-amber-600" />

          <h2 className="font-semibold text-foreground">Examination Result</h2>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">
              Marks Obtained
            </p>

            <p className="mt-1 text-sm text-muted">
              {isResultDeclared
                ? "Your examination result has been declared."
                : "Your examination result has not been declared yet."}
            </p>

            {examination?.examResult && (
              <p className="mt-2 text-sm font-semibold text-foreground">
                Result: {examination.examResult}
              </p>
            )}

            {examination?.examResultDate && (
              <p className="mt-1 text-xs text-muted">
                Declared on: {formatDate(examination.examResultDate)}
              </p>
            )}
          </div>

          {isResultDeclared ? (
            <div className="rounded-xl bg-emerald-50 px-5 py-3 text-center">
              <p className="text-2xl font-bold text-emerald-700">
                {examination?.examMarks}
              </p>

              <p className="text-sm text-emerald-600">Marks</p>
            </div>
          ) : (
            <span className="w-fit rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
              Result Awaited
            </span>
          )}
        </div>
      </div>

      {/* Examination Request Modal */}
      <CommonModal
        open={showExamModal}
        onClose={() => setShowExamModal(false)}
        title="Examination Request"
        description="Provide your examination preferences and submit your request."
        icon={<GraduationCap size={30} />}
        maxWidth="max-w-3xl"
        contentClassName="max-h-[65vh] overflow-y-auto"
        closeDisabled={submitting}
        showCloseButton
        buttons={[
          {
            label: "Cancel",
            variant: "secondary",
            onClick: () => setShowExamModal(false),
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* URN */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                URN Number
              </label>

              <input
                type="text"
                value={examination?.urn ?? ""}
                readOnly
                className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2.5 text-sm text-gray-600"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Examination Language <span className="text-red-500">*</span>
              </label>

              <select
                value={form.spLanguageId}
                onChange={(e) => updateForm("spLanguageId", e.target.value)}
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

          {/* Date Window */}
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

          {/* Preferred Dates */}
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
                  onChange={(e) => updateForm(key, e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Examination Center */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Preferred Examination Center{" "}
                <span className="text-red-500">*</span>
              </label>

              <select
                value={form.preferredLocation}
                onChange={(e) =>
                  updateForm("preferredLocation", e.target.value)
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

            {/* Payment Mode */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Payment Mode <span className="text-red-500">*</span>
              </label>

              <select
                value={form.paymentMode}
                onChange={(e) => updateForm("paymentMode", e.target.value)}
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
              onChange={(e) => updateForm("spRemarks", e.target.value)}
              placeholder="Enter remarks, if any..."
              className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {form.spRemarks.length}/220
            </p>
          </div>

          {/* Form Error */}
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
