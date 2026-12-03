import "server-only";

import axios, { isAxiosError } from "axios";
import { getAccessToken } from "./session";

/** Successful response body from the API: `{ data: T }`. */
export interface ApiSuccess<T> {
  data: T;
}

/** One invalid field in a 400 VALIDATION_ERROR response. */
export interface ApiErrorDetail {
  field: string;
  code: string;
  message: string;
}

/** Error response body from the API: `{ error: { code, message, details? } }`. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

/** Codes this app adds for failures that have no API error body. */
export const ClientErrorCode = {
  /** The API could not be reached or did not answer in time. */
  NETWORK_ERROR: "NETWORK_ERROR",
  /** The API answered with a body that is not in the expected format. */
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

/** Any failed API call. `status` is undefined when there was no response. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status?: number,
    readonly details: ApiErrorDetail[] = [],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiError";
  }
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof (body as ApiErrorBody).error?.code === "string"
  );
}

function toApiError(error: unknown): ApiError {
  if (!isAxiosError(error)) {
    return new ApiError(
      ClientErrorCode.UNKNOWN_ERROR,
      "Unexpected error while calling the API",
      undefined,
      [],
      { cause: error },
    );
  }

  const response = error.response;
  if (!response) {
    return new ApiError(
      ClientErrorCode.NETWORK_ERROR,
      "Could not reach the API",
      undefined,
      [],
      { cause: error },
    );
  }

  if (isApiErrorBody(response.data)) {
    const { code, message, details } = response.data.error;
    return new ApiError(code, message, response.status, details ?? [], {
      cause: error,
    });
  }

  return new ApiError(
    ClientErrorCode.UNKNOWN_ERROR,
    `API responded with status ${response.status}`,
    response.status,
    [],
    { cause: error },
  );
}

const baseURL = process.env.API_URL;
if (!baseURL) {
  throw new Error(
    "API_URL is not set. Add it to .env.local (see .env.example).",
  );
}

/**
 * Axios instance for the fakebuck API. Server-only (BFF): the browser never
 * calls the API directly. Every failed request rejects with an ApiError.
 */
export const api = axios.create({
  baseURL,
  timeout: 10_000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Sends the signed-in user's token with every request:
 * `Authorization: Bearer <access_token cookie>`. Without the cookie (signed
 * out, or login/register) the request goes without it, and protected
 * endpoints answer 401. A request that already sets Authorization keeps it.
 *
 * Reads cookies(), so API calls must run during a request (Server Component,
 * Server Action, Route Handler), not inside "use cache".
 */
api.interceptors.request.use(async (config) => {
  if (!config.headers.has("Authorization")) {
    const token = await getAccessToken();
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
