import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import SPMasterClient from "./SPMasterClient";

type SPStatistics = {
  totalSPs: number;
  activeSPs: number;
  transferredSPs: number;
  retiredSPs: number;
  inactiveSPs: number;
  resignedSPs: number;
};

export default async function SPMasterPage() {
  let initialStatistics: SPStatistics | null = null;
  let initialStatsError = "";

  try {
    const response = await apiFetchServer<ApiResponse<SPStatistics>>(
      "/rrb-users/statistics",
      {
        method: "GET",
        cache: "no-store",
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || "Failed to get SP statistics.");
    }

    initialStatistics = response.data;
  } catch (error) {
    initialStatsError =
      error instanceof Error
        ? error.message
        : "Unable to get statistics.";
  }

  return (
    <SPMasterClient
      initialStatistics={initialStatistics}
      initialStatsError={initialStatsError}
    />
  );
}