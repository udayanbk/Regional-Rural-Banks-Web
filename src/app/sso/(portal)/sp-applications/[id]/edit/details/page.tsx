"use client";

import { useEffect, useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";

import ApplicationFormLayout from "@/components/sp/application/ApplicationFormLayout";
import { useApplicationForm } from "@/components/sp/application/ApplicationFormProvider";

import {
  detailsSchema,
  type DetailsFormData,
} from "@/lib/validations/application.schema";
import { apiFetchClient } from "@/lib/api-client";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4444/api/v1";

const currentYear = new Date().getFullYear();

const yearOptions = Array.from({ length: 60 }, (_, index) =>
  String(currentYear - index),
);

const inputClass =
  "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const errorClass = "mt-1 text-xs text-red-600";

type Option = {
  value: string;
  label: string;
};

type ExamCenter = {
  id: number;
  center: string;
};

type ExamLanguage = {
  id: number;
  language: string;
};

type DetailsDropdownResponse = {
  examCenters: ExamCenter[];
  examLanguages: ExamLanguage[];
  qualificationOptions: string[];
  monthOptions: string[];
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export default function DetailedInformationPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const applicationId = Number(params.id);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [examCenterOptions, setExamCenterOptions] = useState<Option[]>([]);
  const [examLanguageOptions, setExamLanguageOptions] = useState<Option[]>([]);
  const [qualificationOptions, setQualificationOptions] = useState<string[]>(
    [],
  );
  const [monthOptions, setMonthOptions] = useState<string[]>([]);

  const { draft, completedStep, updateStep, completeStep, setApplication } =
    useApplicationForm();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<DetailsFormData>({
    resolver: zodResolver(detailsSchema),
    defaultValues: draft.details,
    mode: "onSubmit",
  });

  const sameAsCommunication = watch("same_as_communication");

  useEffect(() => {
    let cancelled = false;

    const loadDropdowns = async () => {
      try {
        const result = await apiFetchClient<
          ApiResponse<DetailsDropdownResponse>
        >("/sp-applications/sso/details-dropdown");

        if (!result.success) {
          throw new Error(result.message || "Unable to load dropdown options.");
        }

        if (cancelled) return;

        const resultData = result.data;

        // The form stores the center/language names, not their database IDs.
        // Convert API records into the common { value, label } dropdown shape.
        setExamCenterOptions(
          (resultData.examCenters ?? []).map((item) => ({
            value: item.center,
            label: item.center,
          })),
        );
        setExamLanguageOptions(
          (resultData.examLanguages ?? []).map((item) => ({
            value: item.language,
            label: item.language,
          })),
        );
        setQualificationOptions(resultData.qualificationOptions ?? []);
        setMonthOptions(resultData.monthOptions ?? []);
      } catch (error) {
        if (!cancelled) {
          setApiError(
            error instanceof Error
              ? error.message
              : "Unable to load dropdown options.",
          );
        }
      }
    };

    void loadDropdowns();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadApplication = async () => {
      try {
        setIsLoading(true);
        setApiError("");

        if (!Number.isInteger(applicationId) || applicationId <= 0) {
          router.replace("/sso/sp-applications");
          return;
        }

        const result = await apiFetchClient<{
          data: Record<string, any> | null;
        }>(`/sp-applications/${applicationId}/sso-edit`);
        console.log("result------", result)

        if (!result.data) {
          throw new Error("Application details not found.");
        }

        if (result.data.applicationStatus !== "DISCREPANCY") {
          throw new Error(
            "This application is no longer available for editing.",
          );
        }
        const data = result.data;

        if (cancelled) return;

        // Restore application information in context.
        setApplication({
          id: data.id,
          applicationNumber: data.applicationNumber,
          applicationStatus: data.applicationStatus,
        });

        // Restore Step 1 completion after verifying the application exists.
        completeStep(1);

        // Restore Step 2 form values.
        reset({
          ...draft.details,

          title: data.title ?? "",
          first_name: data.firstName ?? "",
          middle_name: data.middleName ?? "",
          last_name: data.lastName ?? "",
          dob: data.dob ? data.dob.slice(0, 10) : "",
          birth_place: data.birthPlace ?? "",
          pan: data.pan ?? "",
          gender: data.gender ?? "",
          caste_category: data.casteCategory ?? "",
          nationality: data.nationality ?? "",

          education: data.education ?? "",
          roll_no: data.rollNo ?? "",
          board: data.board ?? "",
          month_of_passing: data.monthOfPassing ?? "",
          year_of_passing: data.yearOfPassing ?? "",
          profession: data.profession ?? "",
          other_qualification: data.otherQualification ?? "",

          comm_house_no: data.commHouseNo ?? "",
          comm_street: data.commStreet ?? "",
          comm_city: data.commCity ?? "",
          comm_state: data.commState ?? "",
          comm_district: data.commDistrict ?? "",
          comm_pincode: data.commPincode ?? "",
          comm_contact_no: data.commContactNo ?? "",
          comm_mobile: data.commMobile ?? "",
          comm_email: data.commEmail ?? "",

          same_as_communication: data.sameAsCommunication ?? false,

          perm_house_no: data.permHouseNo ?? "",
          perm_street: data.permStreet ?? "",
          perm_city: data.permCity ?? "",
          perm_state: data.permState ?? "",
          perm_district: data.permDistrict ?? "",
          perm_pincode: data.permPincode ?? "",
          perm_contact_no: data.permContactNo ?? "",
          perm_mobile: data.permMobile ?? "",
          perm_email: data.permEmail ?? "",

          composite_or_general: data.compositeOrGeneral ?? "",
          area_of_operations: data.areaOfOperations ?? "",
          exam_center_location: data.examCenterLocation ?? "",
          exam_language: data.examLanguage ?? "",
        });
      } catch (error) {
        if (!cancelled) {
          setApiError(
            error instanceof Error
              ? error.message
              : "Unable to load application details.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadApplication();

    return () => {
      cancelled = true;
    };
  }, [router, reset, setApplication, completeStep, applicationId]);

  const onSubmit = async (data: DetailsFormData) => {
    try {
      setApiError("");

      if (!applicationId) {
        throw new Error("Application ID not found. Please complete Step 1.");
      }

      const finalData: DetailsFormData = data.same_as_communication
        ? {
            ...data,
            perm_house_no: data.comm_house_no,
            perm_street: data.comm_street,
            perm_city: data.comm_city,
            perm_state: data.comm_state,
            perm_district: data.comm_district,
            perm_pincode: data.comm_pincode,
            perm_contact_no: data.comm_contact_no,
            perm_mobile: data.comm_mobile,
            perm_email: data.comm_email,
          }
        : data;

      const result = await apiFetchClient<{
        message: string;
        data: Record<string, any> | null;
      }>(`/sp-applications/${applicationId}/details/sso`, {
        method: "PATCH",
        body: finalData,
      });

      if (!result.data) {
        throw new Error(
          result.message || "Unable to save application details.",
        );
      }

      updateStep("details", finalData);
      completeStep(2);

      router.push(`/sso/sp-applications/${applicationId}/edit/documents`);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving details.",
      );
    }
  };

  const getError = (name: Path<DetailsFormData>) => {
    const message = getFieldState(name).error?.message;
    return message ? String(message) : undefined;
  };

  const renderError = (name: Path<DetailsFormData>) => {
    const message = getError(name);

    return message ? <p className={errorClass}>{message}</p> : null;
  };

  const renderSection = (
    number: string,
    title: string,
    description?: string,
  ) => (
    <div className="mb-5 flex items-start gap-3 border-b border-gray-200 pb-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
        {number}
      </span>

      <div>
        <h3 className="text-base font-semibold text-gray-800">{title}</h3>

        {description && (
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        )}
      </div>
    </div>
  );

  const renderInput = (
    name: Path<DetailsFormData>,
    label: string,
    options?: {
      type?: string;
      placeholder?: string;
      maxLength?: number;
      readOnly?: boolean;
    },
  ) => {
    const error = !!getError(name);

    return (
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </label>

        <input
          type={options?.type ?? "text"}
          {...register(name)}
          placeholder={options?.placeholder ?? `Enter ${label.toLowerCase()}`}
          maxLength={options?.maxLength}
          readOnly={options?.readOnly}
          onChange={
            name === "pan"
              ? (event) => {
                  setValue("pan", event.target.value.toUpperCase(), {
                    shouldValidate: true,
                  });
                }
              : undefined
          }
          className={`${inputClass} ${
            error ? "border-red-500" : ""
          } ${options?.readOnly ? "bg-gray-100" : ""}`}
        />

        {renderError(name)}
      </div>
    );
  };

  const renderSelect = (
    name: Path<DetailsFormData>,
    label: string,
    options: Option[],
    placeholder = "Select an option",
  ) => {
    const error = !!getError(name);

    return (
      <div className="min-w-0">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </label>

        <select
          {...register(name)}
          className={`${inputClass} ${error ? "border-red-500" : ""}`}
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {renderError(name)}
      </div>
    );
  };

  const renderRadio = (
    name: Path<DetailsFormData>,
    label: string,
    options: Option[],
    columns = 2,
  ) => {
    const error = !!getError(name);

    return (
      <div className="min-w-0">
        <label className="mb-3 block text-sm font-medium text-gray-700">
          {label} <span className="text-red-500">*</span>
        </label>

        <div
          className={`grid grid-cols-2 gap-x-4 gap-y-3 ${
            columns === 3 ? "sm:grid-cols-3" : ""
          }`}
        >
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-w-0 cursor-pointer items-center gap-2 text-sm text-gray-700"
            >
              <input
                type="radio"
                value={option.value}
                {...register(name)}
                className="h-4 w-4 shrink-0 accent-blue-600"
              />

              <span>{option.label}</span>
            </label>
          ))}
        </div>

        {renderError(name)}
      </div>
    );
  };

  const addressFields = (prefix: "comm" | "perm") => {
    const fields: {
      name: Path<DetailsFormData>;
      label: string;
      type?: string;
      maxLength?: number;
    }[] = [
      {
        name: `${prefix}_house_no` as Path<DetailsFormData>,
        label: "House / Flat No",
      },
      {
        name: `${prefix}_street` as Path<DetailsFormData>,
        label: "Street",
      },
      {
        name: `${prefix}_city` as Path<DetailsFormData>,
        label: "City",
      },
      {
        name: `${prefix}_state` as Path<DetailsFormData>,
        label: "State",
      },
      {
        name: `${prefix}_district` as Path<DetailsFormData>,
        label: "District",
      },
      {
        name: `${prefix}_pincode` as Path<DetailsFormData>,
        label: "Pincode",
        maxLength: 6,
      },
      {
        name: `${prefix}_contact_no` as Path<DetailsFormData>,
        label: "Contact No",
      },
      {
        name: `${prefix}_mobile` as Path<DetailsFormData>,
        label: "Mobile",
        maxLength: 10,
      },
      {
        name: `${prefix}_email` as Path<DetailsFormData>,
        label: "Email",
        type: "email",
      },
    ];

    return (
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => {
          const name = field.name as Path<DetailsFormData>;
          const error = !!getError(name);

          return (
            <div key={field.name} className="min-w-0">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                {field.label} <span className="text-red-500">*</span>
              </label>

              <input
                type={field.type ?? "text"}
                {...register(name)}
                maxLength={field.maxLength}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className={`${inputClass} ${error ? "border-red-500" : ""}`}
              />

              {renderError(name)}
            </div>
          );
        })}
      </div>
    );
  };

  if (completedStep < 1) return null;

  if (isLoading) {
    return (
      <ApplicationFormLayout
        currentStep={2}
        title="Detailed Information"
        heading="Edit SP Application"
      >
        <div className="py-12 text-center text-sm text-gray-500">
          Loading application details...
        </div>
      </ApplicationFormLayout>
    );
  }
  return (
    <ApplicationFormLayout
      currentStep={2}
      title="Detailed Information"
      heading="Edit SP Application"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
        {apiError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {apiError}
          </div>
        )}
        {/* SECTION 1: PERSONAL INFORMATION */}

        <section>
          {renderSection("01", "Personal Information")}

          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {renderSelect("title", "Title", [
              { value: "Mr", label: "Mr" },
              { value: "Mrs", label: "Mrs" },
              { value: "Ms", label: "Ms" },
              { value: "Dr", label: "Dr" },
            ])}

            {renderInput("first_name", "First Name")}

            {renderInput("middle_name", "Father's / Husband's Name")}

            {renderInput("last_name", "Last Name")}

            <div className="min-w-0">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Date of Birth <span className="text-red-500">*</span>
              </label>

              <input
                type="date"
                {...register("dob")}
                min="1900-01-01"
                max={(() => {
                  const date = new Date();
                  date.setFullYear(date.getFullYear() - 18);

                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, "0");
                  const day = String(date.getDate()).padStart(2, "0");

                  return `${year}-${month}-${day}`;
                })()}
                className={`${inputClass} ${
                  errors.dob ? "border-red-500" : ""
                }`}
              />

              {renderError("dob")}

              <p className="mt-1 text-xs text-gray-400">
                Eligible age: 18 to 80 years
              </p>
            </div>

            {renderInput("birth_place", "Place of Birth")}

            {renderInput("pan", "PAN No", {
              placeholder: "ABCDE1234F",
              maxLength: 10,
            })}

            {renderRadio("gender", "Gender", [
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ])}

            {renderRadio(
              "caste_category",
              "Caste Category",
              [
                { value: "gen", label: "General" },
                { value: "sc", label: "SC" },
                { value: "st", label: "ST" },
                { value: "obc", label: "OBC" },
              ],
              2,
            )}

            {renderInput("nationality", "Nationality")}
          </div>
        </section>

        {/* SECTION 2: EDUCATIONAL AND PROFESSIONAL DETAILS */}

        <section>
          {renderSection("02", "Educational & Professional Details")}

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
              {renderRadio(
                "education",
                "Education",
                [
                  { value: "12_pass", label: "12th Pass" },
                  { value: "grad", label: "Graduate" },
                  {
                    value: "post_grad",
                    label: "Post Graduate & above",
                  },
                ],
                3,
              )}

              {renderInput("roll_no", "Roll No")}

              {renderInput("board", "Board / University")}

              {renderSelect(
                "month_of_passing",
                "Month of Passing",
                monthOptions.map((month) => ({
                  value: month,
                  label: month,
                })),
              )}

              {renderSelect(
                "year_of_passing",
                "Year of Passing",
                yearOptions.map((year) => ({
                  value: year,
                  label: year,
                })),
              )}

              {renderInput("profession", "Primary Profession")}

              <div className="min-w-0 xl:col-span-2">
                {renderSelect(
                  "other_qualification",
                  "Other Qualification",
                  qualificationOptions.map((qualification) => ({
                    value: qualification,
                    label: qualification,
                  })),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: COMMUNICATION ADDRESS */}

        <section>
          {renderSection("03", "Official Address for Communication")}

          {addressFields("comm")}
        </section>

        {/* SAME ADDRESS CHECKBOX */}

        <section className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              {...register("same_as_communication")}
              className="mt-0.5 h-4 w-4 accent-blue-600"
            />

            <span>
              <span className="block text-sm font-semibold text-gray-800">
                Permanent address is same as above
              </span>

              <span className="mt-1 block text-xs text-gray-500">
                Select this option if your permanent address and communication
                address are identical.
              </span>
            </span>
          </label>
        </section>

        {/* SECTION 4: PERMANENT ADDRESS */}

        {!sameAsCommunication && (
          <section>
            {renderSection("04", "Permanent Address Details")}

            {addressFields("perm")}
          </section>
        )}

        {/* SECTION 5: EXAMINATION PREFERENCES */}

        <section>
          {renderSection("05", "Examination Preferences")}

          <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
            {renderRadio("composite_or_general", "Composite or General", [
              { value: "composite", label: "Composite" },
              { value: "general", label: "General" },
            ])}

            {renderRadio("area_of_operations", "Area of Operations", [
              { value: "rural", label: "Rural" },
              { value: "urban", label: "Urban" },
            ])}

            {renderSelect(
              "exam_center_location",
              "Preferred Exam Center Location",
              examCenterOptions,
            )}

            {renderSelect(
              "exam_language",
              "Preferred Exam Language",
              examLanguageOptions,
            )}
          </div>
        </section>

        {/* FORM NAVIGATION */}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() =>
              router.push(`/sso/sp-applications/${applicationId}/edit/primary`)
            }
            className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Back
          </button>

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save & Continue"}
          </button>
        </div>
      </form>
    </ApplicationFormLayout>
  );
}
