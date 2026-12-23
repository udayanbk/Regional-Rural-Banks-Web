import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import SPApplicationDetailsClient from "./SPApplicationDetailsClient";

type DocumentKey =
  | "candidate_photo"
  | "candidate_signature"
  | "pan_card"
  | "address_proof"
  | "education_proof"
  | "emp_id_card"
  | "other_doc";

type TrainingDetails = {
  trainingHrsSelected: number | null;
  trainingHrsCompleted: number | null;
  trainingComplete: boolean | null;
  trainingPayment: boolean | null;
  trainingStatus: string | null;
};

type DocumentMetadata = {
  uploaded: boolean;
  documentId?: number;
  mimeType?: string;
  fileName?: string;
  actualFileName?: string;
};

type ApplicationDocumentsData = {
  applicationId: number;
  applicationStatus: string;
  applicationNumber: string;
  training: TrainingDetails;
  urn: string | null;
  documents: Partial<Record<DocumentKey, DocumentMetadata>>;
  userRole: string;
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SPApplicationDetailsPage({ params }: Props) {
  const { id } = await params;
  const applicationId = Number(id);

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    return (
      <SPApplicationDetailsClient
        applicationId={id}
        initialData={null}
        initialError="Invalid application ID."
      />
    );
  }

  try {
    const response = await apiFetchServer<
      ApiResponse<ApplicationDocumentsData>
    >(`/sp-applications/${applicationId}/documents/sso`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || "Unable to load application details.");
    }

    return (
      <SPApplicationDetailsClient
        applicationId={id}
        initialData={response.data}
        initialError=""
      />
    );
  } catch (error) {
    return (
      <SPApplicationDetailsClient
        applicationId={id}
        initialData={null}
        initialError={
          error instanceof Error
            ? error.message
            : "Unable to load application details."
        }
      />
    );
  }
}