import { normalizeAuthUser } from "./auth-normalization";

export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  messageGujarati?: string;
  error?: string;
}

export class ApiError extends Error {
  statusCode: number;
  messageGujarati?: string;
  originalError?: any;
  isTimeout: boolean;
  isNetworkError: boolean;
  isAuthError: boolean;

  constructor(
    statusCode: number,
    message: string,
    messageGujarati?: string,
    originalError?: any,
    isTimeout = false,
    isNetworkError = false,
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.messageGujarati = messageGujarati;
    this.originalError = originalError;
    this.isTimeout = isTimeout;
    this.isNetworkError = isNetworkError;
    this.isAuthError = statusCode === 401 || statusCode === 403;
  }
}

export interface TenantHeaders {
  organizationId?: string;
  companyId?: string;
  branchId?: string;
  financialYearId?: string;
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuthRedirect?: boolean;
}

const DEFAULT_TIMEOUT_MS = 60000; // 60s to accommodate cloud cold starts (Render/Fly)

export const getStoredToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("billing_auth_token");
};

export const getStoredRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("billing_refresh_token");
};

export const setStoredTokens = (accessToken: string, refreshToken?: string) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("billing_auth_token", accessToken);
    if (refreshToken) {
      localStorage.setItem("billing_refresh_token", refreshToken);
    }
  } catch {
    // Storage failover
  }
};

const getStoredTenant = (): TenantHeaders => {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("billing_tenant_context");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const CONFIGURED_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"
).replace(/\/$/, "");

/**
 * Resolves the backend API base URL.
 * When accessed from another device over LAN, replaces localhost/127.0.0.1
 * with the browser's current hostname dynamically (no hardcoded IP).
 */
function resolveApiBase(): string {
  const base =
    CONFIGURED_API_BASE && /^https?:\/\//i.test(CONFIGURED_API_BASE)
      ? CONFIGURED_API_BASE
      : process.env.API_INTERNAL_URL && /^https?:\/\//i.test(process.env.API_INTERNAL_URL)
        ? process.env.API_INTERNAL_URL.replace(/\/$/, "")
        : "http://localhost:4000/api/v1";

  if (typeof window !== "undefined") {
    try {
      const parsed = new URL(base);
      const browserHost = window.location.hostname;
      if (
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
        browserHost &&
        browserHost !== "localhost" &&
        browserHost !== "127.0.0.1"
      ) {
        parsed.hostname = browserHost;
        return parsed.toString().replace(/\/$/, "");
      }
    } catch {
      // Fallback to configured base if URL parsing fails
    }
  }

  return base;
}

/** Bumped by writes so a refetch after a mutation never reuses a list GET that started earlier. */
let getEpoch = 0;
/** Bumped on login/logout/company-switch so an in-flight token refresh cannot restore a stale session. */
let sessionEpoch = 0;
const inflightGets = new Map<string, Promise<unknown>>();
const sessionGetCache = new Map<string, { value: unknown; expiresAt: number }>();
const SESSION_CACHE_TTL_MS = 2 * 60 * 1000;
const SESSION_CACHE_MAX_ENTRIES = 200;
const SESSION_CACHEABLE_PREFIXES = [
  "/auth/me",
  "/tenants/company",
  "/tenants/companies",
  "/tenants/branches",
  "/tenants/financial-years",
  "/tenants/warehouses",
  "/masters/warehouses",
  "/warehouses",
  "/units",
  "/masters/units",
  "/categories",
  "/masters/categories",
  "/hsn",
  "/masters/hsn",
  "/accounting/groups",
  "/ledger-groups",
  "/invoice-settings",
  "/notifications/unread-count",
];

function isSessionCacheablePath(path: string): boolean {
  const clean = path.split("?")[0].replace(/^\/api\/v1/, "");
  return SESSION_CACHEABLE_PREFIXES.some(
    (prefix) => clean === prefix || clean.startsWith(`${prefix}/`),
  );
}

function invalidateInflightGets() {
  getEpoch += 1;
  inflightGets.clear();
  sessionGetCache.clear();
}

export function clearApiCache() {
  sessionEpoch += 1;
  refreshPromise = null;
  lastRefreshCompletedAt = 0;
  invalidateInflightGets();
}

function tenantScopeKey(custom?: TenantHeaders): string {
  const tenant = { ...getStoredTenant(), ...custom };
  return [
    tenant.organizationId || "",
    tenant.companyId || "",
    tenant.branchId || "",
    tenant.financialYearId || "",
  ].join("|");
}

