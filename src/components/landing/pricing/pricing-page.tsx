"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "../../../context/auth-context";
import { apiClient } from "../../../lib/api-client";
import { HomeHeader, HomeFooter } from "../home";
import { HOME_CONTAINER, FAQ_ITEMS } from "../home/data/home-content";
import { StoreBadgeButtons } from "../home/sections/store-badge-buttons";
import { useHomeGsap } from "../home/motion/use-home-gsap";
import {
  type PricingFeatureText,
  type PricingPlanCard,
} from "./data/pricing-content";

function renderFeatureLabel(item: string | PricingFeatureText) {
  if (typeof item === "string") return item;
  if (item.text) return item.text;
  return (
    <>
      {item.prefix}
      {item.bold && <strong className="font-semibold text-[#171b35]">{item.bold}</strong>}
      {item.suffix}
    </>
  );
}

function renderPlanTermPill(term: string) {
  const rupeeMatch = term.match(/(₹\s?[\d,]+)/);
  if (!rupeeMatch) return term;
  const idx = term.indexOf(rupeeMatch[1]);
  const before = term.slice(0, idx);
  const amount = rupeeMatch[1];
  const after = term.slice(idx + amount.length);
  return (
    <>
      {before}
      <span className="text-[#2563eb] font-semibold">{amount}</span>
      {after}
    </>
  );
}

