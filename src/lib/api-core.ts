
export type ApiResponseType =
  | "json"
  | "blob"
  | "arrayBuffer"
  | "text";

export interface ApiOptions
  extends Omit<RequestInit, "body" | "headers"> {
  body?: unknown;
  headers?: HeadersInit;
  responseType?: ApiResponseType;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function prepareBody(
  body: unknown,
  headers: Headers,
): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }

  // Don't set Content-Type manually for FormData.
  // The browser/Node fetch implementation adds the boundary.
  if (
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    typeof body === "string" ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  ) {
    return body as BodyInit;
  }

  headers.set("Content-Type", "application/json");
  return JSON.stringify(body);
}

export async function apiRequest<T>(
  url: string,
  options: ApiOptions = {},
  defaultHeaders?: HeadersInit,
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    responseType = "json",
    ...fetchOptions
  } = options;

  const headers = new Headers(defaultHeaders);

  new Headers(customHeaders).forEach((value, key) => {
    headers.set(key, value);
  });

  const requestBody = prepareBody(body, headers);

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body: requestBody,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorData: unknown = errorText;

    try {
      errorData = errorText ? JSON.parse(errorText) : null;
    } catch {
      // Keep the original text response.
    }

    const message =
      typeof errorData === "object" &&
      errorData !== null &&
      "message" in errorData
        ? String((errorData as { message: unknown }).message)
        : `API request failed: ${response.status}`;

    throw new ApiError(message, response.status, errorData);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  switch (responseType) {
    case "blob":
      return (await response.blob()) as T;

    case "arrayBuffer":
      return (await response.arrayBuffer()) as T;

    case "text":
      return (await response.text()) as T;

    case "json":
    default:
      return (await response.json()) as T;
  }
}
