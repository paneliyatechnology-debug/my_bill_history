"use client";

import React, { useState, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ChevronRight } from "lucide-react";
import { useAuth } from "../../../context/auth-context";
import { HomeHeader, HomeFooter } from "../home";
import { HOME_CONTAINER } from "../home/data/home-content";
import { useHomeGsap } from "../home/motion/use-home-gsap";
import {
  INVOICE_TOP_STEPS,
  INVOICE_BOTTOM_STEPS,
  type InvoiceStep,
} from "./data/solution-content";

const HeroAmbientCanvas = dynamic(
  () =>
    import("../home/motion/hero-ambient-canvas").then(
      (m) => m.HeroAmbientCanvas
    ),
  { ssr: false }
);

const BookDemoModal = dynamic(
  () => import("../book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

const LoginPopupModal = dynamic(
  () => import("../../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

function StepCard({ step }: { step: InvoiceStep }) {
  return (
    <div
      data-gsap="stagger-item"
      className="bg-white border border-[#e5e7ef] rounded-[16px] px-4 sm:px-6 py-4 sm:py-6 flex items-start gap-4 sm:gap-5 hover:border-[#4338ca]/30 hover:shadow-xs transition-all duration-200"
    >
      <span
        className="w-[34px] sm:w-[40px] shrink-0 text-center text-[42px] leading-[48px] sm:text-[56px] sm:leading-[64px] font-bold bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] bg-clip-text text-transparent opacity-50 select-none"
        aria-hidden="true"
      >
        {step.number}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="text-[16px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-semibold text-[#171b35]">
          {step.title}
        </h3>
        <p className="mt-1 sm:mt-[4px] text-[13px] leading-[19px] sm:text-[14px] sm:leading-[20px] font-medium text-[#667085]">
          {step.richParts
            ? step.richParts.map((part, idx) =>
                part.bold ? (
                  <strong key={idx} className="font-bold text-[#171b35]">
                    {part.text}
                  </strong>
                ) : (
                  <React.Fragment key={idx}>{part.text}</React.Fragment>
                )
              )
            : step.description}
        </p>
      </div>
    </div>
  );
}

/** Figma-matched Solution Page: GST Billing & Invoicing (node 107:123). */
export function GstBillingSolutionPage() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");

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

  const handleScrollToVideoOrDownload = useCallback(() => {
    const el = document.getElementById("video-guide");
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    } else {
      handleOpenSignup();
    }
  }, [handleOpenSignup]);

  return (
    <div
      ref={scopeRef}
      className="home-landing-scope min-h-screen bg-white text-[#171b35] selection:bg-[#4338ca]/15 selection:text-[#171b35] overflow-x-clip"
      style={{
        fontFamily:
          "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <HomeHeader
        lang={lang}
        activeNav="solution"
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pb-10 sm:pb-14 xl:pb-16">
        {/* 1. BREADCRUMB BAR */}
        <div className="pt-3 sm:pt-4 pb-3 sm:pb-4 bg-white">
          <div className={HOME_CONTAINER}>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[13px] sm:text-[14px] font-medium leading-[20px] text-[#667085]"
            >
              <Link href="/" className="hover:text-[#4338ca] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <Link
                href="/features"
                className="hover:text-[#4338ca] transition-colors"
              >
                Solution
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="text-[#667085]" aria-current="page">
                GST Billing &amp; Invoicing
              </span>
            </nav>
          </div>
        </div>

        {/* 2. SOLUTION HERO SECTION */}
        <section className="relative overflow-hidden bg-[#f8faff]">
          <img
            src="/images/home/hero/hero-wave-bg-18ad03.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />

          <HeroAmbientCanvas />

          <div className="max-w-[1440px] mx-auto relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-0 min-[1440px]:pl-[108px] min-[1440px]:pr-0 py-6 sm:py-9 md:py-10 xl:py-[clamp(28px,4.5vh,52px)] xl:min-h-[clamp(440px,60vh,580px)] grid grid-cols-1 md:grid-cols-[minmax(0,360px)_1fr] lg:grid-cols-[minmax(0,460px)_1fr] xl:grid-cols-[minmax(0,550px)_1fr] min-[1440px]:grid-cols-[587px_683px] min-[1440px]:justify-between items-center gap-5 sm:gap-7 md:gap-5 lg:gap-7 xl:gap-6 min-[1440px]:gap-0">
            {/* Left Copy */}
            <div className="relative z-10 max-w-[587px]">
              <div
                data-gsap="hero-stagger"
                className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]"
              >
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  Create GST Bills &amp; Invoices In Seconds
                </span>
              </div>

              <h1
                data-gsap="hero-stagger"
                className="mt-3 sm:mt-[24px] text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] md:text-[32px] md:leading-[40px] lg:text-[42px] lg:leading-[52px] xl:text-[46px] xl:leading-[58px] min-[1440px]:text-[48px] min-[1440px]:leading-[64px] font-bold text-[#171b35]"
              >
                GST <span className="text-[#4338ca]">Billing</span> &amp;{" "}
                <span className="text-[#0f9d8a]">Invoicing</span>
              </h1>

              <p
                data-gsap="hero-stagger"
                className="mt-2.5 sm:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14.5px] md:leading-[22px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[587px]"
              >
                Create GST and non-GST invoices, customise bill details and
                designs, automate calculations, record payments and print or
                share invoices with customers - all in one place.
              </p>

              <button
                data-gsap="hero-stagger"
                type="button"
                onClick={handleOpenSignup}
                className="mt-4 sm:mt-[28px] xl:mt-[36px] min-[1440px]:mt-[40px] w-full sm:w-[240px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
              >
                Sign up for free
              </button>
            </div>

            {/* Right Billing Dashboard Illustration */}
            <div
              data-gsap="float"
              className="relative w-full max-w-[420px] sm:max-w-[520px] md:max-w-none mx-auto aspect-[683/480] min-[1440px]:w-[683px] min-[1440px]:h-[480px] md:ml-auto pointer-events-none"
            >
              <img
                src="/images/solution/billing-dashboard-hero-4ebae7.png"
                alt="MyOwnBillBook GST Billing & Sales Invoice Dashboard"
                className="w-full h-full object-contain object-center md:object-right drop-shadow-[0_20px_40px_rgba(37,55,241,0.12)]"
              />
            </div>
          </div>
        </section>

        {/* 3. GST BILLING & INVOICING OVERVIEW */}
        <section className="mt-10 sm:mt-14 lg:mt-14 xl:mt-[clamp(52px,8.5vh,116px)]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-6 min-[1440px]:pl-[108px] min-[1440px]:pr-3">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr] xl:grid-cols-[minmax(0,620px)_1fr] min-[1440px]:grid-cols-[minmax(0,704px)_612px] items-center gap-6 sm:gap-8 xl:gap-10 min-[1440px]:gap-[16px]">
              <div data-gsap="reveal">
                <h2 className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35] max-w-[496px]">
                  GST Billing &amp; Invoicing in{" "}
                  <span className="text-[#4338ca]">MyOwn</span>
                  <span className="text-[#0f9d8a]">Bill</span>
                  <span className="text-[#f4a340]">Book</span>
                </h2>

                <div className="mt-4 sm:mt-5 xl:mt-[24px] space-y-3 sm:space-y-[16px] text-[14px] leading-[22px] sm:text-[16px] sm:leading-[24px] font-medium text-[#171b35] max-w-[704px]">
                  <p>
                    MyOwnBillBook lets you create and manage GST and non-GST
                    sales invoices from a single billing platform. You can add
                    customers and products, add/remove invoice fields, apply
                    taxes and discounts, customise invoice designs/themes, and
                    record payments as part of the billing process.
                  </p>
                  <p>
                    The best billing software automatically calculates invoice
                    totals and keeps related sales, payment and stock records
                    updated based on your transactions. Once created, invoices
                    can be reviewed, printed, shared and managed effortlessly.
                  </p>
                </div>
              </div>

              <div
                data-gsap="reveal"
                className="relative w-full max-w-[460px] sm:max-w-[540px] lg:max-w-[612px] mx-auto lg:ml-auto aspect-[612/408]"
              >
                <img
                  src="/images/solution/gst-invoice-features.png"
                  alt="MyOwnBillBook GST Invoice Features"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. QUICK AND EASY PROCESS — 9 STEPS */}
        <section className="mt-10 sm:mt-14 lg:mt-14 xl:mt-[clamp(52px,8.5vh,116px)]">
          <div className={HOME_CONTAINER}>
            {/* Top 2-Column Intro + Steps 1-4 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-[minmax(0,600px)_1fr] gap-6 sm:gap-8 xl:gap-[24px] items-start">
              {/* Left Intro & Illustration */}
              <div className="lg:col-span-5 xl:col-span-1">
                <div data-gsap="reveal" className="max-w-[600px]">
                  <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                    <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                      Quick And Easy Process
                    </span>
                  </div>

                  <h2 className="mt-3 sm:mt-5 xl:mt-[24px] text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                    Create GST or Non-GST Invoices in{" "}
                    <span className="text-[#4338ca]">Seconds</span>
                  </h2>

                  <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                    Follow these simple steps to generate professional invoices
                    effortlessly.
                  </p>
                </div>

                <div
                  data-gsap="reveal"
                  className="mt-5 sm:mt-8 xl:mt-[16px] max-w-[440px] sm:max-w-[520px] lg:max-w-[601px] mx-auto lg:mx-0 aspect-[601/400]"
                >
                  <img
                    src="/images/solution/gst-billing-steps-illustration.png"
                    alt="GST-Ready Invoice Billing Illustration"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Right Steps 1-4 */}
              <div
                data-gsap="stagger-group"
                className="lg:col-span-7 xl:col-span-1 space-y-3.5 sm:space-y-4 xl:space-y-[20px] min-[1536px]:space-y-[24px] lg:pt-1 xl:pt-2 min-[1536px]:pt-[29px]"
              >
                {INVOICE_TOP_STEPS.map((step) => (
                  <StepCard key={step.number} step={step} />
                ))}
              </div>
            </div>

            {/* Bottom Full-Width Steps 5-9 */}
            <div
              data-gsap="stagger-group"
              className="mt-3.5 sm:mt-4 xl:mt-[20px] min-[1536px]:mt-[24px] space-y-3.5 sm:space-y-4 xl:space-y-[20px] min-[1536px]:space-y-[24px]"
            >
              {INVOICE_BOTTOM_STEPS.map((step) => (
                <StepCard key={step.number} step={step} />
              ))}
            </div>
          </div>
        </section>

        {/* 5. STEP-BY-STEP VIDEO GUIDE BANNER */}
        <section
          id="video-guide"
          className="mt-10 sm:mt-14 lg:mt-14 xl:mt-[clamp(52px,8.5vh,116px)] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] overflow-hidden"
        >
          <div className={HOME_CONTAINER}>
            <div className="py-8 sm:py-10 xl:py-[56px] min-h-0 xl:min-h-[404px] grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,600px)_520px] xl:justify-between items-center gap-6 sm:gap-8">
              <div data-gsap="reveal" className="md:col-span-6 xl:col-span-1">
                <h2 className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-white max-w-[600px]">
                  Step-by-Step Video Guide to Create Invoices in{" "}
                  <span className="text-[#f4a340]">MyOwnBillBook</span> Billing
                  App
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsDemoModalOpen(true)}
                aria-label="Watch Step-by-Step Video Guide or Book Live Demo"
                data-gsap="reveal"
                className="md:col-span-6 xl:col-span-1 relative w-full max-w-[520px] mx-auto md:ml-auto aspect-[520/292] rounded-[16px] overflow-hidden shadow-lg hover:scale-[1.01] transition-transform duration-200 cursor-pointer block"
              >
                <img
                  src="/images/solution/invoice-video-guide.png"
                  alt="New Invoice Creation Video Guide in MyOwnBillBook"
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter
        onOpenSignup={handleOpenSignup}
        onScrollToDownload={handleScrollToVideoOrDownload}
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
