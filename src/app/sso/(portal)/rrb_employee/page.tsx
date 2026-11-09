"use client";

import { useMemo, useRef, useState } from "react";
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

type SPEmployee = {
  id: number;
  employeeName: string;
  mobileNo: string;
  email: string;
  bankName: string;
  branchCode: string;
  branchName: string;
  isActive: boolean;
};

const sampleData: SPEmployee[] = [
  {
    id: 1,
    employeeName: "Rahul Sharma",
    mobileNo: "9876543210",
    email: "rahul.sharma@bank.com",
    bankName: "Maharashtra Gramin Bank",
    branchCode: "MGB001",
    branchName: "Mumbai Main Branch",
    isActive: true,
  },
  {
    id: 2,
    employeeName: "Amit Patil",
    mobileNo: "9876543211",
    email: "amit.patil@bank.com",
    bankName: "Maharashtra Gramin Bank",
    branchCode: "MGB002",
    branchName: "Pune Branch",
    isActive: true,
  },
  {
    id: 3,
    employeeName: "Priya Deshmukh",
    mobileNo: "9876543212",
    email: "priya.d@bank.com",
    bankName: "Vidharbha Konkan Gramin Bank",
    branchCode: "VKGB001",
    branchName: "Nagpur Branch",
    isActive: false,
  },
  {
    id: 4,
    employeeName: "Suresh Kumar",
    mobileNo: "9876543213",
    email: "suresh.k@bank.com",
    bankName: "Maharashtra Gramin Bank",
    branchCode: "MGB003",
    branchName: "Nashik Branch",
    isActive: true,
  },
  {
    id: 5,
    employeeName: "Neha Joshi",
    mobileNo: "9876543214",
    email: "neha.j@bank.com",
    bankName: "Vidharbha Konkan Gramin Bank",
    branchCode: "VKGB002",
    branchName: "Amravati Branch",
    isActive: true,
  },
  {
    id: 6,
    employeeName: "Vijay More",
    mobileNo: "9876543215",
    email: "vijay.more@bank.com",
    bankName: "Maharashtra Gramin Bank",
    branchCode: "MGB004",
    branchName: "Thane Branch",
    isActive: true,
  },
];

const statistics = [
  {
    label: "Total SPs",
    value: "—",
    description: "Registered employees",
    icon: Users,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    label: "RRB Banks",
    value: "—",
    description: "Registered banks",
    icon: Landmark,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    label: "Total Branches",
    value: "—",
    description: "Across all banks",
    icon: GitBranch,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    label: "Active SPs",
    value: "—",
    description: "Currently active",
    icon: UserCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    label: "Inactive SPs",
    value: "—",
    description: "Currently inactive",
    icon: UserX,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    label: "Pending",
    value: "—",
    description: "Awaiting activation",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
];

export default function SPMasterPage() {
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    return sampleData
      .filter(
        (employee) =>
          employee.employeeName.toLowerCase().includes(query) ||
          employee.mobileNo.includes(query),
      )
      .slice(0, 5);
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

      const response = await fetch(
       `${process.env.NEXT_PUBLIC_API_URL}/rrb-users/upload/users`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Excel upload failed.");
      }

      setUploadMessage(result.message || "File uploaded successfully.");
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
          SP Master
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
                      {stat.value}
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

        {/* Excel Upload - 20% */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-50 p-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">SP Master Upload</h2>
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
              {isUploading ? "Uploading..." : "Upload SP Master"}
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
          ) : filteredEmployees.length === 0 ? (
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
                  {filteredEmployees.length} of maximum 5
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {filteredEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                          {employee.employeeName
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900">
                            {employee.employeeName}
                          </h3>
                          <p className="text-xs text-gray-500">
                            SP ID: {employee.id}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          employee.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {employee.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 shrink-0 text-gray-400" />
                        <span>{employee.mobileNo}</span>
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
                          {employee.branchName} ({employee.branchCode})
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
