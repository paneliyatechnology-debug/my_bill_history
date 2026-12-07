export type SeoEventName =
  | "landing_page_view"
  | "signup_click"
  | "signup_complete"
  | "registration_complete"
  | "trial_start"
  | "free_trial_started"
  | "pricing_view"
  | "tool_usage"
  | "demo_request_click";

const CONSENT_STORAGE_KEY = "mob_analytics_consent";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === "granted";
  } catch {
    return false;
  }
}

export function trackSeoEvent(
  eventName: SeoEventName,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  const w = window as Window & {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, params || {});
  } else if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: eventName, ...(params || {}) });
  }
  if (typeof w.clarity === "function") {
    w.clarity("set", eventName, String(params?.tool || params?.page || "true"));
  }
}