function normalizedGetKey(fullPath: string, tenant?: TenantHeaders, timeoutMs?: number): string {
  const qIndex = fullPath.indexOf("?");
  let pathKey = fullPath;
  if (qIndex !== -1) {
    const params = new URLSearchParams(fullPath.slice(qIndex + 1));
    const sorted = [...params.entries()].sort((a, b) =>
      a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0]),
    );
    pathKey = `${fullPath.slice(0, qIndex)}?${sorted.map(([k, v]) => `${k}=${v}`).join("&")}`;
  }
  return `${getEpoch}|${pathKey}|${tenantScopeKey(tenant)}|${timeoutMs ?? ""}`;
}

let isRedirectingToLogin = false;

export function handleUnauthorized(redirectTarget?: string) {
  if (typeof window === "undefined" || isRedirectingToLogin) return;
  if (window.location.pathname.startsWith("/login")) return;

  isRedirectingToLogin = true;
  sessionEpoch += 1;
  refreshPromise = null;
  lastRefreshCompletedAt = 0;
  invalidateInflightGets();
  try {
    localStorage.removeItem("billing_auth_token");
    localStorage.removeItem("billing_refresh_token");
    localStorage.removeItem("billing_user_profile");
    localStorage.removeItem("billing_tenant_context");
    localStorage.removeItem("billing_workspace_cache");
    localStorage.removeItem("billing_support_session");
    sessionStorage.removeItem("billing_workspace_cache");
    sessionStorage.removeItem("billing_me_validated_at");
    sessionStorage.removeItem("billing_subscription_dismissed");
  } catch {
    // Ignore storage errors
  }

  const currentTarget = redirectTarget || (window.location.pathname + window.location.search);
  const redirectParam =
    currentTarget && currentTarget !== "/" && !currentTarget.startsWith("/login")
      ? `?redirect=${encodeURIComponent(currentTarget)}`
      : "";

  // Use replace to avoid browser history trap
  window.location.replace(`/login${redirectParam}`);
}

let refreshPromise: Promise<string | null> | null = null;
let lastRefreshCompletedAt = 0;

