"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Eye, History, Trash2, RotateCcw } from "lucide-react";

type SearchFilters = {
  applicationNumber: string;
  employeeId: string;
  status: string;
};

type SPApplication = {
  id: number;
  applicationNumber: string;
  candidateName: string;
  employeeId: string;
  urnNo: string | null;
  remarks: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type ApplicationsResponse = {
  message: string;
  data: SPApplication[];
  total: number;
  userRole: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";

const initialFilters: SearchFilters = {
  applicationNumber: "",
  employeeId: "",
  status: "",
};

// const statusOptions = [
//   { value: "", label: "All Statuses" },
//   { value: "SUBMITTED", label: "Submitted" },
//   { value: "APPROVED", label: "Approved" },
// ];

export default function SPApplicationsPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState("");
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [applications, setApplications] = useState<SPApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const statusOptions =
    userRole === "LICENSING_EXECUTIVE"
      ? [
          { value: "", label: "All Statuses" },
          { value: "SUBMITTED", label: "Submitted" },
          { value: "APPROVED", label: "Approved" },
        ]
      : [
          { value: "", label: "All Statuses" },
          { value: "DISCREPANCY", label: "Discrepancy" },
        ];

  const fetchApplications = useCallback(
    async (activeFilters: SearchFilters) => {
      try {
        setIsLoading(true);
        setApiError("");

        const params = new URLSearchParams();

        if (activeFilters.applicationNumber.trim()) {
          params.set(
            "applicationNumber",
            activeFilters.applicationNumber.trim(),
          );
        }

        if (activeFilters.employeeId.trim()) {
          params.set("employeeId", activeFilters.employeeId.trim());
        }

        if (activeFilters.status) {
          params.set("status", activeFilters.status);
        }

        const queryString = params.toString();

        const response = await fetch(
          `${API_BASE_URL}/sp-applications${queryString ? `?${queryString}` : ""}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to retrieve SP applications.",
          );
        }

        const responseData = result as ApplicationsResponse;

        setApplications(responseData.data ?? []);
        setTotal(responseData.total ?? 0);
        setUserRole(responseData.userRole ?? "");
      } catch (error) {
        setApplications([]);
        setTotal(0);
        setApiError(
          error instanceof Error
            ? error.message
            : "Something went wrong while retrieving applications.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void fetchApplications(initialFilters);
  }, [fetchApplications]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void fetchApplications(filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    void fetchApplications(initialFilters);
  };

  const updateFilter = (field: keyof SearchFilters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleView = (applicationId: number) => {
    router.push(`/sso/sp-applications/${applicationId}`);
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return "bg-blue-100 text-blue-700";

      case "APPROVED":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-base font-semibold">Search Applications</h3>

        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Application Number */}
            <div>
              <label
                htmlFor="applicationNumber"
                className="mb-1.5 block text-sm font-medium"
              >
                Application Number
              </label>

              <input
                id="applicationNumber"
                type="text"
                placeholder="Enter application number"
                value={filters.applicationNumber}
                onChange={(event) =>
                  updateFilter("applicationNumber", event.target.value)
                }
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Employee ID */}
            <div>
              <label
                htmlFor="employeeId"
                className="mb-1.5 block text-sm font-medium"
              >
                RRB Employee ID
              </label>

              <input
                id="employeeId"
                type="text"
                placeholder="Enter employee ID"
                value={filters.employeeId}
                onChange={(event) =>
                  updateFilter("employeeId", event.target.value)
                }
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium"
              >
                Application Status
              </label>

              <select
                id="status"
                value={filters.status}
                onChange={(event) => updateFilter("status", event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Actions */}
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Search size={16} />
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Applications Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-2 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Application List</h3>
            <p className="mt-1 text-xs text-muted">
              {userRole === "LICENSING_EXECUTIVE"
                ? "Submitted and approved SP applications"
                : "SP applications requiring discrepancy correction"}
            </p>
          </div>

          <span className="text-sm font-medium text-muted">
            Total Applications: {total}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b border-border">
                <th className="px-5 py-4 font-semibold">Candidate</th>
                <th className="px-5 py-4 font-semibold">Employee ID</th>
                <th className="px-5 py-4 font-semibold">URN No</th>
                <th className="px-5 py-4 font-semibold">Remarks</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted">
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                      Loading applications...
                    </div>
                  </td>
                </tr>
              ) : apiError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <p className="font-medium text-red-600">
                      Unable to load applications
                    </p>
                    <p className="mt-2 text-xs text-muted">{apiError}</p>

                    <button
                      type="button"
                      onClick={() => void fetchApplications(filters)}
                      className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 rounded-full bg-muted p-3">
                        <Search size={23} className="text-muted-foreground" />
                      </div>

                      <p className="font-medium text-foreground">
                        No applications found
                      </p>

                      <p className="mt-1 max-w-md text-xs text-muted">
                        No applications match the selected search criteria.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((application) => (
                  <tr
                    key={application.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">
                        {application.candidateName}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {application.applicationNumber}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {application.employeeId || "-"}
                    </td>

                    <td className="px-5 py-4">{application.urnNo || "-"}</td>

                    <td className="px-5 py-4">{application.remarks || "-"}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(application.status)}`}
                      >
                        {application.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          title="View Application"
                          onClick={() => handleView(application.id)}
                          className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Application Logs (Coming soon)"
                          disabled
                          className="cursor-not-allowed rounded-md p-1.5 text-gray-400 opacity-50"
                        >
                          <History size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete Application (Coming soon)"
                          disabled
                          className="cursor-not-allowed rounded-md p-1.5 text-gray-400 opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
