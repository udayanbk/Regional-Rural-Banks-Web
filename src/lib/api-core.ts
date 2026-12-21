
import {
  createEncryptionContext,
  encryptPayload,
  decryptPayload,
  type EncryptedPayload,
} from './encryption';

export type ApiResponseType =
  | 'json'
  | 'blob'
  | 'arrayBuffer'
  | 'text';

export interface ApiOptions
  extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown;
  headers?: HeadersInit;
  responseType?: ApiResponseType;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function isBinaryOrRawBody(body: unknown): boolean {
  return (
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    typeof body === 'string' ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  );
}

function prepareRawBody(
  body: unknown,
  headers: Headers,
): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }

  if (isBinaryOrRawBody(body)) {
    return body as BodyInit;
  }

  headers.set('Content-Type', 'application/json');

  return JSON.stringify(body);
}

async function readResponseData(
  response: Response,
  responseType: ApiResponseType,
  encryptionKey?: CryptoKey,
): Promise<unknown> {
  switch (responseType) {
    case 'blob':
      return response.blob();

    case 'arrayBuffer':
      return response.arrayBuffer();

    case 'text':
      return response.text();

    case 'json': {
      const data = await response.json();

      if (
        encryptionKey &&
        typeof data === 'object' &&
        data !== null &&
        'response' in data
      ) {
        return decryptPayload(
          (data as { response: EncryptedPayload }).response,
          encryptionKey,
        );
      }

      return data;
    }

    default:
      return response.json();
  }
}

export async function apiRequest<T>(
  url: string,
  options: ApiOptions = {},
  defaultHeaders?: HeadersInit,
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    responseType = 'json',
    ...fetchOptions
  } = options;

  const headers = new Headers(defaultHeaders);

  new Headers(customHeaders).forEach((value, key) => {
    headers.set(key, value);
  });

  const shouldEncrypt =
    responseType === 'json' &&
    !(body !== undefined && body !== null && isBinaryOrRawBody(body));

  let encryptionKey: CryptoKey | undefined;
  let requestBody: BodyInit | undefined;

  if (shouldEncrypt) {
    const context = await createEncryptionContext();

    encryptionKey = context.key;

    headers.set(
      'x-client-public-key',
      context.clientPublicKey,
    );

    if (body !== undefined && body !== null) {
      const encryptedPayload = await encryptPayload(
        body,
        encryptionKey,
      );

      headers.set('Content-Type', 'application/json');

      requestBody = JSON.stringify({
        payload: encryptedPayload,
      });
    }
  } else {
    requestBody = prepareRawBody(body, headers);
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body: requestBody,
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorData = await readResponseData(
      response,
      responseType,
      encryptionKey,
    ).catch(async () => response.statusText);

    const message =
      typeof errorData === 'object' &&
      errorData !== null &&
      'message' in errorData
        ? String((errorData as { message: unknown }).message)
        : `API request failed: ${response.status}`;

    throw new ApiError(
      message,
      response.status,
      errorData,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await readResponseData(
    response,
    responseType,
    encryptionKey,
  )) as T;
}