export async function refreshSessionToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (refreshPromise) return refreshPromise;

  const existingToken = getStoredToken();
  if (existingToken && Date.now() - lastRefreshCompletedAt < 2000) {
    return existingToken;
  }

  const rawRefreshToken = getStoredRefreshToken();
  if (!rawRefreshToken) return null;

  const startEpoch = sessionEpoch;

  refreshPromise = (async () => {
    try {
      const baseUrl = resolveApiBase();
      const tenant = getStoredTenant();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (tenant.organizationId) headers["x-organization-id"] = tenant.organizationId;
      if (tenant.companyId) headers["x-company-id"] = tenant.companyId;
      if (tenant.branchId) headers["x-branch-id"] = tenant.branchId;

      const res = await fetch(`${baseUrl}/auth/refresh-token?responseMode=compact`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          refreshToken: rawRefreshToken,
          companyId: tenant.companyId,
          branchId: tenant.branchId,
        }),
      });

      if (!res.ok) {
        return null;
      }

      const data = await res.json();
      // Never restore a logged-out session or overwrite a newly switched company/user
      if (sessionEpoch !== startEpoch || !getStoredRefreshToken()) {
        return null;
      }
      if (data?.accessToken) {
        setStoredTokens(data.accessToken, data.refreshToken);
        lastRefreshCompletedAt = Date.now();
        if (data?.user) {
          try {
            const normalizedUser = normalizeAuthUser(data.user);
            if (normalizedUser) {
              localStorage.setItem("billing_user_profile", JSON.stringify(normalizedUser));
            }
          } catch {}
        }
        return data.accessToken as string;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
  customTenant?: TenantHeaders,
  idempotencyKey?: string,
): Promise<T> {
  const token = getStoredToken();
  const tenant = { ...getStoredTenant(), ...customTenant };

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body !== undefined && options.body !== null) {
    if (isFormData) {
      delete headers["Content-Type"];
    } else if (!headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (tenant.organizationId) {
    headers["x-organization-id"] = tenant.organizationId;
  }
  if (tenant.companyId) {
    headers["x-company-id"] = tenant.companyId;
  }
  if (tenant.branchId) {
    headers["x-branch-id"] = tenant.branchId;
  }
  if (tenant.financialYearId) {
    headers["x-financial-year-id"] = tenant.financialYearId;
  }
  if (idempotencyKey) {
    headers["idempotency-key"] = idempotencyKey;
    headers["x-idempotency-key"] = idempotencyKey;
  }

  let cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath.startsWith("/api/v1/")) {
    cleanPath = cleanPath.slice(7); // strip redundant "/api/v1"
  }
  const url = `${resolveApiBase()}${cleanPath}`;

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  if (options.signal) {
    options.signal.addEventListener("abort", () => {
      controller.abort();
    });
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (fetchError: any) {
    clearTimeout(timeoutId);
    if (timedOut || fetchError?.name === "AbortError") {
      throw new ApiError(
        408,
        `Request to ${cleanPath} timed out after ${Math.round(timeoutMs / 1000)}s. If the backend is on a free tier (Render), it may be waking up from sleep. Please try again in a few moments.`,
        undefined,
        fetchError,
        true,
        false,
      );
    }
    // Network failure (offline, connection refused, or DNS resolution failure)
    throw new ApiError(
      0,
      `Unable to reach backend server (${fetchError?.message || "Connection failed"}).`,
      undefined,
      fetchError,
      false,
      true,
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const isAuthRoute =
      cleanPath.startsWith("/auth/login") ||
      cleanPath.startsWith("/auth/register") ||
      cleanPath.startsWith("/auth/refresh") ||
      cleanPath.startsWith("/auth/otp");

    if (
      response.status === 401 &&
      !isAuthRoute &&
      typeof window !== "undefined" &&
      Boolean(getStoredRefreshToken())
    ) {
      const latestStoredToken = getStoredToken();
      const refreshedAccessToken =
        latestStoredToken && latestStoredToken !== token
          ? latestStoredToken
          : await refreshSessionToken();
      if (refreshedAccessToken) {
        const retryHeaders: Record<string, string> = {
          ...headers,
          Authorization: `Bearer ${refreshedAccessToken}`,
        };
        const retryController = new AbortController();
        const retryTimeoutId = setTimeout(() => retryController.abort(), timeoutMs);
        try {
          const retryRes = await fetch(url, {
            ...options,
            headers: retryHeaders,
            signal: options.signal ?? retryController.signal,
          });
          if (retryRes.ok) {
            const contentType = retryRes.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              return retryRes.json();
            }
            return retryRes.text() as unknown as T;
          }
          response = retryRes;
        } catch {
          // If retry network fails, keep original 401 response to proceed
        } finally {
          clearTimeout(retryTimeoutId);
        }
      }
    }

    let errBody: any = null;
    try {
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        errBody = await response.json();
      } else {
        const text = await response.text();
        errBody = { message: text || response.statusText };
      }
    } catch {
      errBody = { message: response.statusText || `HTTP ${response.status}` };
    }

    const profileRole = (() => {
      try {
        const raw = localStorage.getItem("billing_user_profile");
        return raw ? JSON.parse(raw)?.role : undefined;
      } catch {
        return undefined;
      }
    })();
    const isPlatformAdmin = profileRole === "SUPER_ADMIN";
    const tenantScopedKick =
      errBody?.error === "TENANT_SUSPENDED" || errBody?.error === "SESSION_REVOKED";

    if (
      !(isPlatformAdmin && tenantScopedKick) &&
      (response.status === 401 ||
        (response.status === 403 &&
          (tenantScopedKick || errBody?.error === "ACCOUNT_DEACTIVATED"))) &&
      typeof window !== "undefined" &&
      !options.skipAuthRedirect
    ) {
      handleUnauthorized();
    }

    const message = Array.isArray(errBody?.message)
      ? errBody.message.join(", ")
      : errBody?.message || response.statusText || `Request failed with status ${response.status}`;

    throw new ApiError(
      response.status,
      message,
      errBody?.messageGujarati,
      errBody,
      false,
      false,
    );
  }

  // Check if content-type is json
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return response.text() as unknown as T;
}

