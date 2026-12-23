"use client";

import { formatDate } from "@/lib/date-utils";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { apiClient, setStoredTokens } from "../lib/api-client";
import { normalizeAuthUser } from "../lib/auth-normalization";

export interface UserProfile {
  id: string;
  name: string;
  fullName?: string;
  email?: string;
  phone: string;
  username?: string;
  role?: string;
  customRoleId?: string;
  customRoleName?: string;
  dataScope?: "OWN_RECORDS" | "ASSIGNED_BRANCH" | "ALL_ORGANIZATION";
  maxInvoiceAmount?: number | null;
  maxDiscountPercent?: number | null;
  canOverridePrice?: boolean;
  permissions?: Record<string, Record<string, boolean>>;
}

export interface CompanyInfo {
  id: string;
  legalName: string;
  tradeName?: string;
  gstin?: string;
  pan?: string;
  stateCode?: string;
  city?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  addressLine1?: string;
  addressLine2?: string;
  address?: string;
  pincode?: string;
  district?: string;
  logoUrl?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  bankBranch?: string;
  upiVpa?: string;
  bankAccountBarcode?: string;
  signatoryName?: string;
  signatoryDesignation?: string;
  signatureUrl?: string;
  enableTds?: boolean;
  enableTcs?: boolean;
  eInvoiceApplicable?: boolean;
  gstRegistered?: boolean;
  businessTypes?: string[];
  industryType?: string;
  registrationType?: string;
  extraDetails?: Record<string, string>;
}

export interface BranchInfo {
  id: string;
  name: string;
  code: string;
  isMainBranch: boolean;
  city?: string;
  stateCode?: string;
}

export interface FinancialYearInfo {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isLocked: boolean;
}

export interface PlanEntitlementsInfo {
  tier: string;
  name: string;
  nameGujarati: string;
  maxCompanies: number;
  currentCount: number;
  canAddCompany: boolean;
  maxBranchesPerCompany: number;
  maxUsers: number;
  subscriptionEnds?: string | null;
  isExpired?: boolean;
  daysRemaining?: number;
  isActive: boolean;
  features: {
    multiCompany: boolean;
    multiBranch: boolean;
    posCounter: boolean;
    manufacturing: boolean;
    distribution: boolean;
    gstrReconciliation: boolean;
    eInvoiceEWay: boolean;
  };
  granularEntitlements?: Record<string, boolean>;
  bypassPlanRestrictions?: boolean;
}

export interface TenantContextState {
  organizationId?: string;
  companyId?: string;
  branchId?: string;
  financialYearId?: string;
}

const WORKSPACE_CACHE_KEY = "billing_workspace_cache";
const LOGOUT_NOTICE_KEY = "billing_logout_notice";
const SUBSCRIPTION_DISMISS_KEY = "billing_subscription_dismissed";
const ME_VALIDATED_AT_KEY = "billing_me_validated_at";
const WORKSPACE_CACHE_TTL_MS = 5 * 60 * 1000;

interface WorkspaceCache {
  companyId: string;
  organizationId?: string;
  companies: CompanyInfo[];
  branches: BranchInfo[];
  financialYears: FinancialYearInfo[];
  entitlements: PlanEntitlementsInfo | null;
  cachedAt?: number;
}

export interface SubscriptionNotice {
  message: string;
  messageGujarati?: string;
  subscriptionEnds?: string | null;
  daysRemaining?: number;
  tier?: string;
}

