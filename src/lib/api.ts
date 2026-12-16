import "server-only";

import { cookies } from "next/headers";
import { apiRequest, type ApiOptions } from "./api-core";

const API_URL = process.env.API_INTERNAL_URL;

if (!API_URL) {
  throw new Error("API_INTERNAL_URL is not configured");
}

export async function apiFetchServer<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const cookieStore = await cookies();

  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  return apiRequest<T>(
    `${API_URL}${endpoint}`,
    options,
    cookieHeader ? { Cookie: cookieHeader } : undefined,
  );
}
