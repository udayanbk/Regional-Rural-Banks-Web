import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import ExaminationClient from "./ExaminationClient";

interface TrainingDetails {
  trainingComplete: boolean | null;
  trainingStatus: string | null;
}

interface ExaminationDetails {
  urn: string | null;
  examStatus: string | null;
  preferredLanguageId: number | null;
  spLanguageId: number | null;
  examDate1: string | null;
  examDate2: string | null;
  examDate3: string | null;
  preferredLocation: string | null;
  paymentMode: string | null;
  spRemarks: string | null;
  examAppearedDate: string | null;
  examEndDate: string | null;
  examEnrollmentNo: string | null;
  examinationBatchNo: string | null;
  batchId: string | null;
  examResultDate: string | null;
  examResult: string | null;
  examMarks: number | null;
  scoreCardRegNo: string | null;
  applicationId: number | null;
  applicationNumber: string | null;
}

interface ExaminationPageData {
  applicationId: number;
  applicationNumber: string | null;
  examination: ExaminationDetails | null;
  examLanguages: ExamLanguage[];
  examCenters: ExamCenter[];
  requestSubmitted: boolean;
}

interface ExamLanguage {
  id: number;
  language: string | null;
}

interface ExamCenter {
  id: number;
  center: string;
  district: string | null;
  state: string | null;
  pincode: string | null;
  address1: string | null;
  address2: string | null;
  address3: string | null;
}

interface TrainingApiData {
  training: TrainingDetails | null;
}

export default async function SPExaminationPage() {
  let initialTraining: TrainingDetails | null = null;
  let initialExaminationData: ExaminationPageData | null = null;
  let initialError = "";

  try {
    const [trainingResponse, examResponse] = await Promise.all([
      apiFetchServer<ApiResponse<TrainingApiData>>(
        "/sp-applications/sp/training",
        { method: "GET", cache: "no-store" },
      ),
      apiFetchServer<ApiResponse<ExaminationPageData>>(
        "/sp-applications/sp/examination",
        { method: "GET", cache: "no-store" },
      ),
    ]);

    if (!trainingResponse?.success || !trainingResponse.data) {
      throw new Error(
        trainingResponse?.message || "Unable to get training details.",
      );
    }

    if (!examResponse?.success || !examResponse.data) {
      throw new Error(
        examResponse?.message || "Unable to get examination details.",
      );
    }

    initialTraining = trainingResponse.data.training ?? null;
    initialExaminationData = examResponse.data;
  } catch (error) {
    initialError =
      error instanceof Error
        ? error.message
        : "Unable to load examination details.";
  }

  return (
    <ExaminationClient
      initialTraining={initialTraining}
      initialExaminationData={initialExaminationData}
      initialError={initialError}
    />
  );
}