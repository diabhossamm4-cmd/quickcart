import { APP_CONFIG } from "../config/appConfig";
import { ApiError, ApiErrorCode } from "../types";

/**
 * Typed error class implementing the unified ApiError contract.
 */
export class AppApiError extends Error implements ApiError {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    code: ApiErrorCode,
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "AppApiError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function isAppApiError(err: unknown): err is AppApiError {
  return err instanceof AppApiError;
}

function mapStatusToErrorCode(status: number): ApiErrorCode {
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "OUT_OF_STOCK";
  if (status === 408 || status === 504) return "TIMEOUT";
  if (status >= 400 && status < 500) return "VALIDATION_ERROR";
  return "SERVER_ERROR";
}

export function normalizeError(err: unknown): AppApiError {
  if (isAppApiError(err)) {
    return err;
  }
  if (err instanceof Error) {
    if (err.name === "AbortError") {
      return new AppApiError("TIMEOUT", "Request timed out or was cancelled", 504);
    }
    return new AppApiError("NETWORK_ERROR", err.message || "Network error", 0);
  }
  return new AppApiError("SERVER_ERROR", "An unexpected error occurred", 500);
}

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
  retries?: number;
}

/**
 * Unified HTTP client with timeout, AbortSignal forwarding, retry on transient GET errors,
 * and normalized AppApiError responses.
 */
export class ApiClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private readonly defaultRetries: number;

  constructor(
    baseUrl: string = APP_CONFIG.apiBaseUrl,
    defaultTimeoutMs: number = APP_CONFIG.apiTimeoutMs,
    defaultRetries: number = APP_CONFIG.apiMaxRetries
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.defaultTimeoutMs = defaultTimeoutMs;
    this.defaultRetries = defaultRetries;
  }

  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>("GET", path, undefined, options);
  }

  async post<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>("POST", path, body, { ...options, retries: 0 });
  }

  async put<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>("PUT", path, body, { ...options, retries: 0 });
  }

  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>("DELETE", path, undefined, { ...options, retries: 0 });
  }

  private async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    const maxRetries =
      options?.retries ?? (method === "GET" ? this.defaultRetries : 0);
    const timeoutMs = options?.timeoutMs ?? this.defaultTimeoutMs;
    const url = `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

    let lastError: AppApiError | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (options?.signal?.aborted) {
        throw new AppApiError("TIMEOUT", "Request was cancelled", 504);
      }

      const controller = new AbortController();
      const onExternalAbort = () => controller.abort();
      options?.signal?.addEventListener("abort", onExternalAbort, { once: true });

      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          method,
          headers: {
            Accept: "application/json",
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
            ...options?.headers,
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        options?.signal?.removeEventListener("abort", onExternalAbort);

        const text = await response.text();
        let parsed: unknown = null;
        if (text) {
          try {
            parsed = JSON.parse(text);
          } catch {
            parsed = null;
          }
        }

        if (!response.ok) {
          const errPayload = parsed as Partial<ApiError> | null;
          const apiErr = new AppApiError(
            errPayload?.code ?? mapStatusToErrorCode(response.status),
            errPayload?.message ?? `Request failed with status ${response.status}`,
            response.status,
            errPayload?.fieldErrors
          );

          if (response.status >= 500 && attempt < maxRetries) {
            lastError = apiErr;
            continue;
          }
          throw apiErr;
        }

        return parsed as T;
      } catch (err) {
        clearTimeout(timeoutId);
        options?.signal?.removeEventListener("abort", onExternalAbort);

        const normalized = normalizeError(err);
        lastError = normalized;

        const isTransient =
          normalized.code === "NETWORK_ERROR" ||
          normalized.code === "TIMEOUT" ||
          normalized.status >= 500;

        if (!isTransient || attempt >= maxRetries || options?.signal?.aborted) {
          throw normalized;
        }
      }
    }

    throw lastError ?? new AppApiError("SERVER_ERROR", "Request failed", 500);
  }
}

export const apiClient = new ApiClient();
