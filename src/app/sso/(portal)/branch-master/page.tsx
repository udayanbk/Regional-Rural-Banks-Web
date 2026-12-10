"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import {
  Search,
  Upload,
  FileSpreadsheet,
  X,
  Landmark,
  GitBranch,
  Network,
  MapPin,
  CircleDot,
  UserCheck,
  UserX,
} from "lucide-react";

type Branch = {
  id: number;
  branchCode: string;
  branchName: string;
  bankName: string;
  network: string | null;
  zone: string | null;
  region: string | null;
  circle: string | null;
  sbigBranchId: number | null;
  isActive: boolean;
};

type BranchStatistics = {
  totalBranches: number;
  totalBanks: number;
  totalNetworks: number;
  totalZones: number;
  activeBranches: number;
  inactiveBranches: number;
};

const statistics = [
  {
    key: "totalBranches",
    label: "Total Branches",
    description: "Registered branches",
    icon: GitBranch,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    key: "totalBanks",
    label: "RRB Banks",
    description: "Registered banks",
    icon: Landmark,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    key: "totalNetworks",
    label: "Networks",
    description: "Available networks",
    icon: Network,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    key: "totalZones",
    label: "Zones",
    description: "Total zones",
    icon: MapPin,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    key: "activeBranches",
    label: "Active Branches",
    description: "Currently active",
    icon: UserCheck,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    key: "inactiveBranches",
    label: "Inactive Branches",
    description: "Currently inactive",
    icon: UserX,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
] satisfies {
  key: keyof BranchStatistics;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}[];

export default function BranchMasterPage() {
  const [branchStats, setBranchStats] = useState<BranchStatistics | null>(null);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [statsError, setStatsError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchStatistics = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/branch-master/statistics`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Failed to load branch statistics.");
        }

        const result: BranchStatistics = await response.json();
        setBranchStats(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatsError(
            error instanceof Error
              ? error.message
              : "Failed to load statistics.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingStats(false);
        }
      }
    };

    fetchStatistics();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const query = search.trim();

    if (!query) {
      setBranches([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsSearching(true);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/branch-master/search?q=${encodeURIComponent(query)}`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Failed to search branches.");
        }

        const result: Branch[] = await response.json();
        setBranches(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setBranches([]);
          console.error("Branch search failed:", error);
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

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (![".xlsx", ".xls"].includes(extension)) {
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

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/branch-master/upload`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join(", ")
          : result.message;

        throw new Error(message || "Branch Master upload failed.");
      }

      setUploadMessage(
        result.message || "Branch Master file uploaded successfully.",
      );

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
    setUploadMessage("");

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
          Branch Master
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View branch statistics, search branch details and manage branch data.
        </p>
      </div>

      {/* Statistics + Upload */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,4fr)_minmax(220px,1fr)]">
        {/* Statistics */}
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
        {/* Statistics API error */}
        {statsError && (
          <p className="mt-3 text-sm text-red-600">{statsError}</p>
        )}
        {/* Excel Upload */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-50 p-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Branch Master Upload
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
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2">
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
              {isUploading ? "Uploading..." : "Upload Branch Master"}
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

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-900">Search Branch Details</h2>
          <p className="mt-1 text-sm text-gray-500">
            Search by branch name, branch code or bank name.
          </p>
        </div>

        <div className="relative max-w-2xl">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Enter branch name, branch code or bank name..."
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
          {isSearching ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Searching branches...
            </p>
          ) : !search.trim() ? (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-lg bg-gray-50 px-4 py-8 text-center">
              <div className="rounded-full bg-white p-4 shadow-sm">
                <Search className="h-7 w-7 text-gray-400" />
              </div>

              <p className="mt-3 text-sm font-medium text-gray-700">
                Search for a bank branch
              </p>

              <p className="mt-1 max-w-md text-xs text-gray-400">
                Enter a branch name, branch code or bank name to view matching
                branch details. No branch records are displayed by default.
              </p>
            </div>
          ) : branches.length === 0 ? (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-lg bg-gray-50 px-4 py-8 text-center">
              <GitBranch className="h-8 w-8 text-gray-300" />

              <p className="mt-3 text-sm font-medium text-gray-700">
                No branches found
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Try searching with a different branch name or code.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">
                  Search results
                </p>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {branches.length} of maximum 5
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                          <GitBranch className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900">
                            {branch.branchName}
                          </h3>
                          <p className="text-xs text-gray-500">
                            Branch Code: {branch.branchCode}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          branch.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {branch.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Landmark className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">{branch.bankName}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Network className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">
                          {branch.network || "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">
                          {branch.zone || "—"} / {branch.region || "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CircleDot className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">
                          {branch.sbigBranchId || "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                        <span className="truncate">{branch.circle || "—"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-400">
                Showing up to 5 matching branches.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
