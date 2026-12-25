"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { apiFetchClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/ApiResponse";

type LogoutResponse = {
  whoLoggedOut: string;
};

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetchClient<ApiResponse<LogoutResponse>>(
        "/auth/logout",
        {
          method: "POST",
        },
      );
      if (!response.success) {
        throw new Error(
          response.message || "Unable to logout. Please try again.",
        );
      }

      if (response?.data?.whoLoggedOut === "rrb") {
        router.replace("/sp");
      } else {
        router.replace("/sso");
      }
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Logout failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
      >
        <LogOut size={19} />
        {loading ? "Logging out..." : "Logout"}
      </button>

      {error && (
        <p role="alert" className="mt-2 px-4 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
