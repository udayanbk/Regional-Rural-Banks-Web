import Link from "next/link";
import { apiFetchServer } from "@/lib/api";

type SpApplication = {
  id: number;
  applicationNumber: string;
  applicationStatus: string;
  discrepancyCount: number;
  discrepancies: {
    id: number;
    discrepancy: string | null;
  }[];
  otherRemarks: string | null;
  branch?: {
    branchCode: string;
    branchName: string;
  } | null;
};

type MyApplicationResponse = {
  message: string;
  data: SpApplication | null;
};

const statusLabels: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  DISCREPANCY: "Discrepancy Raised",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export default async function SPApplicationsPage() {
  const response = await apiFetchServer<MyApplicationResponse>("/sp-applications/me");

  const application = response.data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">
          SP Applications
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your SP application.
        </p>
      </div>

      {!application ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800">
            New Application
          </h3>

          <p className="mt-2 text-sm text-gray-600">
            Complete primary information, detailed information and document
            attachments to submit your application.
          </p>

          <Link
            href="/sp/application/new/primary"
            className="mt-5 inline-flex rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Start New Application
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Your SP Application
              </h3>

              <p className="mt-2 text-sm text-gray-500">Application Number</p>
              <p className="font-medium text-gray-800">
                {application.applicationNumber}
              </p>

              {application.branch && (
                <p className="mt-2 text-sm text-gray-600">
                  {application.branch.branchCode} -{" "}
                  {application.branch.branchName}
                </p>
              )}
            </div>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                application.applicationStatus === "DISCREPANCY"
                  ? "bg-red-100 text-red-700"
                  : application.applicationStatus === "APPROVED"
                    ? "bg-green-100 text-green-700"
                    : "bg-blue-100 text-blue-700"
              }`}
            >
              {statusLabels[application.applicationStatus] ??
                application.applicationStatus}
            </span>
          </div>

          {application.applicationStatus === "DISCREPANCY" && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-5">
              <h4 className="font-semibold text-red-800">
                Discrepancies to be corrected
              </h4>

              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-red-800">
                {application.discrepancies.map((item) => (
                  <li key={item.id}>{item.discrepancy}</li>
                ))}
              </ul>

              {application.otherRemarks && (
                <div className="mt-4 rounded-lg border border-red-200 bg-white p-3">
                  <p className="text-sm font-semibold text-gray-800">
                    Additional Remarks
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                    {application.otherRemarks}
                  </p>
                </div>
              )}

              <p className="mt-4 text-sm text-red-700">
                Please correct the above discrepancies and resubmit your
                application.
              </p>
            </div>
          )}

          <div className="mt-5 border-t border-gray-100 pt-5">
           {application.applicationStatus !== "SUBMITTED" && <Link
              href="/sp/application/new/primary"
              className="inline-flex rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {application.applicationStatus === "DISCREPANCY"
                ? "Edit Application"
                : application.applicationStatus === "DRAFT"
                  ? "Continue Application"
                  : "View Application"}
            </Link>}
          </div>
        </div>
      )}
    </div>
  );
}