const BookDemoModal = dynamic(
  () => import("../book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

const LoginPopupModal = dynamic(
  () => import("../../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

/** Figma-matched Pricing Page (/pricing) based on Pricing.svg (1440x3490). */
export function PricingPage() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [planTab, setPlanTab] = useState<"desktop" | "mobile">("desktop");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");
  const [countryCode, setCountryCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [rawPlans, setRawPlans] = useState<any[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);

  useEffect(() => {
    let isMounted = true;
    apiClient
      .get<any[]>("/subscriptions/plans")
      .then((res) => {
        if (isMounted && Array.isArray(res) && res.length > 0) {
          setRawPlans(res);
        }
      })
      .catch((err) => {
        console.warn("Falling back to default pricing plans:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingPlans(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useHomeGsap(scopeRef);

  const handleToggleLang = useCallback(() => {
    setLang(lang === "gu" ? "en" : "gu");
  }, [lang, setLang]);

  const handleOpenLogin = useCallback(() => {
    setLoginMode("login");
    setIsLoginModalOpen(true);
  }, []);

  const handleOpenSignup = useCallback(() => {
    setLoginMode("signup");
    setIsLoginModalOpen(true);
  }, []);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleMobileSignup = (e: React.FormEvent) => {
    e.preventDefault();
    handleOpenSignup();
  };

  const activePlans: PricingPlanCard[] = useMemo(() => {
    if (rawPlans.length === 0) {
      return [];
    }

    const filtered = rawPlans.filter((p) => {
      if (!p.platform) return true;
      return String(p.platform).toLowerCase() === planTab;
    });
    const source = filtered.length > 0 ? filtered : rawPlans;
    const isGu = lang === "gu";

    return source.map((p) => {
      const monthly = Number(p.monthlyPrice) || 0;
      const yearly = Number(p.yearlyPrice) || monthly;
      const annualTotal = Number(p.annualTotal) || yearly * 12;
      const isPopular = Boolean(
        p.isPopular ||
          p.popular ||
          (typeof p.badge === "string" && p.badge.toUpperCase().includes("POPULAR"))
      );
      const badgeLabel =
        isPopular
          ? "Most Popular"
          : typeof p.badge === "string" && p.badge.trim()
          ? p.badge.trim()
          : undefined;

      const rawFeatures: string[] =
        isGu && Array.isArray(p.featuresGujarati) && p.featuresGujarati.length > 0
          ? p.featuresGujarati
          : Array.isArray(p.features)
          ? p.features
          : [];

      const coreFeatures: string[] = [];
      if (p.maxCompanies !== undefined) {
        const c = Number(p.maxCompanies);
        coreFeatures.push(
          c === -1
            ? "Manage Unlimited Businesses"
            : `Manage ${c} ${c === 1 ? "Business" : "Businesses"}`
        );
      }
      if (p.maxUsers !== undefined) {
        const u = Number(p.maxUsers);
        coreFeatures.push(
          u === -1
            ? "Access for Unlimited Users"
            : `Access for ${u} ${u === 1 ? "User" : "Users"}`
        );
      }
      if (p.maxGodowns !== undefined) {
        const g = Number(p.maxGodowns);
        coreFeatures.push(
          g === -1
            ? "Unlimited Godowns & Auto Cloud Sync"
            : `${g} ${g === 1 ? "Godown" : "Godowns"} & Auto Sync`
        );
      }
      if (p.maxInvoicesPerYear !== undefined) {
        const inv = Number(p.maxInvoicesPerYear);
        coreFeatures.push(
          inv === -1
            ? "Unlimited GST Invoices per year"
            : `Up to ${inv.toLocaleString("en-IN")} Invoices / year`
        );
      }

      const displayCore =
        coreFeatures.length > 0 ? coreFeatures : rawFeatures.slice(0, 4);
      const displayIncludes =
        coreFeatures.length > 0 ? rawFeatures : rawFeatures.slice(4);

      const displayPrice = planTab === "desktop" ? yearly : monthly;

      return {
        id: String(p.id || p.tier || p.name),
        name: (isGu ? p.nameGujarati || p.name : p.name) || "Plan",
        price:
          displayPrice === 0
            ? "Free"
            : `₹ ${displayPrice.toLocaleString("en-IN")}`,
        period: displayPrice === 0 ? "" : "/ month",
        badge: badgeLabel,
        highlight: isPopular,
        planTerm:
          planTab === "desktop"
            ? p.discountPercent
              ? `1 Year Plan (Save ${p.discountPercent}%)`
              : "1 Year Plan"
            : "Monthly Plan",
        annualPrice:
          planTab === "desktop"
            ? `₹ ${annualTotal.toLocaleString("en-IN")}/year`
            : `₹ ${monthly.toLocaleString("en-IN")}/month`,
        annualLabel: planTab === "desktop" ? "Billed annually" : "Billed monthly",
        cta: p.ctaText || "Start Trial",
        coreFeatures: displayCore,
        includes: displayIncludes,
      };
    });
  }, [rawPlans, planTab, lang]);

  return (
    <div
      ref={scopeRef}
      className="home-landing-scope min-h-screen bg-white text-[#171b35] tracking-normal selection:bg-[#2563eb]/15 selection:text-[#171b35] overflow-x-clip"
      style={{
        fontFamily: "var(--font-inter), Inter, sans-serif",
      }}
    >
      <HomeHeader
        lang={lang}
        activeNav="pricing"
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pt-[64px] sm:pt-[72px] pb-0">
        {/* 1. DESKTOP / MOBILE TOGGLE + 3-COLUMN PRICING PLANS */}
        <section className="pt-10 sm:pt-14 xl:pt-[96px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            {/* Desktop / Mobile Toggle */}
            <div className="flex justify-center">
              <div className="inline-flex items-center rounded-[8.5px] bg-white border border-[#e5e7ef] overflow-hidden">
                <button
                  type="button"
                  aria-pressed={planTab === "desktop"}
                  onClick={() => setPlanTab("desktop")}
                  className={`w-[156px] sm:w-[188px] h-[48px] inline-flex items-center justify-center gap-2 rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer ${
                    planTab === "desktop"
                      ? "bg-[#2563eb] text-white"
                      : "bg-white text-[#2563eb] hover:bg-[#eff6ff]/60"
                  }`}
                >
                  <svg viewBox="577 2579 20 19" className="w-5 h-5 fill-current shrink-0" aria-hidden="true">
                    <path d="M595 2579H579C577.897 2579 577 2579.9 577 2581V2592C577 2593.1 577.897 2594 579 2594H586V2596H583V2598H591V2596H588V2594H595C596.103 2594 597 2593.1 597 2592V2581C597 2579.9 596.103 2579 595 2579ZM579 2590V2581H595L595.002 2590H579Z" />
                  </svg>
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  aria-pressed={planTab === "mobile"}
                  onClick={() => setPlanTab("mobile")}
                  className={`w-[156px] sm:w-[188px] h-[48px] inline-flex items-center justify-center gap-2 rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer ${
                    planTab === "mobile"
                      ? "bg-[#2563eb] text-white"
                      : "bg-white text-[#2563eb] hover:bg-[#eff6ff]/60"
                  }`}
                >
                  <svg viewBox="775 2578 12 20" className="w-3.5 h-5 fill-current shrink-0" aria-hidden="true">
                    <path d="M785.667 2578.67H776.333C775.98 2578.67 775.641 2578.81 775.391 2579.06C775.14 2579.31 775 2579.65 775 2580V2596C775 2596.35 775.14 2596.69 775.391 2596.94C775.641 2597.19 775.98 2597.33 776.333 2597.33H785.667C786.02 2597.33 786.359 2597.19 786.609 2596.94C786.86 2596.69 787 2596.35 787 2596V2580C787 2579.65 786.86 2579.31 786.609 2579.06C786.359 2578.81 786.02 2578.67 785.667 2578.67ZM781.667 2596H780.333V2594.67H781.667V2596ZM776.333 2593.33V2580H785.667V2593.33H776.333Z" />
                  </svg>
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {/* Dynamic Pricing Cards */}
            {isLoadingPlans ? (
              <div className="mt-12 sm:mt-16 xl:mt-[80px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#e5e7ef] rounded-[16px] p-6 xl:min-h-[924px] animate-pulse flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="h-6 w-32 bg-slate-200 rounded" />
                      <div className="h-9 w-28 bg-slate-200 rounded" />
                      <div className="h-6 w-48 bg-slate-100 rounded-full" />
                      <div className="h-12 w-full bg-slate-200 rounded-lg" />
                      <div className="space-y-2.5 pt-4">
                        <div className="h-4 w-full bg-slate-100 rounded" />
                        <div className="h-4 w-5/6 bg-slate-100 rounded" />
                        <div className="h-4 w-4/6 bg-slate-100 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activePlans.length === 0 ? (
              <div className="mt-12 sm:mt-16 xl:mt-[80px] rounded-[16px] border border-[#e5e7ef] bg-white p-10 text-center">
                <p className="text-[16px] font-medium text-[#667085]">
                  No subscription plans are currently available.
                </p>
              </div>
            ) : (
              <div
                className={`mt-12 sm:mt-16 xl:mt-[80px] grid grid-cols-1 md:grid-cols-2 ${
                  activePlans.length >= 4
                    ? "lg:grid-cols-4 gap-5 xl:gap-6"
                    : "lg:grid-cols-3 gap-6 xl:gap-[24px]"
                } items-stretch`}
              >
                {activePlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-[16px] p-6 xl:p-[24px] xl:min-h-[924px] flex flex-col transition-all duration-200 hover:-translate-y-0.5 ${
                    plan.highlight
                      ? "border-[1.5px] border-[#2563eb] shadow-[0_14px_34px_rgba(37,99,235,0.12)]"
                      : "border border-[#e5e7ef] hover:border-[#2563eb]/45"
                  }`}
                >
                  {plan.highlight && plan.badge && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 min-w-[140px] px-3.5 h-[32px] rounded-[8px] bg-[#2563eb] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs">
                      <svg viewBox="826 2684 16 16" className="w-4 h-4 shrink-0" aria-hidden="true">
                        <path d="M829.175 2691.93C829.05 2691.93 828.9 2691.9 828.8 2691.82C828.475 2691.65 828.075 2691.2 828.075 2690C828.075 2687.5 826.725 2686.05 826.725 2686.05L826.5 2685.8L827.675 2684.5L827.875 2684.8C827.9 2684.83 828.525 2685.73 829.5 2685.48L829.625 2686.12C828.65 2686.38 827.95 2685.85 827.6 2685.48L827.35 2685.8C827.775 2686.35 828.675 2687.8 828.675 2690C828.675 2690.65 828.8 2691.1 829.05 2691.22C829.225 2691.32 829.5 2691.22 829.75 2690.97C830.4 2690.32 830.875 2688.72 830.875 2688.72L831.425 2688.93C831.4 2689 830.9 2690.72 830.125 2691.47C829.8 2691.78 829.475 2691.93 829.175 2691.93ZM838.825 2691.93C838.95 2691.93 839.1 2691.9 839.2 2691.82C839.525 2691.65 839.925 2691.2 839.925 2690C839.925 2687.47 841.25 2686.05 841.275 2686.03L841.5 2685.8L840.325 2684.5L840.125 2684.8C840.1 2684.83 839.475 2685.73 838.5 2685.48L838.375 2686.12C839.35 2686.38 840.05 2685.85 840.4 2685.48L840.7 2685.8C840.275 2686.35 839.375 2687.8 839.375 2690C839.375 2690.65 839.25 2691.1 839 2691.22C838.825 2691.32 838.55 2691.22 838.3 2690.97C837.65 2690.32 837.175 2688.72 837.175 2688.72L836.625 2688.93C836.65 2689 837.15 2690.72 837.925 2691.47C838.2 2691.78 838.525 2691.93 838.825 2691.93ZM833.25 2690.22H834.775V2696.35H833.25V2690.22Z" fill="#F2B200" />
                        <path d="M833.55 2690.23H834.45V2696.35H833.55V2690.23Z" fill="#FFCE31" />
                        <path d="M828.95 2684.5C829.375 2688.35 831.475 2691.43 834 2691.43C836.525 2691.43 838.625 2688.35 839.05 2684.5H828.95Z" fill="#F2B200" />
                        <path d="M829.925 2684.5C830.275 2688.4 831.975 2691.5 834 2691.5C836.025 2691.5 837.725 2688.4 838.075 2684.5H829.925Z" fill="#FFCE31" />
                        <path d="M837.9 2697.5H830.1C830.1 2697.5 831.85 2695.25 834 2695.25C836.15 2695.25 837.9 2697.5 837.9 2697.5Z" fill="#F2B200" />
                        <path d="M836.975 2697.5H831.025C831.025 2697.5 832.35 2695.2 834 2695.2C835.65 2695.2 836.975 2697.5 836.975 2697.5Z" fill="#FFCE31" />
                        <path d="M828.95 2698H839.05V2699.5H828.95V2698Z" fill="#BC845E" />
                        <path d="M830.1 2697.5H837.925V2698H830.1V2697.5Z" fill="#916140" />
                        <path d="M831.5 2698.38H836.5V2699.12H831.5V2698.38Z" fill="#F2B200" />
                        <path d="M828.95 2698H829.45V2699.5H828.95V2698Z" fill="#CE9C7A" />
                        <path d="M838.55 2698H839.05V2699.5H838.55V2698Z" fill="#916140" />
                        <path d="M831.75 2698.38H836.25V2699.12H831.75V2698.38Z" fill="#FFCE31" />
                      </svg>
                      <span>{plan.badge}</span>
                    </span>
                  )}

                  <div className="xl:min-h-[488px]">
                    <div className="flex items-start justify-between gap-2 min-h-[48px]">
                      <h1 className="text-[18px] leading-[24px] font-medium text-[#171b35]">
                        {plan.name}
                      </h1>
                      {!plan.highlight && plan.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#eff6ff] border border-[#2563eb]/20 text-[#2563eb] text-[10px] font-semibold uppercase tracking-wide shrink-0">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-[36px] leading-[44px] font-semibold text-[#2563eb]">
                        {plan.price}
                      </span>
                      <span className="text-[16px] leading-[24px] font-medium text-[#667085]">
                        {plan.period}
                      </span>
                    </div>

                    <div className="mt-4 inline-flex items-center px-3 h-[28px] rounded-[14px] bg-[#0f9d8a]/10 text-[12px] font-medium text-[#171b35]">
                      {renderPlanTermPill(plan.planTerm)}
                    </div>

                    <p className="mt-3 text-[13.5px] leading-[20px] font-medium text-[#171b35] whitespace-nowrap">
                      Pay{" "}
                      <span className="text-[#2563eb] font-medium">
                        {plan.annualPrice}
                      </span>{" "}
                      {plan.annualLabel}
                    </p>

                    <button
                      type="button"
                      onClick={handleOpenSignup}
                      className={`mt-5 w-full h-[48px] rounded-[8px] text-[16px] font-semibold transition-colors cursor-pointer ${
                        plan.highlight
                          ? "bg-[#2563eb] hover:bg-[#1d4ed8] text-white"
                          : "bg-white border-2 border-[#2563eb] hover:bg-[#2563eb] text-[#2563eb] hover:text-white"
                      }`}
                    >
                      {plan.cta}
                    </button>

                    {/* Core Features */}
                    <ul className="mt-8 space-y-4">
                      {plan.coreFeatures.map((feat, fIdx) => (
                        <li
                          key={typeof feat === "string" ? feat : `${fIdx}-${feat.bold || feat.prefix}`}
                          className="flex items-start gap-2.5 text-[14px] leading-[20px] font-medium text-[#667085]"
                        >
                          <svg
                            viewBox="132 604 20 20"
                            className="w-[18px] h-[18px] mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              d="M146.144 609.209C145.952 609.103 145.742 609.035 145.524 609.01C145.307 608.985 145.087 609.003 144.876 609.063C144.666 609.124 144.469 609.225 144.298 609.361C144.126 609.497 143.983 609.665 143.877 609.857L140.783 615.425L139.012 613.654C138.858 613.495 138.674 613.368 138.471 613.281C138.268 613.193 138.049 613.147 137.828 613.145C137.606 613.143 137.387 613.186 137.182 613.269C136.977 613.353 136.791 613.477 136.635 613.633C136.478 613.79 136.354 613.976 136.271 614.181C136.187 614.386 136.145 614.605 136.147 614.826C136.148 615.048 136.194 615.266 136.282 615.47C136.369 615.673 136.496 615.857 136.655 616.011L139.989 619.344C140.304 619.66 140.729 619.833 141.167 619.833L141.398 619.817C141.653 619.781 141.897 619.686 142.11 619.54C142.322 619.395 142.498 619.201 142.624 618.976L146.79 611.476C146.897 611.285 146.964 611.074 146.989 610.857C147.014 610.639 146.996 610.419 146.936 610.209C146.876 609.998 146.775 609.801 146.639 609.63C146.503 609.459 146.335 609.316 146.144 609.209Z"
                              fill="#2563EB"
                            />
                          </svg>
                          <span>{renderFeatureLabel(feat)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Divider + Includes */}
                  {plan.includes.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-[#e5e7ef] flex-1">
                      <p className="text-[16px] leading-[24px] font-medium text-[#171b35]">
                        Includes
                      </p>
                      <ul className="mt-4 space-y-4">
                        {plan.includes.map((inc, iIdx) => (
                          <li
                            key={typeof inc === "string" ? inc : `${iIdx}-${inc.bold || inc.prefix}`}
                            className="flex items-start gap-2.5 text-[14px] leading-[20px] font-medium text-[#667085]"
                          >
                            <svg
                              viewBox="132 876 20 20"
                              className="w-[18px] h-[18px] mt-0.5 shrink-0"
                              aria-hidden="true"
                            >
                              <path
                                d="M133.445 887.139C133.445 890.671 135.739 892.747 139.606 892.747H141.213C142.686 892.747 143.582 892.035 143.582 891.24C143.582 891.056 143.49 890.964 143.314 890.964H142.603C142.268 890.964 142.1 890.788 142.1 890.587C142.1 890.369 142.268 890.202 142.603 890.202H143.071C143.934 890.202 144.503 889.641 144.503 888.896C144.503 888.553 144.36 888.402 144.076 888.402H143.105C142.77 888.402 142.602 888.235 142.602 888.034C142.602 887.816 142.77 887.641 143.105 887.641H144.001C144.971 887.641 145.432 887.071 145.432 886.351C145.432 886.025 145.281 885.858 145.005 885.858H143.105C142.77 885.858 142.602 885.682 142.602 885.481C142.602 885.263 142.77 885.096 143.105 885.096H149.534C150.153 885.096 150.555 884.686 150.555 884.167C150.555 883.606 150.153 883.212 149.534 883.212H139.991C139.773 883.212 139.656 883.079 139.656 882.945C139.656 882.802 139.748 882.702 139.957 882.602L143.222 881.17C143.783 880.919 143.95 880.409 143.775 879.965C143.607 879.538 143.096 879.253 142.485 879.488L138.25 881.086C134.709 882.418 133.445 884.443 133.445 887.139Z"
                                fill="#2563EB"
                              />
                            </svg>
                            <span>{renderFeatureLabel(inc)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
              </div>
            )}
          </div>
        </section>

        {/* 2. FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="scroll-mt-24 mt-14 sm:mt-20 xl:mt-[112px]">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#2563eb]">
                  Have Question?
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 xl:mt-[24px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Frequently <span className="text-[#2563eb]">Asked Questions</span>
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Quick Answers to common questions about MyOwnBillBook,
                <br className="hidden sm:inline" /> So you can get started with
                confidence.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-6 sm:mt-10 xl:mt-[48px] space-y-3 sm:space-y-[16px]"
            >
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                const Icon = item.Icon;
                return (
                  <div
                    data-gsap="stagger-item"
                    key={item.question}
                    className="bg-white border border-[#e5e7ef] rounded-[12px] sm:rounded-[16px] overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 sm:px-[16px] py-3.5 sm:py-[16px] flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#f8f9fd]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 sm:gap-[16px] min-w-0">
                        <span
                          className={`w-[28px] h-[28px] sm:w-[32px] sm:h-[32px] rounded-[6px] ${item.iconBg} text-white flex items-center justify-center shrink-0`}
                        >
                          {Icon ? (
                            <Icon
                              className="w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]"
                              strokeWidth={2.2}
                            />
                          ) : (
                            <span className="text-[16px] sm:text-[18px] font-bold leading-none">
                              ?
                            </span>
                          )}
                        </span>
                        <span className="text-[14.5px] leading-[21px] sm:text-[18px] sm:leading-[28px] font-medium text-[#171b35]">
                          {item.question}
                        </span>
                      </div>

                      <span className="text-[#2563eb] shrink-0">
                        {isOpen ? (
                          <ChevronUp
                            className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]"
                            strokeWidth={2}
                          />
                        ) : (
                          <ChevronDown
                            className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]"
                            strokeWidth={2}
                          />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-4 sm:px-[16px] pb-4 sm:pb-[20px] pl-[52px] sm:pl-[64px]">
                        <p className="text-[13.5px] leading-[20px] sm:text-[15px] sm:leading-[23px] font-normal text-[#667085]">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. START USING MYOWNBILLBOOK TODAY */}
        <section id="download-app" className="scroll-mt-24 mt-14 sm:mt-20 xl:mt-[112px]">
          <div className={HOME_CONTAINER}>
            <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,659px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[40px] items-center">
              <div data-gsap="reveal" className="md:col-span-7 xl:col-span-1">
                <h2 className="text-[26px] leading-[34px] sm:text-[38px] sm:leading-[46px] md:text-[34px] md:leading-[42px] lg:text-[42px] lg:leading-[50px] xl:text-[48px] xl:leading-[56px] font-bold text-[#171b35] max-w-[602px]">
                  Start Using{" "}
                  <span className="text-[#2563eb]">MyOwnBillBook</span> Today
                </h2>

                <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                  Grow your business with easy billing &amp; inventory management.
                </p>

                <form
                  onSubmit={handleMobileSignup}
                  className="mt-4 sm:mt-6 xl:mt-[40px] max-w-[600px] flex flex-col gap-2.5 sm:gap-0 sm:flex-row sm:items-center sm:bg-white sm:border-2 sm:border-[#e5e7ef] sm:rounded-[8px] sm:h-[56px] sm:overflow-hidden"
                >
                  <div className="flex items-center w-full sm:flex-1 min-w-0 h-[48px] sm:h-full bg-white sm:bg-transparent border-2 sm:border-0 border-[#e5e7ef] rounded-[8px] sm:rounded-none overflow-hidden">
                    <div className="relative flex items-center gap-[6px] lg:gap-[8px] pl-[10px] lg:pl-[14px] pr-[8px] lg:pr-[10px] shrink-0">
                      <img
                        src="/images/home/icons/flag-india.svg"
                        alt="India"
                        width={24}
                        height={24}
                        className="scale-[0.85] lg:scale-100 shrink-0"
                      />
                      <div className="relative flex items-center">
                        <select
                          aria-label="Country Code"
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="appearance-none bg-transparent border-none text-[14px] lg:text-[16px] font-medium leading-[24px] text-[#171b35] focus:outline-none cursor-pointer pr-4 lg:pr-5 z-10"
                        >
                          <option value="+91">+91</option>
                          <option value="+971">+971</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                        </select>
                        <img
                          src="/images/home/icons/chevron-down.svg"
                          alt=""
                          width={12}
                          height={12}
                          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2"
                        />
                      </div>
                    </div>

                    <div className="w-[1px] h-[26px] sm:h-[32px] bg-[#e5e7ef] shrink-0" />

                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="Enter mobile number"
                      className="flex-1 min-w-0 h-full px-2.5 lg:px-[16px] bg-transparent border-none text-[13.5px] lg:text-[14px] font-medium leading-[20px] text-[#171b35] placeholder:text-[#667085] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-[144px] lg:w-[168px] xl:w-[208px] h-[44px] sm:h-full rounded-[8px] sm:rounded-none bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] lg:text-[15px] xl:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    Sign up for free
                  </button>
                </form>

                <StoreBadgeButtons
                  onClick={handleOpenSignup}
                  variant="large"
                  className="mt-4 sm:mt-6 xl:mt-[40px] gap-3 lg:gap-5 xl:gap-[24px]"
                />
              </div>

              {/* Right Floating Smartphones Mockup */}
              <div
                data-gsap="float-slow"
                className="md:col-span-5 xl:col-span-1 relative w-full max-w-[260px] sm:max-w-[360px] xl:max-w-[445px] mx-auto aspect-[445/400] overflow-hidden"
              >
                <img
                  src="/images/home/download/smartphones-mockup.webp"
                  alt="MyOwnBillBook Android and iOS mobile billing app screens"
                  loading="lazy"
                  decoding="async"
                  className="absolute h-full left-[-18.56%] max-w-none top-0 w-[134.73%]"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter
        onOpenSignup={handleOpenSignup}
        onScrollToDownload={handleScrollToTop}
      />

      {isDemoModalOpen && (
        <BookDemoModal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          lang={lang}
        />
      )}

      {isLoginModalOpen && (
        <LoginPopupModal
          isOpen={isLoginModalOpen}
          initialMode={loginMode}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}
    </div>
  );
}
