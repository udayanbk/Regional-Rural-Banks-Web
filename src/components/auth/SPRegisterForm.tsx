"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { isAtLeast18 } from "@/lib/helpers";
import Image from "next/image";
import { appUrl } from "@/lib/app-url";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";

type PortalType = "SP" | "SSO";

type UserType =
  | "SP_EMPLOYEE"
  | "LICENSING_USER"
  | "SALES_OPERATIONS_EXECUTIVE"
  | "REGIONAL_MANAGER";

type FormValues = {
  portal: PortalType | "";
  userType: UserType | "";
  bankId: string;
  branchId: string;
  employeeId: string;
  employeeName: string;
  position: string;
  dateOfBirth: string;
  gender: string;
  mobileNo: string;
  email: string;
};

type BankOption = {
  id: number;
  bankName: string;
  bankCode: string;
};

type BranchOption = {
  id: number;
  bankId: number;
  branchCode: string;
  branchName: string;
};

type BranchDetails = BranchOption & {
  bankId: number;
  bank: {
    bankName: string;
    bankCode: string;
  };
  parentBranch: {
    id: number;
    branchCode: string;
    branchName: string;
  } | null;
};

const initialValues: FormValues = {
  portal: "",
  userType: "",
  bankId: "",
  branchId: "",
  employeeId: "",
  employeeName: "",
  position: "",
  dateOfBirth: "",
  gender: "",
  mobileNo: "",
  email: "",
};

const inputClass =
  "w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

const userTypeOptions = {
  SP: [{ value: "SP_EMPLOYEE", label: "SP Employee" }],
  SSO: [
    { value: "LICENSING_USER", label: "Licensing User" },
    { value: "SALES_OPERATIONS_EXECUTIVE", label: "Sales Support Officer" },
    { value: "REGIONAL_MANAGER", label: "Regional Manager" },
  ],
};

