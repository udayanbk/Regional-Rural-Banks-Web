
import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import SPApplicationsClient from "./SPApplicationsClient";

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

type ApplicationsData = {
  applications: SPApplication[];
  total: number;
  userRole: string;
};

export default async function SPApplicationsPage() {
  try {
    const response = await apiFetchServer<ApiResponse<ApplicationsData>>(
      "/sp-applications",
      {
        method: "GET",
        cache: "no-store",
      },
    );

    if (!response.success || !response.data) {
      throw new Error(
        response.message || "Unable to retrieve SP applications.",
      );
    }

    return (
      <SPApplicationsClient
        initialApplications={response.data.applications ?? []}
        initialTotal={response.data.total ?? 0}
        initialUserRole={response.data.userRole ?? ""}
      />
    );
  } catch (error) {
    return (
      <SPApplicationsClient
        initialApplications={[]}
        initialTotal={0}
        initialUserRole=""
        initialError={
          error instanceof Error
            ? error.message
            : "Something went wrong while retrieving applications."
        }
      />
    );
  }
}
