"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  Upload,
  FileSpreadsheet,
  X,
  Users,
  Landmark,
  GitBranch,
  UserCheck,
  UserX,
  Clock,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";

type SPEmployee = {
  id: number;
  employeeId: string | null;
  employeeName: string | null;
  mobileNo: string | null;
  email: string;
  bankName: string;
  branchCode: string | null;
  branchName: string | null;
  isActive: boolean;
  spStatus: number;
  spStatusLabel: string;
};

type SPStatistics = {
  totalSPs: number;
  activeSPs: number;
  transferredSPs: number;
  retiredSPs: number;
  inactiveSPs: number;
  resignedSPs: number;
};

type SPMasterClientProps = {
  initialStatistics: SPStatistics | null;
  initialStatsError: string;
};

const statistics = [
  {
    label: "Total SPs",
    key: "totalSPs",
    description: "Registered employees",
    icon: Users,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    label: "Active SPs",
    key: "activeSPs",
    description: "Currently active",
    icon: UserCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    label: "Transferred",
    key: "transferredSPs",
    description: "Transferred employees",
    icon: Users,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    label: "Retired",
    key: "retiredSPs",
    description: "Retired employees",
    icon: UserX,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    label: "Inactive",
    key: "inactiveSPs",
    description: "Inactive employees",
    icon: UserX,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    label: "Resigned",
    key: "resignedSPs",
    description: "Resigned employees",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
] satisfies {
  label: string;
  key: keyof SPStatistics;
  description: string;
  icon: typeof Users;
  color: string;
  bg: string;
}[];

export default function SPMasterClient({
  initialStatistics,
  initialStatsError,
}: SPMasterClientProps) {
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const [branchStats, setBranchStats] = useState<SPStatistics | null>(
  initialStatistics,
);
const [employees, setEmployees] = useState<SPEmployee[]>([]);
const [isLoadingStats, setIsLoadingStats] = useState(false);
const [isSearching, setIsSearching] = useState(false);
const [statsError, setStatsError] = useState(initialStatsError);
const [searchError, setSearchError] = useState("");

  const fetchStatistics = useCallback(async () => {
    try {
      setIsLoadingStats(true);
      setStatsError("");

      const response = await apiFetchClient<ApiResponse<SPStatistics>>(
        "/rrb-users/statistics",
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || "Failed to get SP statistics.");
      }

      setBranchStats(response.data);
    } catch (error) {
      setStatsError(
        error instanceof Error ? error.message : "Unable to get statistics.",
      );
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  // Employee search with 300ms debounce
  useEffect(() => {
    const query = search.trim();

    if (!query) {
      setEmployees([]);
      setSearchError("");
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        setSearchError("");

        const response = await apiFetchClient<ApiResponse<SPEmployee[]>>(
          `/rrb-users/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.success || !response.data) {
          throw new Error(response.message || "Failed to search employees.");
        }

        setEmployees(response.data);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setSearchError(error.message);
          setEmployees([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const handleFileChange = (file?: File) => {
    setFileError("");
    setUploadMessage("");

    if (!file) return;

    const validExtensions = [".xlsx", ".xls"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!validExtensions.includes(extension)) {
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setFileError("Please select a valid Excel file (.xlsx or .xls).");
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setFileError("Please select an Excel file first.");
      return;
    }

    setIsUploading(true);
    setFileError("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await apiFetchClient<ApiResponse<null>>(
        "/rrb-users/upload/users",
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Excel upload failed.");
      }

      setUploadMessage(response.message || "File uploaded successfully.");

      await fetchStatistics();

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setFileError(
        error instanceof Error
          ? error.message
          : "Something went wrong while uploading.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          RRB Employee Master
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View employee statistics, search SP details and manage master data.
        </p>
      </div>

      {/* Statistics + Upload */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,4fr)_minmax(220px,1fr)]">
        {/* Statistics - 80% */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      {isLoadingStats
                        ? "..."
                        : (branchStats?.[stat.key] ?? "—")}
                    </p>
                  </div>

                  <div className={`rounded-lg p-2 ${stat.bg}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>

                <p className="mt-2 text-xs text-gray-400">{stat.description}</p>
              </div>
            );
          })}
        </div>
        {statsError && (
          <p className="col-span-full mt-2 text-sm text-red-600">
            {statsError}
          </p>
        )}

        {/* Excel Upload - 20% */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-50 p-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                RRB SP Master Upload
              </h2>
              <p className="text-xs text-gray-500">Excel file</p>
            </div>
          </div>

          {!selectedFile && (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-3 py-5 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
              >
                <div className="rounded-full bg-white p-3 shadow-sm">
                  <Upload className="h-6 w-6 text-blue-600" />
                </div>
                <p className="mt-3 text-sm font-semibold text-gray-700">
                  Choose Excel file
                </p>
                <p className="mt-1 text-xs text-gray-400">.xlsx or .xls</p>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(event) => handleFileChange(event.target.files?.[0])}
              />
            </>
          )}

          {selectedFile && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2">
              <FileSpreadsheet className="h-5 w-5 shrink-0 text-emerald-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-gray-800">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="rounded p-1 text-gray-400 hover:bg-white hover:text-red-500"
                aria-label="Remove selected file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {selectedFile && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={isUploading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {isUploading ? "Uploading..." : "Upload RRB SP Master"}
            </button>
          )}

          {fileError && (
            <p className="mt-2 text-xs text-red-600">{fileError}</p>
          )}

          {uploadMessage && (
            <p className="mt-2 text-xs font-medium text-emerald-600">
              {uploadMessage}
            </p>
          )}
        </div>
      </div>

      {/* Search section */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-900">Search SP Details</h2>
          <p className="mt-1 text-sm text-gray-500">
            Search employees by name or mobile number.
          </p>
        </div>

        <div className="relative max-w-2xl">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Enter employee name or mobile number..."
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-10 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-4">
          {!search.trim() ? (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-lg bg-gray-50 px-4 py-8 text-center">
              <div className="rounded-full bg-white p-4 shadow-sm">
                <Search className="h-7 w-7 text-gray-400" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-700">
                Search for an SP employee
              </p>
              <p className="mt-1 max-w-md text-xs text-gray-400">
                Enter an employee name or mobile number to view matching
                employee details. No employee records are displayed by default.
              </p>
            </div>
          ) : isSearching ? (
            <div className="py-8 text-center text-sm text-gray-500">
              Searching employees...
            </div>
          ) : searchError ? (
            <div className="py-8 text-center text-sm text-red-600">
              {searchError}
            </div>
          ) : employees.length === 0 ? (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-lg bg-gray-50 px-4 py-8 text-center">
              <Users className="h-8 w-8 text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-700">
                No employees found
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Try searching with a different name or mobile number.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">
                  Search results
                </p>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {employees.length} of maximum 5
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                          {employee?.employeeName
                            ?.split(" ")
                            ?.map((part) => part[0])
                            ?.slice(0, 2)
                            ?.join("")
                            ?.toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900">
                            {employee.employeeName || "Name not available"}
                          </h3>
                          <p className="text-xs text-gray-500">
                            SP ID: {employee.id}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Portal Access:{" "}
                            {employee.isActive ? "Enabled" : "Disabled"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          employee.spStatus === 1
                            ? "bg-emerald-50 text-emerald-700"
                            : employee.spStatus === 2
                              ? "bg-blue-50 text-blue-700"
                              : employee.spStatus === 3
                                ? "bg-orange-50 text-orange-700"
                                : employee.spStatus === 4
                                  ? "bg-rose-50 text-rose-700"
                                  : employee.spStatus === 5
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {employee.spStatusLabel}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                        <span>
                          {employee.mobileNo || "Mobile not available"}
                        </span>
                      </div>

                      <div className="flex min-w-0 items-center gap-2 text-sm text-gray-600">
                        <Mail className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">{employee.email}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Landmark className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">{employee.bankName}</span>
                      </div>

                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                        <span>
                          {employee.branchName || "Branch not assigned"}
                          {employee.branchCode
                            ? ` (${employee.branchCode})`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-400">
                Showing up to 5 matching employees.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
