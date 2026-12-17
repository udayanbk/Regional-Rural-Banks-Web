"use client";

import { useRef, useState } from "react";
import {
  UploadCloud,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Database,
  ClipboardList,
  GraduationCap,
  FileCheck,
  RefreshCw,
  CalendarDays,
} from "lucide-react";
import { appUrl } from "@/lib/app-url";
import { apiFetchClient } from "@/lib/api-client";

type UploadItem = {
  key: string;
  title: string;
  description: string;
  endpoint: string;
  icon: React.ElementType;
};

type ReportItem = {
  key: string;
  title: string;
  description: string;
  endpoint: string;
  icon: React.ElementType;
  staticFile?: string;
};

const uploads: UploadItem[] = [
  {
    key: "bulk-urn",
    title: "Bulk Update URN",
    description: "Update SP URN whose sp form is submitted and approved.",
    endpoint: "bulk-urn",
    icon: Database,
  },
  {
    key: "bulk-batch",
    title: "Bulk Update Batch IDs",
    description: "Update SP exam Batch IDs whose exam request is sumbitted.",
    endpoint: "bulk-batch",
    icon: FileCheck,
  },
  {
    key: "iii-status",
    title: "SP III Status Dump",
    description: "Upload the latest SP III status dump.",
    endpoint: "iii-status",
    icon: ClipboardList,
  },
  {
    key: "cor",
    title: "COR Dump",
    description: "Upload the COR data file.",
    endpoint: "cor",
    icon: FileSpreadsheet,
  },
  {
    key: "fresh-training",
    title: "Fresh Training Report",
    description: "Upload the fresh training report.",
    endpoint: "fresh-training",
    icon: GraduationCap,
  },
  {
    key: "renewal-training",
    title: "Renewal Training Report",
    description: "Upload the renewal training report.",
    endpoint: "renewal-training",
    icon: RefreshCw,
  },
  {
    key: "exam-centers",
    title: "SP Exam Centers Update",
    description: "Upload the SP exam center update file.",
    endpoint: "exam-centers-update",
    icon: FileCheck,
  },
];

