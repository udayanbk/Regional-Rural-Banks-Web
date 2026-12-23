"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";
import ApplicationFormLayout from "@/components/sp/application/ApplicationFormLayout";
import { useApplicationForm } from "@/components/sp/application/ApplicationFormProvider";

import {
  primarySchema,
  type PrimaryFormData,
} from "@/lib/validations/application.schema";
import { formatDate } from "@/lib/helpers";

type Branch = {
  id: number;
  branchCode: string;
  branchName: string;
  bankId: number;
};

type ApplicationResponse = {
  id: number;
  applicationNumber: string;
  applicationStatus: string;

  candidateName: string | null;
  rrbSpNumber: string | null;
  custEmail: string | null;
  secondEmail: string | null;
  branchId: number | null;
  cifNo: string | null;
  mobileNo: string | null;
  place: string | null;
  step1Date: string | null;
  corpAgentName: string | null;
  contactPersonEmail: string | null;

  branch: {
    id: number;
    branchCode: string;
    branchName: string;
  } | null;
};

type EmployeeResponse = {
  employeeName: string;
  employeeId: string;
  mobileNo: string;
  email: string;
};

interface MyApplicationData {
  application: ApplicationResponse | null;
  employee: EmployeeResponse;
}

interface SaveApplicationData {
  id: number;
  applicationNumber: string;
  applicationStatus: string;
}

type MyApplicationApiResponse = {
  message: string;
  data: ApplicationResponse | null;
  employee: EmployeeResponse;
};

type SaveApplicationApiResponse = {
  message: string;
  data: {
    id: number;
    applicationNumber: string;
    applicationStatus: string;
  };
};

