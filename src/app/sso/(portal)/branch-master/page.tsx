import { apiFetchServer } from "@/lib/api";
import type { ApiResponse } from "@/types/ApiResponse";
import BranchMasterClient from "./BranchMasterClient";

type BranchStatistics = {
  totalBranches: number;
  totalBanks: number;
  totalNetworks: number;
  totalZones: number;
  activeBranches: number;
  inactiveBranches: number;
};

export default async function BranchMasterPage() {
  let initialStatistics: BranchStatistics | null = null;
  let initialStatsError = "";

  try {
    const response = await apiFetchServer<ApiResponse<BranchStatistics>>(
      "/branch-master/statistics",
      {
        method: "GET",
        cache: "no-store",
      },
    );

    if (!response.success || !response.data) {
      throw new Error(
        response.message || "Failed to load branch statistics.",
      );
    }

    initialStatistics = response.data;
  } catch (error) {
    initialStatsError =
      error instanceof Error
        ? error.message
        : "Failed to load statistics.";
  }

  return (
    <BranchMasterClient
      initialStatistics={initialStatistics}
      initialStatsError={initialStatsError}
    />
  );
}