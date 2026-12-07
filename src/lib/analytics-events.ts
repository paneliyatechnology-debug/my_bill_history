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

export function trackSeoEvent(
  eventName: SeoEventName,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return;
  const w = window as Window & {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, params || {});
  }
  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: eventName, ...(params || {}) });
  }
  if (typeof w.clarity === "function") {
    w.clarity("set", eventName, String(params?.tool || params?.page || "true"));
  }
}