export default function SPRegisterForm() {
  const [loading, setLoading] = useState(false);
  const [banksLoading, setBanksLoading] = useState(false);
  const [form, setForm] = useState<FormValues>(initialValues);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [banks, setBanks] = useState<BankOption[]>([]);
  const [branchSearch, setBranchSearch] = useState("");
  const [branchResults, setBranchResults] = useState<BranchOption[]>([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [showBranchResults, setShowBranchResults] = useState(false);

  const [bankError, setBankError] = useState("");
  const [branchError, setBranchError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBanks() {
      try {
        setBanksLoading(true);
        setBankError("");

        const response = await apiFetchClient<ApiResponse<BankOption[]>>(
          "/banks",
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.success || !response.data) {
          throw new Error(response.message || "Unable to get banks.");
        }

        setBanks(response.data);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setBankError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBanksLoading(false);
        }
      }
    }

    void fetchBanks();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const bankId = Number(form.bankId);
    const query = branchSearch.trim();

    if (!bankId || query.length < 2 || !form.portal || form.portal !== "SP") {
      setBranchResults([]);
      setBranchLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setBranchLoading(true);
        setBranchError("");

        const response = await apiFetchClient<ApiResponse<BranchOption[]>>(
          `/banks/public/branches/search?bankId=${bankId}&q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.success || !response.data) {
          throw new Error(response.message || "Unable to search branches.");
        }

        setBranchResults(response.data);
        setShowBranchResults(true);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setBranchResults([]);
          setBranchError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBranchLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [branchSearch, form.bankId, form.portal]);

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "portal" ? { userType: "", bankId: "", branchId: "" } : {}),
      ...(field === "bankId" ? { branchId: "" } : {}),
    }));

    if (field === "bankId" || field === "portal") {
      setBranchSearch("");
      setBranchResults([]);
      setShowBranchResults(false);
      setBranchError("");
    }
  }

  function handleBranchSearch(value: string) {
    setBranchSearch(value);

    setForm((current) => ({
      ...current,
      branchId: "",
    }));

    setShowBranchResults(true);
    setBranchError("");
  }

  function handleBranchSelect(branch: BranchOption) {
    setForm((current) => ({
      ...current,
      branchId: String(branch.id),
    }));

    setBranchSearch(`${branch.branchCode} - ${branch.branchName}`);
    setBranchResults([]);
    setShowBranchResults(false);
    setBranchError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (
      !form.portal ||
      !form.userType ||
      !form.bankId ||
      !form.employeeName.trim() ||
      !form.position.trim() ||
      !form.dateOfBirth ||
      !form.gender ||
      !form.email.trim() ||
      !/^\d{10}$/.test(form.mobileNo)
    ) {
      setError("Please enter all required details correctly.");
      return;
    }

    if (!isAtLeast18(form.dateOfBirth)) {
      setError("Employee must be at least 18 years old.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiFetchClient<ApiResponse<null>>(
        "/registrations",
        {
          method: "POST",
          body: {
            ...form,
            bankId: Number(form.bankId),
            branchId: form.branchId ? Number(form.branchId) : null,
            employeeId: form.employeeId.trim() || null,
            email: form.email.trim().toLowerCase(),
          },
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to submit registration.");
      }

      setSubmitted(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <UserPlus size={40} className="mx-auto text-primary" />

        <h1 className="mt-4 text-xl font-semibold text-primary">
          Registration Submitted Successfully
        </h1>

        <p className="mt-3 text-sm text-muted">
          Your registration request has been submitted and is pending approval
          by the administration.
        </p>

        <Link
          href="/sp"
          className="mt-6 inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      {/* Header */}

      <div className="mb-7 flex w-full items-center justify-between gap-6">
        {/* lrft: Registration heading */}
        <div className="flex-1 text-left">
          <h1 className="text-2xl font-semibold text-primary">
            Employee Registration
          </h1>

          <p className="mt-2 text-sm text-muted">
            Enter your official employee details to request access.
          </p>
        </div>
        {/* right: Both logos */}
        <div className="flex shrink-0 flex-col items-center justify-center gap-1">
          <Image
            src={appUrl("/images/rrb_bank.jpg")}
            alt="Regional Rural Banks Logo"
            priority
            width={96}
            height={96}
            className="h-[96px] w-[96px] object-contain"
          />

          <Image
            src={appUrl("/images/sbig-logo.png")}
            alt="SBI General Insurance Logo"
            priority
            width={200}
            height={66}
            className="h-auto w-[200px] object-contain"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Portal */}
          <div>
            <label htmlFor="portal" className="mb-2 block text-sm font-medium">
              Select Portal *
            </label>

            <select
              id="portal"
              required
              value={form.portal}
              onChange={(event) =>
                updateField("portal", event.target.value as PortalType)
              }
              className={inputClass}
            >
              <option value="">Select Portal</option>
              <option value="SP">SP Portal</option>
              <option value="SSO">Customer Care Portal</option>
            </select>
          </div>

          {/* User Type */}
          <div>
            <label
              htmlFor="userType"
              className="mb-2 block text-sm font-medium"
            >
              User Type *
            </label>

            <select
              id="userType"
              required
              disabled={!form.portal}
              value={form.userType}
              onChange={(event) =>
                updateField("userType", event.target.value as UserType)
              }
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400`}
            >
              <option value="">Select User Type</option>

              {form.portal &&
                userTypeOptions[form.portal].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
            </select>
          </div>

          {/* Bank */}
          <div>
            <label htmlFor="bankId" className="mb-2 block text-sm font-medium">
              Bank *
            </label>

            <select
              id="bankId"
              required
              value={form.bankId}
              disabled={banksLoading || banks.length === 0}
              onChange={(event) => {
                setBranchError("");
                updateField("bankId", event.target.value);
              }}
              className={inputClass}
            >
              <option value="">
                {banksLoading ? "Loading banks..." : "Select Bank"}
              </option>

              {banks.map((bank) => (
                <option key={bank.id} value={bank.id}>
                  {bank.bankName}
                </option>
              ))}
            </select>

            {bankError && (
              <p className="mt-1 text-xs text-red-600">{bankError}</p>
            )}

            {!banksLoading && !bankError && banks.length === 0 && (
              <p className="mt-1 text-xs text-muted">
                No active banks available.
              </p>
            )}
          </div>

          {/* Branch Autocomplete */}
          <div className="relative">
            <label
              htmlFor="branchSearch"
              className="mb-2 block text-sm font-medium"
            >
              Branch (Optional)
            </label>

            <input
              id="branchSearch"
              type="text"
              value={branchSearch}
              autoComplete="off"
              disabled={!form.bankId}
              onChange={(event) => handleBranchSearch(event.target.value)}
              onFocus={() => {
                if (form.bankId && !form.branchId) {
                  setShowBranchResults(true);
                }
              }}
              placeholder={
                form.bankId
                  ? "Search branch code or branch name"
                  : "Select Bank First"
              }
              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100`}
            />

            {showBranchResults &&
              !form.branchId &&
              form.bankId &&
              branchSearch.trim().length >= 2 && (
                <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                  {branchLoading && (
                    <p className="px-4 py-3 text-sm text-gray-500">
                      Searching branches...
                    </p>
                  )}

                  {!branchLoading &&
                    branchResults.map((branch) => (
                      <button
                        key={branch.id}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleBranchSelect(branch)}
                        className="block w-full border-b border-gray-100 px-4 py-3 text-left hover:bg-blue-50"
                      >
                        <span className="block text-sm font-medium text-gray-800">
                          {branch.branchCode}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {branch.branchName}
                        </span>
                      </button>
                    ))}
                  {!branchLoading &&
                    !branchError &&
                    branchResults.length === 0 && (
                      <p className="px-4 py-3 text-sm text-gray-500">
                        No matching branches found.
                      </p>
                    )}
                </div>
              )}

            {branchError && (
              <p className="mt-1 text-xs text-red-600">{branchError}</p>
            )}
          </div>

          {/* Employee ID */}
          <div>
            <label
              htmlFor="employeeId"
              className="mb-2 block text-sm font-medium"
            >
              Employee ID *
            </label>

            <input
              id="employeeId"
              required
              value={form.employeeId}
              onChange={(event) =>
                updateField("employeeId", event.target.value)
              }
              className={inputClass}
              placeholder="Enter Employee ID"
            />
          </div>

          {/* Employee Name */}
          <div>
            <label
              htmlFor="employeeName"
              className="mb-2 block text-sm font-medium"
            >
              Employee Name *
            </label>

            <input
              id="employeeName"
              required
              value={form.employeeName}
              onChange={(event) =>
                updateField("employeeName", event.target.value)
              }
              className={inputClass}
              placeholder="Enter Full Name"
            />
          </div>

          {/* Designation */}
          <div>
            <label
              htmlFor="position"
              className="mb-2 block text-sm font-medium"
            >
              Designation / Position *
            </label>

            <input
              id="position"
              required
              value={form.position}
              onChange={(event) => updateField("position", event.target.value)}
              className={inputClass}
              placeholder="Enter Designation"
            />
          </div>

          {/* Date of Birth */}
          <div>
            <label
              htmlFor="dateOfBirth"
              className="mb-2 block text-sm font-medium"
            >
              Date of Birth *
            </label>
            <input
              type="date"
              className={inputClass}
              name="dateOfBirth"
              max={
                new Date(
                  new Date().getFullYear() - 18,
                  new Date().getMonth(),
                  new Date().getDate(),
                )
                  .toISOString()
                  .split("T")[0]
              }
              value={form.dateOfBirth}
              onChange={(event) =>
                updateField("dateOfBirth", event.target.value)
              }
            />
          </div>

          {/* Gender */}
          <div>
            <label htmlFor="gender" className="mb-2 block text-sm font-medium">
              Gender *
            </label>

            <select
              id="gender"
              required
              value={form.gender}
              onChange={(event) => updateField("gender", event.target.value)}
              className={inputClass}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Mobile */}
          <div>
            <label
              htmlFor="mobileNo"
              className="mb-2 block text-sm font-medium"
            >
              Mobile Number *
            </label>

            <input
              id="mobileNo"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={form.mobileNo}
              onChange={(event) =>
                updateField("mobileNo", event.target.value.replace(/\D/g, ""))
              }
              className={inputClass}
              placeholder="Enter 10-digit Mobile Number"
            />
          </div>

          {/* Email */}
          <div className="sm:col-span-2">
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Official Email Address *
            </label>

            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={inputClass}
              placeholder="Enter Official Email Address"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Registration Request"}
        </button>

        {/* Back to Login */}
        <Link
          href="/sp"
          className="flex items-center justify-center gap-2 text-sm text-muted transition hover:text-primary"
        >
          <ArrowLeft size={16} />
          Already registered? Back to Login
        </Link>
      </form>
    </div>
  );
}
