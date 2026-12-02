
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";

type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

type RRBRegistration = {
  id: number;
  bankId: number;
  branchId: number | null;
  userType: string;
  employeeId: string | null;
  employeeName: string | null;
  position: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  mobileNo: string | null;
  email: string;
  status: RegistrationStatus;
  rejectReason: string | null;
  approvedRejectDate: string | null;
  approvedRejectUserId: number | null;
  createdAt: string;
  updatedAt: string;
  bank: { bankName: string };
  branch: {
    branchCode: string;
    branchName: string;
  } | null;
};

type RegistrationsResponse = {
  data: RRBRegistration[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function RRBRegistrationsPage() {
  const [registrations, setRegistrations] = useState<RRBRegistration[]>([]);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [status, setStatus] = useState("PENDING");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [selectedRegistration, setSelectedRegistration] =
    useState<RRBRegistration | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const fetchRegistrations = useCallback(async () => {
    try {
      setIsLoading(true);
      setApiError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        search: activeSearch,
        status,
      });

      const response = await fetch(
        `${API_BASE_URL}/registrations/rrb?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to retrieve registrations.",
        );
      }

      const responseData = result as RegistrationsResponse;

      setRegistrations(responseData.data ?? []);
      setTotal(responseData.pagination?.total ?? 0);
      setTotalPages(responseData.pagination?.totalPages ?? 0);
    } catch (error) {
      setRegistrations([]);
      setTotal(0);
      setTotalPages(0);
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, activeSearch, status]);

  useEffect(() => {
    void fetchRegistrations();
  }, [fetchRegistrations]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setActiveSearch(search.trim());
  };

  const handleReset = () => {
    setSearch("");
    setActiveSearch("");
    setStatus("PENDING");
    setPage(1);
  };

  const handleView = async (id: number) => {
    try {
      setApiError("");

      const response = await fetch(
        `${API_BASE_URL}/registrations/rrb/${id}`,
        {
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load registration.");
      }

      setSelectedRegistration(result);
      setShowDetails(true);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Unable to load details.",
      );
    }
  };

  const handleApprove = async () => {
    if (!selectedRegistration) return;

    const confirmed = window.confirm(
      `Are you sure you want to approve ${selectedRegistration.employeeName || selectedRegistration.email}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setApiError("");

      const response = await fetch(
        `${API_BASE_URL}/registrations/rrb/${selectedRegistration.id}/approve`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to approve registration.");
      }

      setShowDetails(false);
      setSelectedRegistration(null);
      await fetchRegistrations();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Approval failed.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRegistration || !rejectReason.trim()) return;

    try {
      setActionLoading(true);
      setApiError("");

      const response = await fetch(
        `${API_BASE_URL}/registrations/rrb/${selectedRegistration.id}/reject`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason: rejectReason.trim(),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to reject registration.");
      }

      setShowReject(false);
      setShowDetails(false);
      setSelectedRegistration(null);
      setRejectReason("");
      await fetchRegistrations();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Rejection failed.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusClass = (value: RegistrationStatus) => {
    switch (value) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "APPROVED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatDate = (value: string | null) => {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-IN");
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-base font-semibold">
          Search RRB Registrations
        </h3>

        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Employee / Email / Mobile
              </label>
              <input
                type="text"
                placeholder="Enter employee name, ID, email or mobile"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Registration Status
              </label>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted/50 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Search size={16} />
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Registration table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-2 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">RRB Registration List</h3>
            <p className="mt-1 text-xs text-muted">
              Review and manage employee registration requests
            </p>
          </div>

          <span className="text-sm font-medium text-muted">
            Total Registrations: {total}
          </span>
        </div>

        {apiError && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {apiError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b border-border">
                <th className="px-5 py-4 font-semibold">Employee</th>
                <th className="px-5 py-4 font-semibold">Employee ID</th>
                <th className="px-5 py-4 font-semibold">Branch</th>
                <th className="px-5 py-4 font-semibold">Email</th>
                <th className="px-5 py-4 font-semibold">Mobile</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted">
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                      Loading registrations...
                    </div>
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <p className="font-medium">No registrations found</p>
                    <p className="mt-1 text-xs text-muted">
                      No registrations match the selected search criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                registrations.map((registration) => (
                  <tr
                    key={registration.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {registration.employeeName || "-"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {registration.position || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {registration.employeeId || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <p>{registration.branch?.branchName || "-"}</p>
                      <p className="mt-1 text-xs text-muted">
                        {registration.branch?.branchCode || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4">{registration.email}</td>
                    <td className="px-5 py-4">
                      {registration.mobileNo || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(registration.status)}`}
                      >
                        {registration.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          title="View registration"
                          onClick={() => void handleView(registration.id)}
                          className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        {registration.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              title="Approve registration"
                              onClick={() => {
                                setSelectedRegistration(registration);
                                void handleApproveFromRow(registration);
                              }}
                              className="rounded-md p-1.5 text-green-600 hover:bg-green-50"
                            >
                              <CheckCircle size={17} />
                            </button>

                            <button
                              type="button"
                              title="Reject registration"
                              onClick={() => {
                                setSelectedRegistration(registration);
                                setShowReject(true);
                              }}
                              className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Showing {registrations.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + registrations.length} of {total} registrations
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((previous) => previous - 1)}
              className="rounded-lg border border-border p-2 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-3 text-sm">
              Page {page} of {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((previous) => previous + 1)}
              className="rounded-lg border border-border p-2 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Registration details modal */}
      {showDetails && selectedRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <h3 className="font-semibold">Registration Details</h3>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="rounded-md p-1 hover:bg-muted"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
              {[
                ["Employee Name", selectedRegistration.employeeName],
                ["Employee ID", selectedRegistration.employeeId],
                ["Position", selectedRegistration.position],
                ["Date of Birth", formatDate(selectedRegistration.dateOfBirth)],
                ["Gender", selectedRegistration.gender],
                ["Email", selectedRegistration.email],
                ["Mobile", selectedRegistration.mobileNo],
                ["Bank", selectedRegistration.bank?.bankName],
                ["Branch", selectedRegistration.branch?.branchName],
                ["Branch Code", selectedRegistration.branch?.branchCode],
                ["Submitted On", formatDate(selectedRegistration.createdAt)],
                ["Status", selectedRegistration.status],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-muted">{label}</p>
                  <p className="mt-1 text-sm font-medium">{value || "-"}</p>
                </div>
              ))}

              {selectedRegistration.rejectReason && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted">Rejection Reason</p>
                  <p className="mt-1 text-sm font-medium">
                    {selectedRegistration.rejectReason}
                  </p>
                </div>
              )}
            </div>

            {selectedRegistration.status === "PENDING" && (
              <div className="flex justify-end gap-3 border-t border-border p-5">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setShowReject(true)}
                  className="rounded-lg border border-red-300 px-5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => void handleApprove()}
                  className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {actionLoading ? "Processing..." : "Approve"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rejection modal */}
      {showReject && selectedRegistration && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <h3 className="font-semibold">Reject Registration</h3>
              <button
                type="button"
                onClick={() => setShowReject(false)}
                className="rounded-md p-1 hover:bg-muted"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReject} className="space-y-4 p-5">
              <p className="text-sm text-muted">
                Provide a reason for rejecting{" "}
                <strong>{selectedRegistration.employeeName || selectedRegistration.email}</strong>.
              </p>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Rejection Reason <span className="text-red-600">*</span>
                </label>
                <textarea
                  required
                  minLength={3}
                  maxLength={1000}
                  rows={4}
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  placeholder="Enter reason for rejection..."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setShowReject(false)}
                  className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={actionLoading || !rejectReason.trim()}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading ? "Processing..." : "Confirm Reject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  async function handleApproveFromRow(registration: RRBRegistration) {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${registration.employeeName || registration.email}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setApiError("");

      const response = await fetch(
        `${API_BASE_URL}/registrations/rrb/${registration.id}/approve`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { Accept: "application/json" },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to approve registration.");
      }

      await fetchRegistrations();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Approval failed.",
      );
    } finally {
      setActionLoading(false);
    }
  }
}
