"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Check, X, Trophy } from "lucide-react";
import { useAuth } from "../../../context/auth-context";
import { apiClient } from "../../../lib/api-client";
import { HomeHeader, HomeFooter } from "../home";
import { HOME_CONTAINER, TESTIMONIALS } from "../home/data/home-content";
import { useHomeGsap } from "../home/motion/use-home-gsap";

const BookDemoModal = dynamic(
  () => import("../book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

const LoginPopupModal = dynamic(
  () => import("../../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

const WHY_CHOOSE_ITEMS = [
  {
    title: "1.5 Cr+",
    subtitle: "Happy Customers",
    icon: "/images/desktop/why-customers.webp",
    alt: "1.5 Cr+ happy customers",
  },
  {
    title: "Free",
    subtitle: "Android/iOS App",
    icon: "/images/desktop/why-free-app.webp",
    alt: "Free Android and iOS app",
  },
  {
    title: "Rated 4.8/5",
    subtitle: "On Google Play Store",
    icon: "/images/desktop/why-rating.webp",
    alt: "Rated 4.8 out of 5 on Google Play Store",
  },
  {
    title: "Multi Device",
    subtitle: "Access on Mobile/Desktop",
    icon: "/images/desktop/why-multi-device.webp",
    alt: "Multi-device sync between mobile and desktop",
  },
  {
    title: "Multi User",
    subtitle: "User Management Feature",
    icon: "/images/desktop/why-multi-user.webp",
    alt: "Multi-user role management",
  },
] as const;

const COMPARISON_ROWS = [
  { feature: "Price", other: true, mobb: true },
  { feature: "Custom Invoicing", other: true, mobb: true },
  { feature: "Professional Invoices Themes", other: false, mobb: true },
  { feature: "Barcode Scanning", other: false, mobb: true },
  { feature: "GST Calculations & Reports", other: false, mobb: true },
  { feature: "Multi Payment Modes", other: true, mobb: true },
  { feature: "Payment Tracking & Reminders", other: false, mobb: true },
  { feature: "Client Management", other: false, mobb: true },
  { feature: "Accounting Integration", other: false, mobb: true },
  { feature: "Inventory Tracking", other: false, mobb: true },
  { feature: "Multi-Device Access", other: false, mobb: true },
  { feature: "Real-Time Business Reports", other: false, mobb: true },
] as const;

const KEY_FEATURES = [
  {
    title: "Tax Invoicing",
    image: "/images/desktop/feature-tax-invoicing.webp",
    alt: "GST tax invoicing on MyOwnBillBook desktop app",
  },
  {
    title: "Quick Sale Entry",
    image: "/images/desktop/feature-quick-sale.webp",
    alt: "Quick sale entry screen on MyOwnBillBook desktop app",
  },
  {
    title: "Customize your Bill",
    image: "/images/desktop/feature-customize-bill.webp",
    alt: "Custom billing templates and themes on desktop",
  },
  {
    title: "Easy Payment Modes",
    image: "/images/desktop/feature-payment-modes.webp",
    alt: "Multi payment options in MyOwnBillBook desktop app",
  },
] as const;

interface DesktopPlanCard {
  id: string;
  name: string;
  pricePrefix?: string;
  price: string;
  period: string;
  promoPrefix: string;
  promoHighlight?: string;
  promoSuffix?: string;
  subtitle: string;
  badge?: string;
  highlighted: boolean;
  features: string[];
  extraCount: number;
  cta: string;
}

interface RawSubscriptionPlan {
  id?: string | number;
  tier?: string;
  platform?: string;
  name?: string;
  nameGujarati?: string;
  subtitle?: string;
  subtitleGujarati?: string;
  monthlyPrice?: number | string;
  yearlyPrice?: number | string;
  annualTotal?: number | string;
  discountPercent?: number | string;
  isPopular?: boolean;
  popular?: boolean;
  badge?: string;
  ctaText?: string;
  maxCompanies?: number | string;
  maxUsers?: number | string;
  maxGodowns?: number | string;
  maxInvoicesPerYear?: number | string;
  features?: string[];
  featuresGujarati?: string[];
}

const MAX_VISIBLE_PLAN_FEATURES = 6;

const BILLING_PROCESS_ITEMS = [
  {
    title: "Offline Billing Capability",
    description:
      "By enabling offline billing, MyOwnBillBook enables companies to generate invoices without internet access and synchronise them later with ease.",
    icon: "/images/desktop/process-offline.webp",
    alt: "Offline billing icon",
  },
  {
    title: "Estimate & Quotation Generation",
    description:
      "Before you finalize billing, MyOwnBillBook enables companies to generate and share estimates and quotations quickly.",
    icon: "/images/desktop/process-estimate.webp",
    alt: "Estimate and quotation icon",
  },
  {
    title: "E-invoicing & E-Way Bill",
    description:
      "Creates GST-compliant e-invoices and e-way bills as per GST Council rules to guarantee error-free tax filing and transportation.",
    icon: "/images/desktop/process-einvoice.webp",
    alt: "E-invoicing and E-Way bill icon",
  },
  {
    title: "Multi-User Access",
    description:
      "Allows you to give more users role-based access so they can effectively manage reports, inventory, and billing.",
    icon: "/images/desktop/process-multiuser.webp",
    alt: "Multi-user access icon",
  },
  {
    title: "OCR Scanner",
    description:
      "With OCR tool, save time and effort by quickly scanning and extracting text from documents, such as bills and receipts.",
    icon: "/images/desktop/process-ocr.webp",
    alt: "OCR scanner icon",
  },
  {
    title: "Loyalty Points & Discounts",
    description:
      "Offer loyalty points and discounts for regular customers to encourage them to do more business.",
    icon: "/images/desktop/process-loyalty.webp",
    alt: "Loyalty points and discounts icon",
  },
] as const;

/** Desktop Billing Software landing page (/desktop) matched to Desktop.svg. */
export function DesktopPage() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const laptopStageRef = useRef<HTMLDivElement>(null);
  const laptopTiltRef = useRef<HTMLDivElement>(null);
  const laptopGlowRef = useRef<HTMLDivElement>(null);
  const tiltTargetRef = useRef({ x: 0, y: 0, hover: 0 });
  const tiltCurrentRef = useRef({ x: 0, y: 0, hover: 0 });
  const tiltRafRef = useRef<number | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");
  const [rawPlans, setRawPlans] = useState<RawSubscriptionPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);

  useEffect(() => {
    let isMounted = true;
    apiClient
      .get<RawSubscriptionPlan[]>("/subscriptions/plans")
      .then((res) => {
        if (isMounted && Array.isArray(res) && res.length > 0) {
          setRawPlans(res);
        }
      })
      .catch((err) => {
        console.warn("Unable to load desktop pricing plans:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingPlans(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const desktopPlans: DesktopPlanCard[] = useMemo(() => {
    if (rawPlans.length === 0) return [];

    const filtered = rawPlans.filter((p) => {
      if (!p.platform) return true;
      return String(p.platform).toLowerCase() === "desktop";
    });
    const source = filtered.length > 0 ? filtered : rawPlans;
    const isGu = lang === "gu";

    return source.map((p) => {
      const monthly = Number(p.monthlyPrice) || 0;
      const yearly = Number(p.yearlyPrice) || monthly;
      const annualTotal = Number(p.annualTotal) || yearly * 12;
      const isFree = annualTotal === 0;
      const annualSavings = Math.max(0, monthly * 12 - annualTotal);
      const discountPercent = Number(p.discountPercent) || 0;

      const isPopular = Boolean(
        p.isPopular ||
          p.popular ||
          (typeof p.badge === "string" &&
            p.badge.toUpperCase().includes("POPULAR"))
      );
      const rawBadge = typeof p.badge === "string" ? p.badge.trim() : "";
      const badgeLabel = isPopular
        ? rawBadge && rawBadge.toUpperCase().includes("POPULAR")
          ? "Most Popular"
          : rawBadge || "Most Popular"
        : rawBadge || undefined;

      const limitFeatures: string[] = [];
      if (p.maxCompanies !== undefined) {
        const c = Number(p.maxCompanies);
        limitFeatures.push(
          c === -1
            ? "Manage Unlimited Businesses"
            : `Manage ${c} ${c === 1 ? "Business" : "Businesses"}`
        );
      }
      if (p.maxUsers !== undefined) {
        const u = Number(p.maxUsers);
        limitFeatures.push(
          u === -1
            ? "Access for Unlimited Users"
            : `Access for ${u} ${u === 1 ? "User" : "Users"}`
        );
      }
      if (p.maxGodowns !== undefined) {
        const g = Number(p.maxGodowns);
        limitFeatures.push(
          g === -1
            ? "Unlimited Godowns & Auto Cloud Sync"
            : `${g} ${g === 1 ? "Godown" : "Godowns"} & Auto Sync`
        );
      }
      if (p.maxInvoicesPerYear !== undefined) {
        const inv = Number(p.maxInvoicesPerYear);
        limitFeatures.push(
          inv === -1
            ? "Unlimited GST Invoices / year"
            : `Up to ${inv.toLocaleString("en-IN")} Invoices / year`
        );
      }

      const apiFeatures: string[] =
        isGu && Array.isArray(p.featuresGujarati) && p.featuresGujarati.length > 0
          ? p.featuresGujarati
          : Array.isArray(p.features)
          ? p.features
          : [];

      const seen = new Set<string>();
      const combinedFeatures: string[] = [];
      for (const feat of [...limitFeatures, ...apiFeatures]) {
        const label = String(feat || "").trim();
        const key = label.toLowerCase();
        if (!label || seen.has(key)) continue;
        seen.add(key);
        combinedFeatures.push(label);
      }

      const visibleFeatures = combinedFeatures.slice(0, MAX_VISIBLE_PLAN_FEATURES);
      const extraCount = Math.max(0, combinedFeatures.length - visibleFeatures.length);

      return {
        id: String(p.id || p.tier || p.name),
        name: (isGu ? p.nameGujarati || p.name : p.name) || "Plan",
        pricePrefix: isFree ? "Lifetime" : undefined,
        price: isFree ? "Free" : `₹ ${annualTotal.toLocaleString("en-IN")}`,
        period: isFree ? "" : "/ year",
        promoPrefix: isFree
          ? "Limited Access"
          : annualSavings > 0
          ? "Save "
          : discountPercent > 0
          ? "Save "
          : "1 Year Plan",
        promoHighlight: isFree
          ? undefined
          : annualSavings > 0
          ? `₹${annualSavings.toLocaleString("en-IN")}`
          : discountPercent > 0
          ? `${discountPercent}%`
          : undefined,
        promoSuffix: isFree
          ? undefined
          : annualSavings > 0 || discountPercent > 0
          ? " on annual plan!"
          : undefined,
        subtitle:
          (isGu ? p.subtitleGujarati || p.subtitle : p.subtitle) ||
          "Perfect for getting started",
        badge: badgeLabel,
        highlighted: isPopular,
        features: visibleFeatures,
        extraCount,
        cta: p.ctaText || "Start Trial",
      };
    });
  }, [rawPlans, lang]);

  useHomeGsap(scopeRef);

  const startTiltLoop = useCallback(() => {
    if (tiltRafRef.current !== null) return;

    const MAX_ROTATE_Y = 20;
    const MAX_ROTATE_X = 12;
    const MAX_SHIFT_X = 16;
    const MAX_SHIFT_Y = 10;
    const LERP = 0.09;

    const tick = () => {
      const target = tiltTargetRef.current;
      const cur = tiltCurrentRef.current;

      cur.x += (target.x - cur.x) * LERP;
      cur.y += (target.y - cur.y) * LERP;
      cur.hover += (target.hover - cur.hover) * LERP;

      if (laptopTiltRef.current) {
        const rotX = -cur.y * MAX_ROTATE_X;
        const rotY = cur.x * MAX_ROTATE_Y;
        const shiftX = cur.x * MAX_SHIFT_X;
        const shiftY = cur.y * MAX_SHIFT_Y;
        const scale = 1 + cur.hover * 0.035;
        const shadowX = -cur.x * 20;
        const shadowY = 18 - cur.y * 10;
        const shadowBlur = 34 + cur.hover * 10;
        const shadowAlpha = 0.14 + cur.hover * 0.06;

        laptopTiltRef.current.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        laptopTiltRef.current.style.filter = `drop-shadow(${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(23,27,53,${shadowAlpha.toFixed(3)}))`;
      }

      if (laptopGlowRef.current) {
        laptopGlowRef.current.style.transform = `translate3d(${(cur.x * 40).toFixed(1)}px, ${(cur.y * 28).toFixed(1)}px, 0)`;
        laptopGlowRef.current.style.opacity = (cur.hover * 0.9).toFixed(3);
      }

      const settled =
        Math.abs(target.x - cur.x) < 0.001 &&
        Math.abs(target.y - cur.y) < 0.001 &&
        Math.abs(target.hover - cur.hover) < 0.001;

      if (settled) {
        cur.x = target.x;
        cur.y = target.y;
        cur.hover = target.hover;
        if (target.hover === 0 && laptopTiltRef.current) {
          laptopTiltRef.current.style.transform =
            "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0px, 0px, 0) scale(1)";
          laptopTiltRef.current.style.filter =
            "drop-shadow(0px 18px 34px rgba(23,27,53,0.14))";
        }
        tiltRafRef.current = null;
        return;
      }

      tiltRafRef.current = window.requestAnimationFrame(tick);
    };

    tiltRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      if (tiltRafRef.current !== null) {
        window.cancelAnimationFrame(tiltRafRef.current);
      }
    };
  }, []);

  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const stage = laptopStageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - centerX) / (rect.width * 0.9)));
      const dy = Math.max(-1, Math.min(1, (e.clientY - centerY) / (rect.height * 0.9)));

      tiltTargetRef.current = { x: dx, y: dy, hover: 1 };
      startTiltLoop();
    },
    [startTiltLoop]
  );

  const handleHeroPointerLeave = useCallback(() => {
    tiltTargetRef.current = { x: 0, y: 0, hover: 0 };
    startTiltLoop();
  }, [startTiltLoop]);

  const handleToggleLang = useCallback(() => {
    setLang(lang === "en" ? "gu" : "en");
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

  return (
    <div
      ref={scopeRef}
      className="min-h-screen bg-white text-[#171b35] font-sans overflow-x-clip"
    >
      <HomeHeader
        lang={lang}
        activeNav="desktop"
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pt-[64px] sm:pt-[72px]">
        {/* 1. HERO SECTION */}
        <section
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="relative overflow-hidden bg-[#f8faff]"
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
            <img
              src="/images/about/hero-wave-bg.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div
            className={`${HOME_CONTAINER} relative z-10 py-10 sm:py-12 lg:py-14 xl:py-0 xl:h-[600px] flex items-center`}
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-8 xl:gap-10">
              {/* Left Copy */}
              <div className="lg:col-span-6 text-left">
                <div
                  data-gsap="hero-stagger"
                  className="inline-flex items-center px-[16px] py-[6px] rounded-[24px] bg-[#0f9d8a]/10 text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold"
                >
                  Desktop
                </div>

                <h1
                  data-gsap="hero-stagger"
                  className="mt-4 sm:mt-[20px] text-[32px] leading-[40px] sm:text-[42px] sm:leading-[50px] xl:text-[48px] xl:leading-[56px] font-bold tracking-[-0.02em] text-[#171b35]"
                >
                  Billing Software for{" "}
                  <span className="text-[#2563eb]">PC</span>
                </h1>

                <p
                  data-gsap="hero-stagger"
                  className="mt-4 sm:mt-[18px] text-[15px] leading-[24px] sm:text-[16px] sm:leading-[26px] xl:text-[17px] xl:leading-[27px] font-normal text-[#475467] max-w-[540px]"
                >
                  Providing you a simple and efficient billing application for
                  your PC to create professional invoices in seconds, track
                  income &amp; expenses easily. Download a free billing software
                  for your PC and enjoy a faster billing experience.
                </p>

                <div data-gsap="hero-stagger" className="mt-6 sm:mt-8">
                  <button
                    type="button"
                    onClick={handleOpenSignup}
                    className="h-[48px] sm:h-[52px] px-7 sm:px-8 rounded-[10px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[14.5px] sm:text-[15.5px] font-semibold transition-colors cursor-pointer shadow-[0_6px_18px_rgba(37,99,235,0.22)]"
                  >
                    Download MyOwnBillBook for Desktop
                  </button>
                </div>
              </div>

              {/* Right Laptop Mockup (interactive 3D cursor-tracking tilt) */}
              <div
                ref={laptopStageRef}
                className="lg:col-span-6 flex justify-center lg:justify-end relative"
              >
                {/* Soft ambient cursor-following glow */}
                <div
                  ref={laptopGlowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 m-auto w-[78%] h-[78%] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.18)_0%,rgba(56,189,248,0.10)_42%,transparent_72%)] blur-2xl opacity-0 will-change-transform"
                />

                <div
                  data-gsap="float-slow"
                  className="w-full flex justify-center lg:justify-end relative z-10"
                >
                  <div
                    ref={laptopTiltRef}
                    className="w-full max-w-[660px] will-change-transform"
                    style={{
                      transform:
                        "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0px, 0px, 0) scale(1)",
                      filter: "drop-shadow(0px 18px 34px rgba(23,27,53,0.14))",
                    }}
                  >
                    <img
                      src="/images/desktop/hero-laptop.webp"
                      alt="MyOwnBillBook PC billing software displaying GST invoice and income analytics"
                      draggable={false}
                      className="w-full h-auto object-contain select-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. WHY CHOOSE MYOWNBILLBOOK */}
        <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[680px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Desktop Features
              </div>

              <h2 className="mt-3 sm:mt-4 text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
                Why Choose MyOwnBillBook?
              </h2>

              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085] max-w-[590px] mx-auto">
                MyOwnBillBook has been serving Indian small businesses since
                2016 by building a billing system compatible with PCs.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-10 sm:mt-12 xl:mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 xl:gap-6"
            >
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.title}
                  data-gsap="stagger-item"
                  className="rounded-[16px] border border-[#e4e7ec] bg-white px-4 pt-6 pb-5 sm:pt-7 sm:pb-6 flex flex-col items-center text-center shadow-[0_2px_10px_rgba(16,24,40,0.03)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(37,99,235,0.10)] hover:border-[#2563eb]/30"
                >
                  <div className="h-[72px] sm:h-[82px] flex items-center justify-center">
                    <img
                      src={item.icon}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full w-auto max-w-[116px] object-contain"
                    />
                  </div>

                  <h3 className="mt-5 text-[18px] leading-[24px] sm:text-[20px] sm:leading-[26px] font-bold text-[#171b35]">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-[12.5px] leading-[18px] sm:text-[13px] text-[#667085]">
                    {item.subtitle}
                  </p>

                  <span
                    aria-hidden="true"
                    className="mt-4 w-16 h-[3px] rounded-full bg-[#2563eb]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. COMPARISON TABLE */}
        <section className="py-10 sm:py-14 lg:py-16 xl:py-[72px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[780px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Desktop Features
              </div>

              <h2 className="mt-3 sm:mt-4 text-[24px] leading-[32px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
                Why is MyOwnBillBook PC Billing Software the Best Choice for
                Small Business?
              </h2>
            </div>

            <div data-gsap="reveal" className="mt-9 sm:mt-12">
              <div className="overflow-x-auto rounded-[12px] border border-[#e4e7ec]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#eef3ff]">
                      <th className="py-4 px-5 sm:px-6 text-[14.5px] sm:text-[15.5px] font-semibold text-[#171b35] border-b border-r border-[#e4e7ec] w-[50%]">
                        Features
                      </th>
                      <th className="py-4 px-4 text-center text-[14px] sm:text-[15px] font-semibold text-[#171b35] border-b border-r border-[#e4e7ec] w-[25%]">
                        Other Billing Software
                      </th>
                      <th className="py-4 px-4 text-center text-[14px] sm:text-[15px] font-semibold text-[#171b35] border-b border-[#e4e7ec] w-[25%]">
                        <span className="text-[#2563eb]">MyOwnBillBook</span>{" "}
                        Software
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {COMPARISON_ROWS.map((row, idx) => {
                      const isLast = idx === COMPARISON_ROWS.length - 1;
                      return (
                        <tr
                          key={row.feature}
                          className="bg-white hover:bg-[#f9fbff] transition-colors"
                        >
                          <td
                            className={`py-3.5 px-5 sm:px-6 text-[14px] sm:text-[15px] font-medium text-[#171b35] border-r border-[#e4e7ec] ${
                              isLast ? "" : "border-b"
                            }`}
                          >
                            {row.feature}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-center border-r border-[#e4e7ec] ${
                              isLast ? "" : "border-b"
                            }`}
                          >
                            {row.other ? (
                              <Check
                                className="w-5 h-5 mx-auto text-[#2563eb]"
                                strokeWidth={2.5}
                                aria-label="Included"
                              />
                            ) : (
                              <X
                                className="w-5 h-5 mx-auto text-[#dc2626]"
                                strokeWidth={2.5}
                                aria-label="Not included"
                              />
                            )}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-center border-[#e4e7ec] ${
                              isLast ? "" : "border-b"
                            }`}
                          >
                            <Check
                              className="w-5 h-5 mx-auto text-[#2563eb]"
                              strokeWidth={2.5}
                              aria-label="Included"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-center sm:justify-end">
                <button
                  type="button"
                  onClick={handleOpenSignup}
                  className="mt-4 sm:mt-0 w-full sm:w-[25%] min-w-[220px] h-[52px] px-6 rounded-[8px] sm:rounded-t-none sm:rounded-b-[10px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[14.5px] sm:text-[15px] font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  Download MyOwnBillBook
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. KEY PC BILLING SOFTWARE FEATURES */}
        <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[820px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Powerful Features
              </div>

              <h2 className="mt-3 sm:mt-4 text-[24px] leading-[32px] sm:text-[34px] sm:leading-[42px] xl:text-[38px] xl:leading-[46px] font-bold tracking-[-0.015em] text-[#171b35]">
                Key PC Billing Software Features for Indian Small Businesses
              </h2>

              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-[#667085] max-w-[680px] mx-auto">
                From creating invoices to tracking payments, MyOwnBillBook helps
                you manage your business effortlessly.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-10 sm:mt-12 xl:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-[24px]"
            >
              {KEY_FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  data-gsap="stagger-item"
                  className="rounded-[16px] border border-[#e5e7ef] bg-white overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-[#2563eb]/45 hover:shadow-[0_12px_28px_rgba(37,99,235,0.10)]"
                >
                  <div className="h-[156px] w-full px-5 py-3.5 border-b border-[#e5e7ef] bg-white flex items-center justify-center">
                    <img
                      src={feat.image}
                      alt={feat.alt}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  </div>
                  <div className="h-[60px] px-4 bg-white flex items-center justify-center text-center">
                    <h3 className="text-[16px] sm:text-[18px] leading-[24px] font-semibold text-[#171b35]">
                      {feat.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. DESKTOP PRICING */}
        <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[740px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Desktop Pricing
              </div>

              <h2 className="mt-3 sm:mt-4 text-[24px] leading-[32px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
                MyOwnBillBook Desktop App Pricing for Your Business
              </h2>

              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085]">
                We offer plans that match your needs. Pay only for the plan that
                helps you grow.
              </p>
            </div>

            {isLoadingPlans ? (
              <div className="mt-12 sm:mt-14 xl:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-6 items-stretch">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-[18px] border border-[#e4e7ec] bg-white p-6 flex flex-col animate-pulse"
                  >
                    <div className="h-5 w-28 bg-slate-200 rounded" />
                    <div className="mt-4 h-9 w-36 bg-slate-200 rounded" />
                    <div className="mt-3 h-6 w-44 bg-slate-100 rounded-full" />
                    <div className="mt-3 h-4 w-40 bg-slate-100 rounded" />
                    <div className="my-5 border-t border-[#eaecf0]" />
                    <div className="space-y-3 flex-1">
                      <div className="h-4 w-full bg-slate-100 rounded" />
                      <div className="h-4 w-5/6 bg-slate-100 rounded" />
                      <div className="h-4 w-4/5 bg-slate-100 rounded" />
                      <div className="h-4 w-full bg-slate-100 rounded" />
                      <div className="h-4 w-3/4 bg-slate-100 rounded" />
                    </div>
                    <div className="mt-7 h-[46px] w-full bg-slate-200 rounded-[10px]" />
                  </div>
                ))}
              </div>
            ) : desktopPlans.length === 0 ? (
              <div className="mt-12 sm:mt-14 xl:mt-16 rounded-[18px] border border-[#e4e7ec] bg-white p-10 text-center">
                <p className="text-[16px] font-medium text-[#667085]">
                  No desktop subscription plans are currently available.
                </p>
                <Link
                  href="/pricing"
                  className="mt-4 inline-flex items-center justify-center h-[44px] px-6 rounded-[10px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[14.5px] font-semibold transition-colors"
                >
                  View All Plans
                </Link>
              </div>
            ) : (
              <div
                className={`mt-12 sm:mt-14 xl:mt-16 grid grid-cols-1 items-stretch gap-5 xl:gap-6 ${
                  desktopPlans.length === 1
                    ? "max-w-[380px] mx-auto"
                    : desktopPlans.length === 2
                    ? "sm:grid-cols-2 max-w-[780px] mx-auto"
                    : desktopPlans.length === 3
                    ? "sm:grid-cols-2 lg:grid-cols-3"
                    : "sm:grid-cols-2 lg:grid-cols-4"
                }`}
              >
                {desktopPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative rounded-[18px] bg-white p-6 flex flex-col transition-all duration-200 hover:-translate-y-1 ${
                      plan.highlighted
                        ? "border-2 border-[#2563eb] shadow-[0_14px_34px_rgba(37,99,235,0.14)]"
                        : "border border-[#e4e7ec] shadow-[0_2px_10px_rgba(16,24,40,0.03)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.10)]"
                    }`}
                  >
                    {plan.highlighted && plan.badge && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[8px] bg-[#2563eb] text-white text-[12px] font-semibold whitespace-nowrap shadow-sm">
                        <Trophy
                          className="w-3.5 h-3.5 text-[#facc15]"
                          aria-hidden="true"
                        />
                        <span>{plan.badge}</span>
                      </div>
                    )}

                    <div className="text-left">
                      <div className="flex items-start justify-between gap-2 min-h-[26px]">
                        <h3 className="text-[16px] sm:text-[17px] leading-[24px] font-semibold text-[#171b35]">
                          {plan.name}
                        </h3>
                        {!plan.highlighted && plan.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-[#eff6ff] border border-[#2563eb]/20 text-[#2563eb] text-[10px] font-semibold uppercase tracking-wide shrink-0">
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                        {plan.pricePrefix && (
                          <span className="text-[28px] leading-[34px] font-bold text-[#171b35]">
                            {plan.pricePrefix}
                          </span>
                        )}
                        <span className="text-[28px] leading-[34px] font-bold text-[#2563eb]">
                          {plan.price}
                        </span>
                        {plan.period && (
                          <span className="text-[14px] font-medium text-[#667085]">
                            {plan.period}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-[#e6f6f4] text-[11.5px] font-medium text-[#171b35]">
                        <span>
                          {plan.promoPrefix}
                          {plan.promoHighlight && (
                            <span className="font-semibold text-[#2563eb]">
                              {plan.promoHighlight}
                            </span>
                          )}
                          {plan.promoSuffix}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[13px] text-[#667085]">
                        {plan.subtitle}
                      </p>
                    </div>

                    <div className="my-5 border-t border-[#eaecf0]" />

                    <ul className="space-y-3 flex-1">
                      {plan.features.map((feat, fIdx) => (
                        <li
                          key={`${plan.id}-feat-${fIdx}`}
                          className="flex items-start gap-2.5 text-[13.5px] leading-[19px] sm:text-[14px] sm:leading-[20px] text-[#171b35] text-left"
                        >
                          <span className="w-[18px] h-[18px] mt-[1px] rounded-full bg-[#2563eb] text-white flex items-center justify-center shrink-0">
                            <Check
                              className="w-3 h-3"
                              strokeWidth={3}
                              aria-hidden="true"
                            />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {plan.extraCount > 0 && (
                      <Link
                        href="/pricing"
                        className="mt-3 text-left text-[12.5px] font-medium text-[#2563eb] hover:underline"
                      >
                        +{plan.extraCount} more features — View details
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleOpenSignup}
                      className={`mt-6 w-full h-[46px] rounded-[10px] text-[14.5px] font-semibold transition-colors cursor-pointer ${
                        plan.highlighted
                          ? "bg-[#2563eb] hover:bg-[#1d4ed8] text-white"
                          : "bg-white hover:bg-[#eff6ff] text-[#2563eb] border border-[#2563eb]"
                      }`}
                    >
                      {plan.cta}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 6. BILLING PROCESS (3x2 GRID) */}
        <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[740px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Billing Process
              </div>

              <h2 className="mt-3 sm:mt-4 text-[24px] leading-[32px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
                Easy Management of All Billing Processes on Your Computer
              </h2>

              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085]">
                We offer plans that match your needs. Pay only for the plan that
                helps you grow.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-10 sm:mt-12 xl:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 xl:gap-6"
            >
              {BILLING_PROCESS_ITEMS.map((item) => (
                <div
                  key={item.title}
                  data-gsap="stagger-item"
                  className="rounded-[18px] border border-[#2563eb]/65 bg-white p-6 sm:p-7 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#2563eb] hover:shadow-[0_12px_28px_rgba(37,99,235,0.10)]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-[46px] h-[46px] rounded-[10px] bg-[#eaf1ff] flex items-center justify-center shrink-0 p-2">
                      <img
                        src={item.icon}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <h3 className="text-[17px] leading-[23px] sm:text-[18px] sm:leading-[24px] font-bold text-[#171b35]">
                      {item.title}
                    </h3>
                  </div>

                  <p className="mt-4 text-[13.5px] leading-[21px] sm:text-[14px] sm:leading-[22px] text-[#667085]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. CUSTOMER TESTIMONIALS */}
        <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="text-center max-w-[780px] mx-auto">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Trusted &amp; Loved by Business
              </div>

              <h2 className="mt-3 sm:mt-4 text-[24px] leading-[32px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
                What Customers are Talking About MyOwnBillBook PC Billing App?
              </h2>

              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085] max-w-[600px] mx-auto">
                See how businesses across India are increasing sales, reducing
                overdues, and growing faster with MyOwnBillBook.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-10 sm:mt-12 xl:mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 xl:gap-6"
            >
              {TESTIMONIALS.map((card, idx) => (
                <div
                  key={idx}
                  data-gsap="stagger-item"
                  className="p-[1px] rounded-[20px] xl:rounded-[24px] bg-[#2563eb] hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(37,99,235,0.12)] transition-all duration-200"
                >
                  <div className="bg-white rounded-[19px] xl:rounded-[23px] p-3.5 lg:p-4 flex flex-col justify-between h-full">
                    <div className="relative w-full h-[200px] md:h-[175px] lg:h-[210px] xl:h-[236px] rounded-[14px] xl:rounded-[16px] overflow-hidden bg-[#ff8d28]">
                      <img
                        src={card.photo}
                        alt="MyOwnBillBook desktop customer testimonial"
                        loading="lazy"
                        decoding="async"
                        className={`absolute max-w-none ${card.photoClass}`}
                      />
                      <div
                        className={`absolute overflow-hidden pointer-events-none ${card.logoWordmark}`}
                      >
                        <img
                          src="/images/home/brand/logo-growth.webp"
                          alt=""
                          className="absolute h-[197.04%] left-[-34.33%] max-w-none top-[-49.46%] w-[136.43%]"
                        />
                      </div>
                      <div
                        className={`absolute overflow-hidden pointer-events-none ${card.logoIcon}`}
                      >
                        <img
                          src="/images/home/brand/logo-growth.webp"
                          alt=""
                          className="absolute h-[146.6%] left-[-5.15%] max-w-none top-[-20%] w-[394.49%]"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <img
                        src="/images/home/icons/quote-mark.svg"
                        alt=""
                        width={26}
                        height={20}
                        className="shrink-0 mt-[2px]"
                      />
                      <p className="text-[14px] lg:text-[15px] leading-[22px] font-medium text-[#171b35]">
                        MyOwnBillBook has made our billing super easy. Sales
                        have grown by 40%!
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pb-[2px]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src="/images/home/testimonials/testimonial-avatar.webp"
                          alt="Aniket Lunagariya"
                          width={38}
                          height={38}
                          loading="lazy"
                          decoding="async"
                          className="w-[36px] h-[36px] rounded-full object-cover shrink-0"
                        />
                        <div className="text-left">
                          <p className="text-[13.5px] font-semibold leading-[18px] text-[#171b35]">
                            Aniket Lunagariya
                          </p>
                          <p className="text-[11.5px] font-medium leading-[16px] text-[#667085]">
                            Retail Business Owner
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center shrink-0">
                        {[0, 1, 2, 3, 4].map((star) => (
                          <img
                            key={star}
                            src="/images/home/icons/star-filled.svg"
                            alt=""
                            width={18}
                            height={18}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. BOTTOM CTA BANNER */}
        <section className="bg-[#2563eb] overflow-hidden">
          <div className={HOME_CONTAINER}>
            <div
              data-gsap="reveal"
              className="py-12 sm:py-16 xl:py-[70px] max-w-[808px] mx-auto text-center flex flex-col items-center"
            >
              <h2 className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-white">
                Start Billing Smarter Today
              </h2>
              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-white/90 max-w-[640px]">
                Join 1.5 Crore+ businesses who trust MyOwnBillBook for their GST
                billing, inventory, and accounting. Get started in minutes, not
                days.
              </p>
              <button
                type="button"
                onClick={handleOpenSignup}
                className="mt-6 sm:mt-8 h-[46px] sm:h-[48px] px-7 sm:px-9 rounded-[8px] bg-white hover:bg-[#f8fafc] text-[#2563eb] text-[15px] sm:text-[16px] font-semibold transition-colors cursor-pointer shadow-sm"
              >
                Download MyOwnBillBook
              </button>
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