function readWorkspaceCache(): WorkspaceCache | null {
  if (typeof window === "undefined") return null;
  try {
    // Check localStorage first (shared across all tabs)
    let raw = localStorage.getItem(WORKSPACE_CACHE_KEY);
    // If not in localStorage, check and migrate legacy sessionStorage
    if (!raw) {
      raw = sessionStorage.getItem(WORKSPACE_CACHE_KEY);
      if (raw) {
        localStorage.setItem(WORKSPACE_CACHE_KEY, raw);
        sessionStorage.removeItem(WORKSPACE_CACHE_KEY);
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceCache;
    if (!parsed?.companyId || !Array.isArray(parsed.companies)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeWorkspaceCache(cache: WorkspaceCache) {
  if (typeof window === "undefined") return;
  try {
    const stamped: WorkspaceCache = {
      ...cache,
      cachedAt: cache.cachedAt ?? Date.now(),
    };
    localStorage.setItem(WORKSPACE_CACHE_KEY, JSON.stringify(stamped));
    // Clean up stale copy from sessionStorage so it doesn't cause divergence
    sessionStorage.removeItem(WORKSPACE_CACHE_KEY);
  } catch {
    // Storage failover
  }
}

function clearSessionWorkspace() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(WORKSPACE_CACHE_KEY);
    sessionStorage.removeItem(WORKSPACE_CACHE_KEY);
    sessionStorage.removeItem(SUBSCRIPTION_DISMISS_KEY);
  } catch {
    // Storage failover
  }
}

function clearAuthStorage() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("billing_auth_token");
    localStorage.removeItem("billing_refresh_token");
    localStorage.removeItem("billing_user_profile");
    localStorage.removeItem("billing_tenant_context");
    localStorage.removeItem("billing_support_session");
  } catch {
    // Storage failover
  }
  clearSessionWorkspace();
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isMetadataLoading: boolean;
  workspaceError: string | null;
  lang: "en" | "gu";
  setLang: (lang: "en" | "gu") => void;
  tenantContext: TenantContextState;
  companies: CompanyInfo[];
  branches: BranchInfo[];
  financialYears: FinancialYearInfo[];
  entitlements: PlanEntitlementsInfo | null;
  currentCompany: CompanyInfo | null;
  currentBranch: BranchInfo | null;
  currentFY: FinancialYearInfo | null;
  login: (data: {
    accessToken: string;
    refreshToken?: string;
    user: UserProfile;
    defaultContext?: TenantContextState;
    sseTicket?: string;
  }) => Promise<void>;
  logout: () => void;
  patchUser: (partial: Partial<UserProfile>) => void;
  switchCompany: (companyId: string) => Promise<void>;
  switchBranch: (branchId: string) => Promise<void>;
  switchFinancialYear: (financialYearId: string) => Promise<void>;
  refreshTenantMetadata: () => Promise<void>;
  retryWorkspace: () => Promise<void>;
  createCompany: (dto: any) => Promise<any>;
  hasPermission: (module: string, action: string) => boolean;
  canAccessModule: (module: string) => boolean;
  isModuleEntitled: (moduleKey?: string) => boolean;
  can: (action: string, module: string) => boolean;
  refreshUserProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMetadataLoading, setIsMetadataLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [lang] = useState<"en" | "gu">("en");
  const [tenantContext, setTenantContext] = useState<TenantContextState>({});

  const [companies, setCompanies] = useState<CompanyInfo[]>([]);
  const [branches, setBranches] = useState<BranchInfo[]>([]);
  const [financialYears, setFinancialYears] = useState<FinancialYearInfo[]>([]);
  const [entitlements, setEntitlements] = useState<PlanEntitlementsInfo | null>(null);
  const [subscriptionNotice, setSubscriptionNotice] = useState<SubscriptionNotice | null>(null);

  // In-flight promise refs to deduplicate concurrent metadata & company switch requests
  const inFlightRefreshRef = useRef<Promise<void> | null>(null);
  const inFlightSwitchCompanyRef = useRef<Promise<void> | null>(null);

  const setLang = (_newLang?: "en" | "gu") => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("billing_lang", "en");
        localStorage.removeItem("preferred_language");
        localStorage.removeItem("billing_language");
        document.documentElement.lang = "en";
        document.documentElement.setAttribute("data-lang", "en");
        document.documentElement.classList.add("lang-en");
        document.documentElement.classList.remove("lang-gu");
      } catch {
        // Storage failover
      }
    }
  };

  // Keep document element lang and class synchronized with English-only mode
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = "en";
      document.documentElement.setAttribute("data-lang", "en");
      document.documentElement.classList.add("lang-en");
      document.documentElement.classList.remove("lang-gu");
    }
  }, []);

  const refreshTenantMetadata = useCallback(async () => {
    const storedToken = typeof window !== "undefined" ? localStorage.getItem("billing_auth_token") : null;
    if (!storedToken) {
      setIsMetadataLoading(false);
      return;
    }

    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    setIsMetadataLoading(true);

    const refreshPromise = (async () => {
      try {
        const [compSettled, branchSettled, fySettled] = await Promise.allSettled([
          apiClient.get<any>("/tenants/companies"),
          apiClient.get<BranchInfo[]>("/tenants/branches"),
          apiClient.get<FinancialYearInfo[]>("/tenants/financial-years"),
        ]);

        let hasError = false;
        let lastErrorMsg = "";
        let nextCompanies: CompanyInfo[] | null = null;
        let nextBranches: BranchInfo[] | null = null;
        let nextYears: FinancialYearInfo[] | null = null;
        let nextEntitlements: PlanEntitlementsInfo | null = null;

        if (compSettled.status === "fulfilled") {
          const res = compSettled.value;
          const list: CompanyInfo[] = Array.isArray(res)
            ? res
            : Array.isArray(res?.companies)
              ? res.companies
              : [];
          nextCompanies = list;
          setCompanies(list);
          if (res?.entitlements) {
            nextEntitlements = res.entitlements;
            setEntitlements(nextEntitlements);
          }
        } else {
          hasError = true;
          lastErrorMsg = compSettled.reason?.message || "Failed to load companies";
        }

        if (branchSettled.status === "fulfilled") {
          nextBranches = Array.isArray(branchSettled.value) ? branchSettled.value : [];
          setBranches(nextBranches);
        } else {
          hasError = true;
          lastErrorMsg = branchSettled.reason?.message || "Failed to load branches";
        }

        if (fySettled.status === "fulfilled") {
          nextYears = Array.isArray(fySettled.value) ? fySettled.value : [];
          setFinancialYears(nextYears);
        } else {
          hasError = true;
          lastErrorMsg = fySettled.reason?.message || "Failed to load financial years";
        }

        if (nextCompanies) {
          let companyId = "";
          let organizationId = "";
          try {
            const raw = localStorage.getItem("billing_tenant_context");
            const ctx = raw ? JSON.parse(raw) : {};
            companyId = ctx.companyId || "";
            organizationId = ctx.organizationId || "";
          } catch {
            companyId = "";
          }
          const previous = readWorkspaceCache();
          const sameCompany = Boolean(companyId && previous?.companyId === companyId);
          writeWorkspaceCache({
            companyId: companyId || previous?.companyId || "",
            organizationId: organizationId || previous?.organizationId,
            companies: nextCompanies,
            branches: nextBranches || (sameCompany ? previous?.branches : undefined) || [],
            financialYears: nextYears || (sameCompany ? previous?.financialYears : undefined) || [],
            entitlements: nextEntitlements || previous?.entitlements || null,
            cachedAt: Date.now(),
          });
          const ent = nextEntitlements || previous?.entitlements || null;
          if (ent?.isExpired) {
            const dismissed =
              typeof window !== "undefined"
                ? sessionStorage.getItem(SUBSCRIPTION_DISMISS_KEY)
                : null;
            if (dismissed !== String(ent.subscriptionEnds || "")) {
              setSubscriptionNotice({
                message: "Your subscription has ended. Renew the plan to continue billing.",
                subscriptionEnds: ent.subscriptionEnds,
                daysRemaining: ent.daysRemaining,
                tier: ent.tier,
              });
            }
          } else {
            setSubscriptionNotice(null);
          }
        }

        if (compSettled.status === "fulfilled") {
          setWorkspaceError(null);
        } else if (hasError) {
          setWorkspaceError(lastErrorMsg);
        }
      } catch (err: any) {
        setWorkspaceError(err?.message || "Workspace initialization failed");
      } finally {
        setIsMetadataLoading(false);
        inFlightRefreshRef.current = null;
      }
    })();

    inFlightRefreshRef.current = refreshPromise;
    return refreshPromise;
  }, []);

  const retryWorkspace = useCallback(async () => {
    setWorkspaceError(null);
    await refreshTenantMetadata();
  }, [refreshTenantMetadata]);

  // Initial session hydration
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedToken = localStorage.getItem("billing_auth_token");
      const savedUser = localStorage.getItem("billing_user_profile");
      const savedTenant = localStorage.getItem("billing_tenant_context");

      localStorage.removeItem("preferred_language");
      localStorage.removeItem("billing_language");
      localStorage.setItem("billing_lang", "en");
      document.documentElement.lang = "en";
      document.documentElement.setAttribute("data-lang", "en");
      document.documentElement.classList.add("lang-en");
      document.documentElement.classList.remove("lang-gu");

      if (savedToken && savedUser) {
        setToken(savedToken);
        try {
          const parsed = JSON.parse(savedUser);
          const normalizedSaved = normalizeAuthUser<UserProfile>(parsed);
          setUser(normalizedSaved);
        } catch {
          setUser(null);
        }

        // Live Server Validation: validate /auth/me once per session window (5 min TTL)
        const lastMeCheck = Number(sessionStorage.getItem(ME_VALIDATED_AT_KEY) || 0);
        if (!lastMeCheck || Date.now() - lastMeCheck > WORKSPACE_CACHE_TTL_MS) {
          apiClient
            .get<any>("/auth/me?responseMode=compact")
            .then((res) => {
              if (res && res.user) {
                try {
                  sessionStorage.setItem(ME_VALIDATED_AT_KEY, String(Date.now()));
                } catch {}
                const freshUser = normalizeAuthUser<UserProfile>(res.user);
                if (freshUser) {
                  setUser(freshUser);
                  try {
                    localStorage.setItem("billing_user_profile", JSON.stringify(freshUser));
                  } catch {}
                }
                if (res.companies && Array.isArray(res.companies) && res.companies.length > 0) {
                  setCompanies(res.companies);
                }
              }
            })
            .catch(() => {
              // Offline fallback
            });
        }

        if (savedTenant) {
          try {
            setTenantContext(JSON.parse(savedTenant));
          } catch {
            setTenantContext({});
          }
        }

        const cached = readWorkspaceCache();
        if (cached) {
          setCompanies(cached.companies);
          setBranches(cached.branches || []);
          setFinancialYears(cached.financialYears || []);
          setEntitlements(cached.entitlements);
          if (cached.entitlements?.isExpired) {
            const dismissed = sessionStorage.getItem(SUBSCRIPTION_DISMISS_KEY);
            if (dismissed !== String(cached.entitlements.subscriptionEnds || "")) {
              setSubscriptionNotice({
                message: "Your subscription has ended. Renew the plan to continue billing.",
                subscriptionEnds: cached.entitlements.subscriptionEnds,
                daysRemaining: cached.entitlements.daysRemaining,
                tier: cached.entitlements.tier,
              });
            }
          }
        }
      }
    } catch {
      // Safe fallback
    } finally {
      setIsLoading(false);
    }

    // Safety watchdog: Guarantee loading is false within 2.5s under all circumstances
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  // Read companies, branches, and financial years from session/workspace cache.
  // Only hit /tenants/companies, /tenants/branches, /tenants/financial-years when cache is missing,
  // belongs to a different company, or TTL has expired.
  useEffect(() => {
    if (!token || !tenantContext.companyId) return;
    const cached = readWorkspaceCache();
    const isSameCompany =
      cached &&
      cached.companyId === tenantContext.companyId &&
      cached.companies.length > 0;

    if (isSameCompany) {
      setCompanies(cached.companies);
      setBranches(cached.branches || []);
      setFinancialYears(cached.financialYears || []);
      setEntitlements(cached.entitlements);
      setWorkspaceError(null);
      const isFresh =
        typeof cached.cachedAt === "number" &&
        Date.now() - cached.cachedAt < WORKSPACE_CACHE_TTL_MS;
      if (isFresh) {
        return;
      }
    }
    refreshTenantMetadata().catch(() => {});
  }, [token, tenantContext.companyId, refreshTenantMetadata]);

  // Cross-tab synchronization: keep all tabs updated in real time via window storage events
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === WORKSPACE_CACHE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as WorkspaceCache;
          if (parsed && Array.isArray(parsed.companies)) {
            setCompanies(parsed.companies);
            setBranches(parsed.branches || []);
            setFinancialYears(parsed.financialYears || []);
            setEntitlements(parsed.entitlements || null);
          }
        } catch {}
      } else if (e.key === "billing_tenant_context" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setTenantContext(parsed);
        } catch {}
      } else if (e.key === "billing_auth_token" && !e.newValue) {
        clearAuthStorage();
        if (typeof window !== "undefined") {
          window.location.replace("/");
        }
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible" && token && tenantContext.companyId) {
        const cached = readWorkspaceCache();
        if (cached && cached.entitlements) {
          setEntitlements(cached.entitlements);
          if (cached.companies.length > 0) {
            setCompanies(cached.companies);
          }
        }
        const isFresh =
          cached &&
          cached.companyId === tenantContext.companyId &&
          typeof cached.cachedAt === "number" &&
          Date.now() - cached.cachedAt < WORKSPACE_CACHE_TTL_MS;
        if (!isFresh) {
          refreshTenantMetadata().catch(() => {});
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [token, tenantContext.companyId, refreshTenantMetadata]);


  const login = useCallback(async (data: {
    accessToken: string;
    refreshToken?: string;
    user: UserProfile;
    defaultContext?: TenantContextState;
  }) => {
    const normalizedUser = normalizeAuthUser<UserProfile>(data.user) || {
      ...data.user,
      name: data.user.name || (data.user as any).fullName || "User",
    };
    apiClient.clearCache();
    setToken(data.accessToken);
    setUser(normalizedUser);
    const ctx = data.defaultContext || {};
    setTenantContext(ctx);
    setCompanies([]);
    setBranches([]);
    setFinancialYears([]);
    setEntitlements(null);
    setSubscriptionNotice(null);
    setWorkspaceError(null);
    clearSessionWorkspace();

    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(ME_VALIDATED_AT_KEY, String(Date.now()));
        localStorage.setItem("billing_auth_token", data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem("billing_refresh_token", data.refreshToken);
        }
        localStorage.setItem(
          "billing_user_profile",
          JSON.stringify(normalizedUser),
        );
        localStorage.setItem("billing_tenant_context", JSON.stringify(ctx));
      } catch {
        // Storage failover
      }
    }

    try {
      await refreshTenantMetadata();
    } catch {
      // Ignore
    }
  }, [refreshTenantMetadata]);

  const patchUser = (partial: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        ...partial,
        name: partial.name || partial.fullName || prev.name,
      };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("billing_user_profile", JSON.stringify(next));
        } catch {
          // Storage failover
        }
      }
      return next;
    });
  };

  const logout = () => {
    const activeToken =
      (typeof window !== "undefined" ? localStorage.getItem("billing_auth_token") : null) || token;
    if (activeToken && typeof window !== "undefined") {
      try {
        fetch(`${apiClient.getBaseUrl()}/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "application/json",
          },
          body: "{}",
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Ignore network errors on logout
      }
    }

    setToken(null);
    setUser(null);
    setTenantContext({});
    setCompanies([]);
    setBranches([]);
    setFinancialYears([]);
    setEntitlements(null);
    setSubscriptionNotice(null);
    setWorkspaceError(null);
    clearAuthStorage();
    apiClient.clearCache();

    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  };

  const dismissSubscriptionNotice = () => {
    const ends = subscriptionNotice?.subscriptionEnds || "";
    try {
      sessionStorage.setItem(SUBSCRIPTION_DISMISS_KEY, String(ends));
    } catch {
      // ignore
    }
    setSubscriptionNotice(null);
  };

  const switchCompany = useCallback(async (companyId: string) => {
    if (inFlightSwitchCompanyRef.current) {
      return inFlightSwitchCompanyRef.current;
    }

    const switchPromise = (async () => {
      try {
        // 1. Authoritative server-side context switch (keep previous state intact if this fails)
        const res: any = await apiClient.post("/auth/switch-context", { companyId });
        const ctxData = res?.activeContext;

        const updated: TenantContextState = {
          organizationId: ctxData?.organizationId || tenantContext.organizationId,
          companyId: ctxData?.companyId || companyId,
          branchId: ctxData?.branchId || undefined,
          financialYearId: ctxData?.financialYearId || undefined,
        };

        if (res?.accessToken) {
          setToken(res.accessToken);
          setStoredTokens(res.accessToken, res.refreshToken);
        }

        const switchedUser = res?.user ? normalizeAuthUser<UserProfile>(res.user) : null;
        if (switchedUser) {
          setUser(switchedUser);
          try {
            localStorage.setItem("billing_user_profile", JSON.stringify(switchedUser));
          } catch {}
        }

        setBranches([]);
        setFinancialYears([]);
        clearSessionWorkspace();
        apiClient.clearCache();
        setTenantContext(updated);

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("billing_tenant_context", JSON.stringify(updated));
            window.dispatchEvent(
              new CustomEvent("billing_company_switched", {
                detail: {
                  companyId: updated.companyId,
                  branchId: updated.branchId,
                  companyName: ctxData?.companyName,
                },
              }),
            );
          } catch {
            // Ignore
          }
        }

        // Refresh metadata and (if switch-context did not return user/permissions) refresh /auth/me?responseMode=compact
        await Promise.all([
          refreshTenantMetadata(),
          switchedUser
            ? Promise.resolve()
            : apiClient
                .get<any>("/auth/me?responseMode=compact")
                .then((meRes) => {
                  const freshUser = normalizeAuthUser<UserProfile>(meRes?.user);
                  if (freshUser) {
                    setUser(freshUser);
                    try {
                      localStorage.setItem("billing_user_profile", JSON.stringify(freshUser));
                      sessionStorage.setItem(ME_VALIDATED_AT_KEY, String(Date.now()));
                    } catch {}
                  }
                })
                .catch(() => {}),
        ]);
      } finally {
        inFlightSwitchCompanyRef.current = null;
      }
    })();

    inFlightSwitchCompanyRef.current = switchPromise;
    return switchPromise;
  }, [tenantContext.organizationId, refreshTenantMetadata]);

  const createCompany = async (dto: any) => {
    const res: any = await apiClient.post("/tenants/companies", dto);
    await refreshTenantMetadata();
    if (res?.company?.id) {
      await switchCompany(res.company.id);
    }
    return res;
  };

  const switchBranch = useCallback(async (branchId: string) => {
    const targetBranch = branches.find((b) => b.id === branchId);
    const updated: TenantContextState = {
      ...tenantContext,
      branchId,
      ...(targetBranch?.name ? { branchName: targetBranch.name } : {}),
    };
    clearSessionWorkspace();
    apiClient.clearCache();
    setTenantContext(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("billing_tenant_context", JSON.stringify(updated));
        window.dispatchEvent(
          new CustomEvent("tenant-context-updated", {
            detail: { branchId },
          }),
        );
      } catch {
        // Ignore
      }
    }
  }, [tenantContext, branches]);

  const switchFinancialYear = async (financialYearId: string) => {
    const targetFY = financialYears.find((f) => f.id === financialYearId);
    const updated: TenantContextState = {
      ...tenantContext,
      financialYearId,
      ...(targetFY?.name ? { financialYear: targetFY.name } : {}),
    };
    clearSessionWorkspace();
    apiClient.clearCache();
    setTenantContext(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("billing_tenant_context", JSON.stringify(updated));
        window.dispatchEvent(
          new CustomEvent("financial-year-changed", {
            detail: { financialYearId },
          }),
        );
        window.dispatchEvent(
          new CustomEvent("tenant-context-updated", {
            detail: { financialYearId },
          }),
        );
      } catch {
        // Ignore
      }
    }
  };

  const currentCompany =
    companies.find((c) => c.id === tenantContext.companyId) ||
    companies[0] ||
    null;
  const currentBranch =
    branches.find((b) => b.id === tenantContext.branchId) ||
    branches[0] ||
    null;
  const currentFY =
    financialYears.find((f) => f.id === tenantContext.financialYearId) ||
    financialYears.find((f) => f.isCurrent) ||
    financialYears[0] ||
    null;

  const getModuleAliases = (mod: string): string[] => {
    const m = (mod || "").toLowerCase().trim();
    if (m === "sales_invoices" || m === "invoices" || m === "sales") {
      return ["sales_invoices", "invoices", "sales"];
    }
    if (m === "proforma_invoices" || m === "proformas" || m === "proforma") {
      return ["proforma_invoices", "proformas", "proforma"];
    }
    if (m === "delivery_challans" || m === "delivery_challan" || m === "challans" || m === "challan") {
      return ["delivery_challans", "delivery_challan", "challans", "challan"];
    }
    if (m === "sales_returns" || m === "sales_return" || m === "credit_notes" || m === "credit_note") {
      return ["sales_returns", "sales_return", "credit_notes", "credit_note"];
    }
    if (m === "cash_bank" || m === "banking" || m === "bank") {
      return ["cash_bank", "banking", "bank"];
    }
    if (m === "gst_tax" || m === "gst" || m === "gst_returns") {
      return ["gst_tax", "gst", "gst_returns"];
    }
    if (m === "accounting" || m === "vouchers") {
      return ["accounting", "vouchers"];
    }
    if (m === "items" || m === "inventory") {
      return ["items", "inventory", "items_catalog"];
    }
    if (m === "purchases" || m === "purchase_invoices" || m === "purchase_bills") {
      return ["purchases", "purchase_invoices", "purchase_bills"];
    }
    if (m === "quotations" || m === "quotation" || m === "estimates") {
      return ["quotations", "quotation", "estimates"];
    }
    if (m === "parties" || m === "party") {
      return ["parties", "party", "parties_customers", "parties_suppliers"];
    }
    if (m === "settings" || m === "user_management" || m === "users") {
      return ["settings", "user_management", "users", "settings_company", "settings_users", "settings_roles"];
    }
    return [m];
  };

  const isModuleEntitled = useCallback(
    (moduleKey?: string): boolean => {
      // 1. Superadmin bypass switch or SUPER_ADMIN user role has full unrestricted access
      if (entitlements?.bypassPlanRestrictions) {
        return true;
      }
      if (user?.role === "SUPER_ADMIN") {
        return true;
      }

      const rawKey = (moduleKey || "").trim();
      const normalized = rawKey.toLowerCase();
      if (!normalized) return false;

      // Core always-available workspace modules (not plan-gated)
      const CORE_UNRESTRICTED = new Set([
        "dashboard",
        "dashboard_overview",
        "parties",
        "party",
        "parties_customers",
        "parties_suppliers",
        "expenses",
        "reports",
        "settings",
        "activity_logs",
        "notifications",
      ]);

      // 2. If granular entitlements are not loaded yet, allow core modules only;
      // if plan entitlements exist without granularEntitlements map (e.g. older backend/DB plan row),
      // derive access from plan features + standard active billing modules.
      if (!entitlements) {
        return CORE_UNRESTRICTED.has(normalized);
      }

      if (
        !entitlements.granularEntitlements ||
        Object.keys(entitlements.granularEntitlements).length === 0
      ) {
        if (CORE_UNRESTRICTED.has(normalized)) {
          return true;
        }
        if (entitlements.isExpired || entitlements.isActive === false) {
          return false;
        }
        const f = (entitlements.features || {}) as Record<string, boolean | undefined>;
        if (normalized === "manufacturing" || normalized === "manufacturingbom" || normalized === "productionorders") {
          return Boolean(f.manufacturing);
        }
        if (normalized === "pos" || normalized === "posbilling" || normalized === "posorders" || normalized === "pos_orders") {
          return Boolean(f.posCounter ?? true);
        }
        if (normalized === "gstrreconciliation" || normalized === "gst_returns") {
          return Boolean(f.gstrReconciliation ?? true);
        }
        if (normalized === "einvoiceewaybill" || normalized === "einvoice" || normalized === "einvoices") {
          return Boolean(f.eInvoiceEWay ?? true);
        }
        if (normalized === "whatsappreminders" || normalized === "ai_collections") {
          return Boolean(f.whatsappReminders ?? true);
        }
        return true;
      }

      const g = entitlements.granularEntitlements;

      // 3. Map module aliases to plan entitlement keys
      const keyMap: Record<string, string> = {
        // Sales sub-modules
        sales_invoices: "salesInvoices",
        invoices: "salesInvoices",
        sales: "salesInvoices",
        einvoice: "eInvoiceEwaybill",
        einvoices: "eInvoiceEwaybill",
        e_invoices: "eInvoiceEwaybill",
        quotations: "quotations",
        quotation: "quotations",
        estimates: "quotations",
        payment_in: "paymentIn",
        sales_returns: "salesReturns",
        sales_return: "salesReturns",
        credit_note: "creditDebitNotes",
        credit_notes: "creditDebitNotes",
        debit_note: "creditDebitNotes",
        debit_notes: "creditDebitNotes",
        delivery_challan: "deliveryChallan",
        delivery_challans: "deliveryChallan",
        proforma: "proformaInvoice",
        proforma_invoice: "proformaInvoice",
        proforma_invoices: "proformaInvoice",

        // Purchases sub-modules
        purchases: "purchaseInvoices",
        purchase_invoices: "purchaseInvoices",
        purchase_bills: "purchaseInvoices",
        payment_out: "paymentOut",
        purchase_returns: "purchaseReturns",
        purchase_return: "purchaseReturns",
        debit_memo: "creditDebitNotes",
        purchase_orders: "purchaseOrders",
        purchase_order: "purchaseOrders",

        // Items & Warehouse
        inventory: "itemsInventory",
        items: "itemsInventory",
        items_catalog: "itemsInventory",
        warehouses: "stockTransfers",
        godown: "stockTransfers",
        godowns: "stockTransfers",
        categories: "categoriesUnits",
        units: "categoriesUnits",
        hsn: "hsnSac",

        // Accounting
        accounting: "doubleEntryLedgers",
        vouchers: "doubleEntryLedgers",
        ledgers: "doubleEntryLedgers",
        cash_bank: "cashBank",
        banking: "cashBank",
        gst: "gstReports",
        gst_returns: "gstrReconciliation",
        gst_tax: "gstReports",
        automated_bills: "automatedBills",
        automated_billing: "automatedBills",
        pos: "posBilling",
        pos_billing: "posBilling",
        pos_orders: "posOrders",

        // Business tools
        data_import: "dataImport",
        ai_collections: "whatsAppReminders",
        payment_reminders: "whatsAppReminders",
        payroll: "payrollStaff",
        users: "userManagementRbac",
        user_management: "userManagementRbac",
        manufacturing: "manufacturingBom",
        production: "productionOrders",
      };

      // Direct exact camelCase key match first (e.g. "purchaseOrders", "cashBank", "doubleEntryLedgers")
      if (rawKey in g) {
        return Boolean(g[rawKey]);
      }

      const entitlementKey = keyMap[normalized] || normalized;

      if (entitlementKey in g) {
        return Boolean(g[entitlementKey]);
      }

      // Case-insensitive match against granularEntitlements keys (handles e.g. "purchaseorders" -> "purchaseOrders")
      const matchedKey = Object.keys(g).find(
        (k) => k.toLowerCase() === entitlementKey.toLowerCase(),
      );
      if (matchedKey) {
        return Boolean(g[matchedKey]);
      }

      if (CORE_UNRESTRICTED.has(normalized)) {
        return true;
      }

      return false;
    },
    [entitlements, user],
  );

  const hasPermission = useCallback(
    (module: string, action: string): boolean => {
      // 1. Plan-level entitlement check first
      if (!isModuleEntitled(module)) {
        return false;
      }

      // 2. Staff user role & permissions check
      if (!user) return false;
      const r = (user.role || "").toUpperCase();
      if (
        r === "SUPER_ADMIN" ||
        r === "ORG_ADMIN" ||
        r === "COMPANY_ADMIN" ||
        r === "ADMIN"
      ) {
        return true;
      }
      if (!user.permissions) return false;

      const aliases = getModuleAliases(module);
      for (const alias of aliases) {
        const modObj = user.permissions[alias];
        if (modObj) {
          if (modObj[action] === true) return true;
          // If checking generic "view" and any specific view_* action is true (e.g. view_stock, view_ledger)
          if (
            action === "view" &&
            Object.entries(modObj).some(([k, v]) => k.startsWith("view") && v === true)
          ) {
            return true;
          }
        }
      }
      return false;
    },
    [user, isModuleEntitled],
  );

  const canAccessModule = useCallback(
    (module: string): boolean => {
      // 1. Plan-level entitlement check first
      if (!isModuleEntitled(module)) {
        return false;
      }

      // 2. Staff user role & permissions check
      if (!user) return false;
      const r = (user.role || "").toUpperCase();
      if (
        r === "SUPER_ADMIN" ||
        r === "ORG_ADMIN" ||
        r === "COMPANY_ADMIN" ||
        r === "ADMIN"
      ) {
        return true;
      }
      if (!user.permissions) return false;

      const aliases = getModuleAliases(module);
      for (const alias of aliases) {
        const modObj = user.permissions[alias];
        if (modObj && Object.values(modObj).some((val) => val === true)) {
          return true;
        }
      }
      return false;
    },
    [user, isModuleEntitled],
  );

  const can = useCallback(
    (action: string, module: string): boolean => {
      return hasPermission(module, action);
    },
    [hasPermission],
  );

  const refreshUserProfile = useCallback(async () => {
    try {
      const res = await apiClient.get<any>("/auth/me?responseMode=compact");
      if (res && res.user) {
        const u = normalizeAuthUser<UserProfile>(res.user);
        if (u) {
          setUser(u);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("billing_user_profile", JSON.stringify(u));
            } catch {}
          }
        }
        if (res.companies && Array.isArray(res.companies) && res.companies.length > 0) {
          setCompanies(res.companies);
        }
        try {
          sessionStorage.setItem(ME_VALIDATED_AT_KEY, String(Date.now()));
        } catch {}
      }
    } catch {
      // Background refresh silent failover
    }
  }, []);

  // Live Sync: Re-fetch latest permissions on explicit update event or throttled window focus (60s)
  useEffect(() => {
    if (!token) return;
    const handleSync = () => {
      refreshUserProfile();
    };
    const handleFocus = () => {
      try {
        const lastCheck = Number(sessionStorage.getItem(ME_VALIDATED_AT_KEY) || 0);
        if (lastCheck && Date.now() - lastCheck < 60_000) return;
      } catch {}
      refreshUserProfile();
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "billing_permissions_last_updated" || e.key === "billing_user_profile") {
        refreshUserProfile();
      }
    };
    window.addEventListener("focus", handleFocus);
    window.addEventListener("user-permissions-updated", handleSync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("user-permissions-updated", handleSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, [token, refreshUserProfile]);

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      isMetadataLoading,
      workspaceError,
      lang,
      setLang,
      tenantContext,
      companies,
      branches,
      financialYears,
      entitlements,
      currentCompany,
      currentBranch,
      currentFY,
      login,
      logout,
      patchUser,
      switchCompany,
      switchBranch,
      switchFinancialYear,
      refreshTenantMetadata,
      retryWorkspace,
      createCompany,
      hasPermission,
      canAccessModule,
      isModuleEntitled,
      can,
      refreshUserProfile,
    }),
    [
      user,
      token,
      isLoading,
      isMetadataLoading,
      workspaceError,
      lang,
      tenantContext,
      companies,
      branches,
      financialYears,
      entitlements,
      currentCompany,
      currentBranch,
      currentFY,
      login,
      switchCompany,
      switchBranch,
      refreshTenantMetadata,
      retryWorkspace,
      hasPermission,
      canAccessModule,
      isModuleEntitled,
      can,
      refreshUserProfile,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      {subscriptionNotice &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="subscription-notice-title"
            className="fixed inset-0 z-[130] flex items-center justify-center p-4"
          >
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
              onClick={dismissSubscriptionNotice}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl border border-[#E2E8F0] border-t-4 border-t-primary p-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Subscription
              </div>
              <h2
                id="subscription-notice-title"
                className="mt-1 text-[16px] font-semibold text-[#182230]"
              >
                Licence has ended
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {subscriptionNotice.message}
              </p>
              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 space-y-1.5">
                {subscriptionNotice.tier && (
                  <div>
                    <span className="font-semibold">Plan: </span>
                    {subscriptionNotice.tier}
                  </div>
                )}
                {subscriptionNotice.subscriptionEnds && (
                  <div>
                    <span className="font-semibold">Ended: </span>
                    {formatDate(subscriptionNotice.subscriptionEnds)}
                  </div>
                )}
                {typeof subscriptionNotice.daysRemaining === "number" && (
                  <div>
                    <span className="font-semibold">Days left: </span>
                    {subscriptionNotice.daysRemaining}
                  </div>
                )}
              </div>
              <div className="mt-5 flex gap-2.5">
                <Link
                  href="/settings/pricing"
                  onClick={dismissSubscriptionNotice}
                  className="flex-1 h-10 rounded-xl bg-primary hover:bg-primary-hover transition-colors text-white text-[13px] font-medium inline-flex items-center justify-center"
                >
                  View plans
                </Link>
                <button
                  type="button"
                  onClick={dismissSubscriptionNotice}
                  className="flex-1 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-[13px] font-medium text-slate-700"
                >
                  Later
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