const reports: ReportItem[] = [
  {
    key: "urn-reference",
    title: "Reference Format – Bulk Update URN",
    description: "Download the standard URN reference format.",
    endpoint: "urn-reference",
    icon: FileSpreadsheet,
    staticFile: appUrl("/downloads/URN_Generation_Request_Format.xlsx"),
  },
  {
    key: "exam-bulk-reference",
    title: "Reference Format - Bulk Exam Request",
    description: "Download the standard URN reference format.",
    endpoint: "exam-bulk-reference",
    icon: FileSpreadsheet,
    staticFile: appUrl("/downloads/Exam_Bulk_Request_Format.xlsx"),
  },
  {
    key: "pending-batch",
    title: "Pending Batch ID Report",
    description: "SP submitted exam request and waiting for Batch ID update",
    endpoint: "pending-batch-export",
    icon: FileSpreadsheet,
  },
  {
    key: "iii-summary",
    title: "III Update Summary",
    description: "Summary of III status updates.",
    endpoint: "iii-summary",
    icon: ClipboardList,
  },
  {
    key: "approved-cases",
    title: "Approved OK Cases",
    description: "Download approved and OK application details.",
    endpoint: "approved-cases",
    icon: FileCheck,
  },
  {
    key: "discrepancy",
    title: "Discrepancy Report",
    description: "Download cases with discrepancies.",
    endpoint: "discrepancy",
    icon: AlertCircle,
  },
  {
    key: "daily-dump",
    title: "Daily Dump",
    description: "Download the daily data dump.",
    endpoint: "daily-dump",
    icon: CalendarDays,
  },
  {
    key: "sp-milestones",
    title: "SP Milestones Report",
    description: "Download SP application milestone details.",
    endpoint: "sp-milestones",
    icon: FileText,
  },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SsoDataReportsPage() {
  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [messages, setMessages] = useState<
    Record<string, { type: "success" | "error"; text: string }>
  >({});

  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const setMessage = (key: string, type: "success" | "error", text: string) => {
    setMessages((prev) => ({ ...prev, [key]: { type, text } }));
  };

  const handleFileChange = (key: string, file?: File) => {
    setMessages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    if (!file) return;

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (![".xlsx", ".xls", ".csv"].includes(extension)) {
      setMessage(key, "error", "Please select an Excel or CSV file.");
      return;
    }

    setSelectedFiles((prev) => ({ ...prev, [key]: file }));
  };

  const removeFile = (key: string) => {
    setSelectedFiles((prev) => ({ ...prev, [key]: null }));
    setMessages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    if (fileRefs.current[key]) {
      fileRefs.current[key]!.value = "";
    }
  };

  const handleUpload = async (item: UploadItem) => {
    const file = selectedFiles[item.key];

    if (!file) {
      setMessages((prev) => ({
        ...prev,
        [item.key]: {
          type: "error",
          text: "Please select a file first.",
        },
      }));
      return;
    }

    setUploading(item.key);
    setMessages((prev) => {
      const next = { ...prev };
      delete next[item.key];
      return next;
    });

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API_URL}/sso-data/uploads/${item.endpoint}`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Upload failed.");
      }

      setMessage(item.key, "success", result.message || "Upload successful.");
      setSelectedFiles((prev) => ({ ...prev, [item.key]: null }));

      if (fileRefs.current[item.key]) {
        fileRefs.current[item.key]!.value = "";
      }
    } catch (error) {
      setMessage(
        item.key,
        "error",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUploading(null);
    }
  };

  const handleDownload = async (item: ReportItem) => {
    setDownloading(item.key);

    setMessages((prev) => {
      const next = { ...prev };
      delete next[item.key];
      return next;
    });

    try {
      // Static reference file.
      if (item.staticFile) {
        const link = document.createElement("a");
        link.href = item.staticFile;
        link.download = "";
        document.body.appendChild(link);
        link.click();
        link.remove();

        setMessage(item.key, "success", "File downloaded successfully.");
        return;
      }

      // Dynamic report download using shared API client.
      const blob = await apiFetchClient<Blob>(
        `/sso-data/reports/${item.endpoint}`,
        {
          method: "GET",
          responseType: "blob",
        },
      );

      if (!blob.size) {
        throw new Error("The generated report is empty.");
      }

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `RRB_${item.key}_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      setMessage(item.key, "success", "Report downloaded successfully.");
    } catch (error) {
      setMessage(
        item.key,
        "error",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setDownloading(null);
    }
  };

  const formatFileSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Page heading */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3">
            <FileSpreadsheet className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              SSO Data & Reports
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage data uploads and download operational reports.
            </p>
          </div>
        </div>
      </div>

      {/* Two vertical sections */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        {/* LEFT: UPLOAD DATA */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-blue-700 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white/15 p-2 ring-1 ring-white/20">
                <UploadCloud className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">Upload Data</h2>
                <p className="text-xs text-blue-100">
                  Upload Excel or CSV files
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-bold text-white">
              06
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {uploads.map((item, index) => {
              const Icon = item.icon;
              const file = selectedFiles[item.key];
              const message = messages[item.key];
              const isBusy = uploading === item.key;

              return (
                <div
                  key={item.key}
                  className={`px-4 py-3 transition-colors ${
                    index % 2 === 0 ? "bg-blue-200/40" : "bg-white"
                  } hover:bg-emerald-100/40`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                      <Icon className="h-4 w-4 text-gray-600" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-gray-800">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <input
                    ref={(element) => {
                      fileRefs.current[item.key] = element;
                    }}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    onChange={(event) =>
                      handleFileChange(item.key, event.target.files?.[0])
                    }
                  />

                  <div className="mt-3 flex items-center gap-2">
                    {file ? (
                      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-blue-100 bg-blue-50 px-2.5 py-2">
                        <FileSpreadsheet className="h-4 w-4 shrink-0 text-blue-600" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-gray-700">
                            {file.name}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(item.key)}
                          disabled={isBusy}
                          className="rounded p-1 text-gray-400 hover:bg-white hover:text-red-500"
                          aria-label="Remove file"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileRefs.current[item.key]?.click()}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-dashed border-blue-200 bg-white/70 px-3 py-2 text-left text-xs text-gray-600 transition hover:border-blue-400 hover:bg-blue-50"
                      >
                        <UploadCloud className="h-4 w-4 shrink-0 text-blue-500" />
                        <span>Choose file</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleUpload(item)}
                      disabled={uploading === item.key}
                      className="flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      Upload
                    </button>
                  </div>

                  {message && (
                    <p
                      className={`mt-2 flex items-center gap-1.5 text-xs ${
                        message.type === "success"
                          ? "text-emerald-600"
                          : "text-red-600"
                      }`}
                    >
                      {message.type === "success" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      {message.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT: DOWNLOAD REPORTS */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-emerald-700 bg-gradient-to-r from-emerald-700 via-teal-600 to-teal-500 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white/15 p-2 ring-1 ring-white/20">
                <Download className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white">Download Reports</h2>
                <p className="text-xs text-emerald-100">
                  Generate and download reports
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-bold text-white">
              06
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {reports.map((item, index) => {
              const Icon = item.icon;
              const message = messages[item.key];
              const isBusy = downloading === item.key;

              return (
                <div
                  key={item.key}
                  className={`flex items-center gap-3 px-4 py-4 transition-colors ${
                    index % 2 === 0 ? "bg-white" : "bg-emerald-100/40"
                  } hover:bg-blue-200/40`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                    <Icon className="h-4 w-4 text-emerald-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-800">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {item.description}
                    </p>

                    {message && (
                      <p
                        className={`mt-1 text-xs ${
                          message.type === "success"
                            ? "text-emerald-600"
                            : "text-red-600"
                        }`}
                      >
                        {message.text}
                      </p>
                    )}
                  </div>

                  {item.staticFile ? (
                    <a
                      href={item.staticFile}
                      download
                      className="flex shrink-0 items-center gap-1.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700 hover:shadow-md"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      disabled={downloading === item.key}
                      className="flex shrink-0 items-center gap-1.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloading === item.key ? "Downloading..." : "Download"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
