
import { apiRequest, type ApiOptions } from "./api-core";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

export async function apiFetchClient<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  return apiRequest<T>(
    `${API_URL}${endpoint}`,
    {
      ...options,
      credentials: "include",
    },
  );
}