export const apiClient = {
  getBaseUrl(): string {
    return resolveApiBase();
  },

  get<T>(
    path: string,
    params?: Record<string, any>,
    tenant?: TenantHeaders,
    options?: RequestOptions,
  ): Promise<T> {
    let fullPath = path;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          searchParams.append(key, String(val));
        }
      });
      const queryStr = searchParams.toString();
      if (queryStr) {
        fullPath += (path.includes("?") ? "&" : "?") + queryStr;
      }
    }
    // An explicit abort signal must stay private to that caller.
    if (options?.signal) {
      return request<T>(fullPath, { method: "GET", ...options }, tenant);
    }

    const requestEpoch = getEpoch;
    const key = normalizedGetKey(fullPath, tenant, options?.timeoutMs);
    const cacheable = isSessionCacheablePath(fullPath);
    if (cacheable) {
      const cached = sessionGetCache.get(key);
      if (cached && cached.expiresAt > Date.now()) {
        return Promise.resolve(cached.value as T);
      }
    }

    const existing = inflightGets.get(key);
    if (existing) return existing as Promise<T>;

    const promise = request<T>(fullPath, { method: "GET", ...options }, tenant)
      .then((res) => {
        if (cacheable && requestEpoch === getEpoch) {
          if (sessionGetCache.size >= SESSION_CACHE_MAX_ENTRIES) {
            const oldestKey = sessionGetCache.keys().next().value;
            if (oldestKey !== undefined) sessionGetCache.delete(oldestKey);
          }
          sessionGetCache.set(key, {
            value: res,
            expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
          });
        }
        return res;
      })
      .finally(() => {
        if (inflightGets.get(key) === promise) inflightGets.delete(key);
      });
    inflightGets.set(key, promise);
    return promise;
  },

  post<T>(
    path: string,
    body?: any,
    tenant?: TenantHeaders,
    idempotencyKey?: string,
    options?: RequestOptions,
  ): Promise<T> {
    invalidateInflightGets();
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return request<T>(
      path,
      {
        method: "POST",
        body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        ...options,
      },
      tenant,
      idempotencyKey,
    );
  },

  put<T>(
    path: string,
    body?: any,
    tenant?: TenantHeaders,
    options?: RequestOptions,
  ): Promise<T> {
    invalidateInflightGets();
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return request<T>(
      path,
      {
        method: "PUT",
        body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        ...options,
      },
      tenant,
    );
  },

  patch<T>(
    path: string,
    body?: any,
    tenant?: TenantHeaders,
    options?: RequestOptions,
  ): Promise<T> {
    invalidateInflightGets();
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    return request<T>(
      path,
      {
        method: "PATCH",
        body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        ...options,
      },
      tenant,
    );
  },

  delete<T>(
    path: string,
    tenant?: TenantHeaders,
    options?: RequestOptions,
  ): Promise<T> {
    invalidateInflightGets();
    return request<T>(path, { method: "DELETE", ...options }, tenant);
  },

  async downloadCsv(
    path: string,
    filename: string,
    params?: Record<string, any>,
    options?: RequestOptions,
  ): Promise<void> {
    let fullPath = path;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          searchParams.append(key, String(val));
        }
      });
      const queryStr = searchParams.toString();
      if (queryStr) {
        fullPath += (path.includes("?") ? "&" : "?") + queryStr;
      }
    }

    const token = getStoredToken();
    const tenant = getStoredTenant();
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (tenant.organizationId)
      headers["x-organization-id"] = tenant.organizationId;
    if (tenant.companyId) headers["x-company-id"] = tenant.companyId;
    if (tenant.branchId) headers["x-branch-id"] = tenant.branchId;
    if (tenant.financialYearId)
      headers["x-financial-year-id"] = tenant.financialYearId;

    const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    let cleanDownloadPath = fullPath.startsWith("/") ? fullPath : `/${fullPath}`;
    if (cleanDownloadPath.startsWith("/api/v1/")) {
      cleanDownloadPath = cleanDownloadPath.slice(7);
    }
    const downloadUrl = `${resolveApiBase()}${cleanDownloadPath}`;

    let res: Response;
    try {
      res = await fetch(downloadUrl, {
        headers,
        signal: controller.signal,
      });
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err?.name === "AbortError") {
        throw new Error(`Report download timed out after ${timeoutMs}ms`);
      }
      throw new Error(`Failed to download report: ${err?.message || "Connection failed"}`);
    } finally {
      clearTimeout(timeoutId);
    }

    if (res.status === 401 && typeof window !== "undefined" && Boolean(getStoredRefreshToken())) {
      const refreshedAccessToken = await refreshSessionToken();
      if (refreshedAccessToken) {
        const retryController = new AbortController();
        const retryTimeout = setTimeout(() => retryController.abort(), timeoutMs);
        try {
          res = await fetch(downloadUrl, {
            headers: { ...headers, Authorization: `Bearer ${refreshedAccessToken}` },
            signal: retryController.signal,
          });
        } finally {
          clearTimeout(retryTimeout);
        }
      }
    }

    if (res.status === 401 && typeof window !== "undefined" && !options?.skipAuthRedirect) {
      handleUnauthorized();
    }

    if (!res.ok) {
      throw new Error(`Failed to download report: ${res.statusText}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  refreshToken(): Promise<string | null> {
    return refreshSessionToken();
  },

  clearCache(): void {
    clearApiCache();
  },
};

export function extractList<T = any>(res: any): T[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  if (Array.isArray(res.data)) return res.data;
  return [];
}
