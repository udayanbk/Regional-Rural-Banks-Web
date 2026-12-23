import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import TrainingClient from "./TrainingClient";

interface TrainingDetails {
  trainingStartDate: string | null;
  trainingEndDate: string | null;
  trainingHrsSelected: number | null;
  trainingHrsCompleted: number | null;
  trainingComplete: boolean | null;
  trainingPayment: boolean | null;
  trainingStatus: string | null;
  tccGeneratedDate: string | null;
  paymentDate: string | null;
  trainingCompletedDate: string | null;
}

export default async function SPTrainingPage() {
  let initialTraining: TrainingDetails | null = null;
  let initialError = "";

  try {
    const response = await apiFetchServer<
      ApiResponse<{ training: TrainingDetails }>
    >("/sp-applications/sp/training", {
      method: "GET",
      cache: "no-store",
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || "Unable to get training details.");
    }

    initialTraining = response.data.training;
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Something went wrong.";
  }

  return (
    <TrainingClient
      initialTraining={initialTraining}
      initialError={initialError}
    />
  );
}