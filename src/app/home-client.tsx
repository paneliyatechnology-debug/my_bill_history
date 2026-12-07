"use client";

import React, { useState, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useAuth } from "../context/auth-context";
import { IntroductionPage } from "../components/landing/introduction-page";

const DashboardContent = dynamic(
  () => import("./dashboard-home-client").then((m) => m.DashboardContent),
  { ssr: false }
);

export function HomePageClient() {
  const { isAuthenticated, isLoading, lang } = useAuth();
  const [showTimeoutFallback, setShowTimeoutFallback] = useState(false);
  const [hasSessionHint, setHasSessionHint] = useState(false);

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

  useIsomorphicLayoutEffect(() => {
    try {
      const hasToken = Boolean(localStorage.getItem("billing_auth_token"));
      if (hasToken) {
        setHasSessionHint(true);
      } else {
        document.documentElement.classList.remove("mob-has-session");
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      document.documentElement.classList.remove("mob-has-session");
    }
  }, [isLoading, isAuthenticated]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading && hasSessionHint) {
      timer = setTimeout(() => {
        setShowTimeoutFallback(true);
      }, 7000);
    } else {
      setShowTimeoutFallback(false);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoading, hasSessionHint]);

  // Only show auth loader for returning logged-in users; SSR & visitors get full landing HTML immediately
  if (isLoading && hasSessionHint) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F4F7FA] p-4 text-center">
        <div className="flex flex-col items-center gap-3 max-w-sm">
          <div className="w-9 h-9 border-3 border-[#1677E8] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-[#1677E8] tracking-tight">
            Loading myownbillbook...
          </span>
          {showTimeoutFallback && (
            <div className="mt-4 p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-[#526780] mb-3">
                {lang === "gu"
                  ? "લોડિંગ સામાન્ય કરતાં વધુ સમય લઈ રહ્યું છે."
                  : "Loading is taking longer than expected."}
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => window.location.reload()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#1677E8] text-white rounded-lg hover:bg-[#0CA678] transition-colors cursor-pointer"
                >
                  {lang === "gu" ? "રીફ્રેશ કરો" : "Reload"}
                </button>
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {lang === "gu" ? "લોગિન કરો" : "Go to Login"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // If visitor is unauthenticated, show the rich introduction / landing page
  if (!isAuthenticated) {
    return (
      <div id="mob-landing-root">
        <IntroductionPage />
      </div>
    );
  }

  // If authenticated, render executive business operational dashboard
  return <DashboardContent />;
}
