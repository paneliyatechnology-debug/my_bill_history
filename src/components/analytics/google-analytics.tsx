"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { PUBLIC_MARKETING_ROUTES } from "@/lib/route-access";
import { trackSeoEvent } from "@/lib/analytics-events";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
const CONSENT_STORAGE_KEY = "mob_analytics_consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params || {});
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [consent, setConsent] = useState<"granted" | "denied" | "unset">("unset");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === "granted" || saved === "denied") {
        setConsent(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (consent !== "granted" || typeof window === "undefined") return;
    const qs = searchParams?.toString();
    const pagePath = qs ? `${pathname}?${qs}` : pathname;
    if (GA_MEASUREMENT_ID && typeof window.gtag === "function") {
      window.gtag("config", GA_MEASUREMENT_ID, {
        page_path: pagePath,
      });
    }
    if (
      pathname === "/" ||
      PUBLIC_MARKETING_ROUTES.has(pathname) ||
      pathname.startsWith("/blog")
    ) {
      trackSeoEvent("landing_page_view", { page: pathname });
    }
  }, [pathname, searchParams, consent]);

  const handleConsent = (choice: "granted" | "denied") => {
    setConsent(choice);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage access errors
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: choice,
      });
    }
  };

  const isPublicPage =
    pathname === "/" ||
    PUBLIC_MARKETING_ROUTES.has(pathname) ||
    pathname.startsWith("/blog");

  const hasAnyTracker = Boolean(GA_MEASUREMENT_ID || GTM_ID || CLARITY_ID);

  return (
    <>
      {GA_MEASUREMENT_ID && (
        <>
          <Script
            id="ga4-gtag-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-gtag-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', { analytics_storage: '${consent === "granted" ? "granted" : "denied"}' });
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
            `}
          </Script>
        </>
      )}

      {GTM_ID && consent === "granted" && (
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>
      )}

      {CLARITY_ID && consent === "granted" && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${CLARITY_ID}");
          `}
        </Script>
      )}

      {hasAnyTracker && isPublicPage && consent === "unset" && (
        <div
          role="dialog"
          aria-label="Analytics Cookie Consent"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-white border border-[#E5EAF1] shadow-lg p-4 text-xs text-[#475569] space-y-3 print:hidden"
        >
          <p className="leading-relaxed">
            We use privacy-friendly analytics to improve MyOwnBillBook&apos;s free tools and guides.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-[#667085] hover:text-[#172033] cursor-pointer"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold cursor-pointer"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