export default function PrimaryInformationPage() {
  const router = useRouter();
  const [isLoadingApplication, setIsLoadingApplication] = useState(true);
  const [apiError, setApiError] = useState("");

  const {
    draft,
    updateStep,
    completeStep,
    applicationId,
    applicationNumber,
    applicationStatus,
    setApplication,
  } = useApplicationForm();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PrimaryFormData>({
    resolver: zodResolver(primarySchema),
    defaultValues: draft.primary,
  });

  const [branchSearch, setBranchSearch] = useState(
    draft.primary.branch_code ?? "",
  );
  const [branchResults, setBranchResults] = useState<Branch[]>([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchError, setBranchError] = useState("");
  const [showBranchResults, setShowBranchResults] = useState(false);

  const selectedBranchId = watch("branch_id");
  const selectedBranchCode = watch("branch_code");

  useEffect(() => {
    const query = branchSearch.trim();

    if (selectedBranchId > 0 || query.length < 2) {
      setBranchResults([]);
      setBranchLoading(false);
      setBranchError("");
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setBranchLoading(true);
        setBranchError("");

        const response = await apiFetchClient<ApiResponse<Branch[]>>(
          `/banks/branches/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        );

        if (!response.success) {
          throw new Error(
            response.message || "Unable to search branches. Please try again.",
          );
        }

        setBranchResults(response.data ?? []);
        setShowBranchResults(true);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setBranchResults([]);
        setBranchError(
          error instanceof Error ? error.message : "Unable to search branches.",
        );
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
  }, [branchSearch, selectedBranchId]);

  useEffect(() => {
    const controller = new AbortController();

    const loadApplication = async () => {
      try {
        setIsLoadingApplication(true);
        setApiError("");

        const response = await apiFetchClient<ApiResponse<MyApplicationData>>(
          "/sp-applications/me",
          { method: "GET", signal: controller.signal },
        );

        if (!response.success || !response.data) {
          throw new Error(response.message || "Failed to load application.");
        }

        const { employee, application } = response.data;

        if (employee) {
          setValue("candidate_name", employee.employeeName ?? "");
          setValue("rrbSpNumber", employee.employeeId ?? "");
          setValue("mobile_no", employee.mobileNo ?? "");
          setValue("cust_email", employee.email ?? "");
        }

        if (!application) {
          return;
        }

        setApplication({
          id: application.id,
          applicationNumber: application.applicationNumber,
          applicationStatus: application.applicationStatus,
        });

        const primaryData: PrimaryFormData = {
          candidate_name:
            application.candidateName ?? employee?.employeeName ?? "",
          rrbSpNumber: application.rrbSpNumber ?? employee?.employeeId ?? "",
          cust_email: application.custEmail ?? employee?.email ?? "",
          second_email: application.secondEmail ?? "",
          branch_id: application.branchId ?? 0,
          branch_code: application.branch?.branchCode ?? "",
          branch_address: application.branch?.branchName ?? "",
          cif_no: application.cifNo ?? "",
          mobile_no: application.mobileNo ?? employee?.mobileNo ?? "",
          place: application.place ?? "",
          step_1_date: application.step1Date
            ? application.step1Date.slice(0, 10)
            : "",
          corp_agent_name: application.corpAgentName ?? "",
          contact_person_emailid: application.contactPersonEmail ?? "",
        };

        reset(primaryData);
        updateStep("primary", primaryData);

        if (application.applicationStatus === "DRAFT") {
          completeStep(1);
        }

        setBranchSearch(primaryData.branch_code);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setApiError(
          error instanceof Error
            ? error.message
            : "Unable to load application.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingApplication(false);
        }
      }
    };

    void loadApplication();

    return () => controller.abort();
  }, []);

  const handleBranchSearch = (value: string) => {
    setBranchSearch(value);
    setShowBranchResults(true);

    // Clear the previous selection when the user changes the search.
    setValue("branch_id", 0, { shouldValidate: false });
    setValue("branch_code", "", { shouldValidate: false });
    setValue("branch_address", "", { shouldValidate: false });
    setBranchError("");
  };

  const handleBranchSelect = (branch: Branch) => {
    setValue("branch_id", branch.id, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("branch_code", branch.branchCode, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("branch_address", branch.branchName, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setBranchSearch(branch.branchCode);
    setBranchResults([]);
    setShowBranchResults(false);
    setBranchError("");
  };

  const onSubmit = async (data: PrimaryFormData) => {
    try {
      setApiError("");
      if (
        applicationStatus &&
        !["DRAFT", "DISCREPANCY"].includes(applicationStatus)
      ) {
        throw new Error("This application can no longer be edited.");
      }

      const endpoint = applicationId
        ? `/sp-applications/${applicationId}/primary`
        : "/sp-applications";

      const response = await apiFetchClient<ApiResponse<SaveApplicationData>>(
        endpoint,
        {
          method: applicationId ? "PATCH" : "POST",
          body: data,
        },
      );

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to save primary information.",
        );
      }

      const saved = response.data;

      setApplication({
        id: saved.id,
        applicationNumber: saved.applicationNumber,
        applicationStatus: saved.applicationStatus,
      });

      updateStep("primary", data);
      completeStep(1);

      router.push("/sp/application/new/details");
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Unable to save primary information.",
      );
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-lg border ${
      hasError ? "border-red-500" : "border-gray-300"
    } bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100`;

  const renderError = (message?: string) =>
    message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null;

  return (
    <ApplicationFormLayout currentStep={1} title="Primary Information">
      {isLoadingApplication && (
        <p className="text-sm text-gray-500">
          Loading your saved application...
        </p>
      )}

      {apiError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {apiError}
        </p>
      )}

      {applicationNumber && (
        <p className="text-sm text-gray-600">
          Application Number: <strong>{applicationNumber}</strong>
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Hidden registered branch fields */}
        <fieldset disabled={isLoadingApplication} className="min-w-0 space-y-6">
          <input
            type="hidden"
            {...register("branch_id", { valueAsNumber: true })}
          />
          <input type="hidden" {...register("branch_code")} />

          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            {/* Candidate Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Name of Candidate <span className="text-red-500">*</span>
              </label>
              <input
                {...register("candidate_name")}
                className={inputClass(!!errors.candidate_name)}
                placeholder="Enter candidate name"
              />
              {renderError(errors.candidate_name?.message)}
            </div>

            {/* ID Number */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                ID Number <span className="text-red-500">*</span>
              </label>
              <input
                {...register("rrbSpNumber")}
                className={inputClass(!!errors.rrbSpNumber)}
                placeholder="Enter ID number"
              />
              {renderError(errors.rrbSpNumber?.message)}
            </div>

            {/* Customer Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Customer Email ID <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                {...register("cust_email")}
                className={inputClass(!!errors.cust_email)}
                placeholder="Enter customer email"
              />
              {renderError(errors.cust_email?.message)}
            </div>

            {/* Secondary Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Secondary Email ID
              </label>
              <input
                type="email"
                {...register("second_email")}
                className={inputClass(!!errors.second_email)}
                placeholder="Enter secondary email"
              />
              {renderError(errors.second_email?.message)}
            </div>

            {/* Branch Autocomplete */}
            <div className="relative">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                RRB Branch Code <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={branchSearch}
                autoComplete="off"
                onChange={(event) => handleBranchSearch(event.target.value)}
                onFocus={() => {
                  if (selectedBranchId === 0) {
                    setShowBranchResults(true);
                  }
                }}
                placeholder="Search branch code or branch name"
                className={inputClass(
                  !!errors.branch_code || !!errors.branch_id,
                )}
              />

              {showBranchResults && branchSearch.trim().length >= 2 && (
                <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                  {branchLoading && (
                    <p className="px-4 py-3 text-sm text-gray-500">
                      Searching branches...
                    </p>
                  )}

                  {!branchLoading &&
                    branchResults.length > 0 &&
                    branchResults.map((branch) => (
                      <button
                        key={branch.id}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleBranchSelect(branch)}
                        className="block w-full border-b border-gray-100 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50"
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

              {renderError(errors.branch_code?.message)}
              {renderError(errors.branch_id?.message)}
            </div>

            {/* Branch Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Branch Name
              </label>
              <input
                {...register("branch_address")}
                readOnly
                className={`${inputClass()} bg-gray-100`}
                placeholder="Auto-filled after branch selection"
              />
              {renderError(errors.branch_address?.message)}
            </div>

            {/* CIF Number */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                CIF / SBI / Life Certificate (COR){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                {...register("cif_no")}
                className={inputClass(!!errors.cif_no)}
                placeholder="Enter CIF number"
              />
              {renderError(errors.cif_no?.message)}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                maxLength={10}
                {...register("mobile_no")}
                className={inputClass(!!errors.mobile_no)}
                placeholder="Enter 10-digit mobile number"
              />
              {renderError(errors.mobile_no?.message)}
            </div>

            {/* Place */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Place <span className="text-red-500">*</span>
              </label>
              <input
                {...register("place")}
                className={inputClass(!!errors.place)}
                placeholder="Enter place"
              />
              {renderError(errors.place?.message)}
            </div>

            {/* Date */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Date
              </label>

              <input type="hidden" {...register("step_1_date")} />

              <input
                type="text"
                value={formatDate(watch("step_1_date"))}
                readOnly
                className={`${inputClass()} bg-gray-100`}
              />

              {renderError(errors.step_1_date?.message)}
            </div>

            {/* Corporate Agent */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Name of Corporate Agent <span className="text-red-500">*</span>
              </label>
              <input
                {...register("corp_agent_name")}
                className={inputClass(!!errors.corp_agent_name)}
                placeholder="Enter corporate agent name"
              />
              {renderError(errors.corp_agent_name?.message)}
            </div>

            {/* Contact Person Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Contact Person Email ID <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                {...register("contact_person_emailid")}
                className={inputClass(!!errors.contact_person_emailid)}
                placeholder="Enter contact person email"
              />
              {renderError(errors.contact_person_emailid?.message)}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-end border-t border-gray-200 pt-5">
            <button
              type="submit"
              disabled={
                isSubmitting ||
                isLoadingApplication ||
                (applicationStatus !== null &&
                  !["DRAFT", "DISCREPANCY"].includes(applicationStatus))
              }
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : applicationId
                  ? "Update & Continue"
                  : "Save & Continue"}
            </button>
          </div>
        </fieldset>
      </form>
    </ApplicationFormLayout>
  );
}
