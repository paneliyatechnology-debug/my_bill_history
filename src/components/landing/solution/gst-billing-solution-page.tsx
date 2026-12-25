"use client";

import React, { useState, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ChevronRight } from "lucide-react";
import { useAuth } from "../../../context/auth-context";
import { HomeHeader, HomeFooter } from "../home";
import {
  HOME_CONTAINER,
  BUSINESS_TYPES,
} from "../home/data/home-content";
import { useHomeGsap } from "../home/motion/use-home-gsap";
import {
  POWERFUL_FEATURES,
  INVOICE_TOP_STEPS,
  INVOICE_BOTTOM_STEPS,
  INVOICE_MANAGEMENT_TOP_CARDS,
  INVOICE_MANAGEMENT_FULL_CARDS,
  type InvoiceStep,
  type PowerfulFeatureCard,
} from "./data/solution-content";
import { SolutionExtraSections } from "./solution-extra-sections";

/** Exact Figma #2563EB icons (64x64 rx=8) extracted from GST Billing & Invoicing SVG. */
function PowerfulFeatureIcon({ icon }: { icon: PowerfulFeatureCard["icon"] }) {
  switch (icon) {
    case "invoice": // basil:document-solid
      return (
        <svg viewBox="168 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="168" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path fillRule="evenodd" clipRule="evenodd" d="M204.5 1125C204.5 1124.87 204.447 1124.74 204.354 1124.65C204.26 1124.55 204.133 1124.5 204 1124.5H190C188.541 1124.5 187.142 1125.08 186.111 1126.11C185.079 1127.14 184.5 1128.54 184.5 1130V1158C184.5 1159.46 185.079 1160.86 186.111 1161.89C187.142 1162.92 188.541 1163.5 190 1163.5H210C211.459 1163.5 212.858 1162.92 213.889 1161.89C214.921 1160.86 215.5 1159.46 215.5 1158V1138.29C215.5 1138.16 215.447 1138.03 215.354 1137.94C215.26 1137.85 215.133 1137.79 215 1137.79H206C205.602 1137.79 205.221 1137.64 204.939 1137.35C204.658 1137.07 204.5 1136.69 204.5 1136.29V1125ZM206 1144.5C206.398 1144.5 206.779 1144.66 207.061 1144.94C207.342 1145.22 207.5 1145.6 207.5 1146C207.5 1146.4 207.342 1146.78 207.061 1147.06C206.779 1147.34 206.398 1147.5 206 1147.5H194C193.602 1147.5 193.221 1147.34 192.939 1147.06C192.658 1146.78 192.5 1146.4 192.5 1146C192.5 1145.6 192.658 1145.22 192.939 1144.94C193.221 1144.66 193.602 1144.5 194 1144.5H206ZM206 1152.5C206.398 1152.5 206.779 1152.66 207.061 1152.94C207.342 1153.22 207.5 1153.6 207.5 1154C207.5 1154.4 207.342 1154.78 207.061 1155.06C206.779 1155.34 206.398 1155.5 206 1155.5H194C193.602 1155.5 193.221 1155.34 192.939 1155.06C192.658 1154.78 192.5 1154.4 192.5 1154C192.5 1153.6 192.658 1153.22 192.939 1152.94C193.221 1152.66 193.602 1152.5 194 1152.5H206Z" fill="#2563EB" />
          <path d="M207.5 1125.65C207.5 1125.28 207.886 1125.05 208.172 1125.28C208.415 1125.47 208.63 1125.7 208.818 1125.96L214.844 1134.35C214.98 1134.55 214.832 1134.79 214.596 1134.79H208C207.867 1134.79 207.74 1134.74 207.646 1134.65C207.553 1134.55 207.5 1134.43 207.5 1134.29V1125.65Z" fill="#2563EB" />
        </svg>
      );
    case "reports": // at-icons:bar-graph
      return (
        <svg viewBox="376 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="376" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M388.5 1123C388.898 1123 389.279 1123.16 389.561 1123.44C389.842 1123.72 390 1124.1 390 1124.5V1162H427.5C427.898 1162 428.279 1162.16 428.561 1162.44C428.842 1162.72 429 1163.1 429 1163.5C429 1163.9 428.842 1164.28 428.561 1164.56C428.279 1164.84 427.898 1165 427.5 1165H388.5C388.102 1165 387.721 1164.84 387.439 1164.56C387.158 1164.28 387 1163.9 387 1163.5V1124.5C387 1124.1 387.158 1123.72 387.439 1123.44C387.721 1123.16 388.102 1123 388.5 1123Z" fill="#2563EB" />
          <path d="M399 1144C399.796 1144 400.559 1144.32 401.121 1144.88C401.684 1145.44 402 1146.2 402 1147V1159H393V1147C393 1146.2 393.316 1145.44 393.879 1144.88C394.441 1144.32 395.204 1144 396 1144H399ZM411 1126C411.796 1126 412.559 1126.32 413.121 1126.88C413.684 1127.44 414 1128.2 414 1129V1159H405V1129C405 1128.2 405.316 1127.44 405.879 1126.88C406.441 1126.32 407.204 1126 408 1126H411ZM423 1138C423.796 1138 424.559 1138.32 425.121 1138.88C425.684 1139.44 426 1140.2 426 1141V1159H417V1141C417 1140.2 417.316 1139.44 417.879 1138.88C418.441 1138.32 419.204 1138 420 1138H423Z" fill="#2563EB" />
        </svg>
      );
    case "customers": // bi:people-fill
      return (
        <svg viewBox="584 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="584" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M613 1162C613 1162 610 1162 610 1159C610 1156 613 1147 625 1147C637 1147 640 1156 640 1159C640 1162 637 1162 637 1162H613ZM625 1144C627.387 1144 629.676 1143.05 631.364 1141.36C633.052 1139.68 634 1137.39 634 1135C634 1132.61 633.052 1130.32 631.364 1128.64C629.676 1126.95 627.387 1126 625 1126C622.613 1126 620.324 1126.95 618.636 1128.64C616.948 1130.32 616 1132.61 616 1135C616 1137.39 616.948 1139.68 618.636 1141.36C620.324 1143.05 622.613 1144 625 1144ZM607.648 1162C607.203 1161.06 606.982 1160.04 607 1159C607 1154.93 609.04 1150.75 612.808 1147.84C610.928 1147.26 608.968 1146.98 607 1147C595 1147 592 1156 592 1159C592 1162 595 1162 595 1162H607.648ZM605.5 1144C607.489 1144 609.397 1143.21 610.803 1141.8C612.21 1140.4 613 1138.49 613 1136.5C613 1134.51 612.21 1132.6 610.803 1131.2C609.397 1129.79 607.489 1129 605.5 1129C603.511 1129 601.603 1129.79 600.197 1131.2C598.79 1132.6 598 1134.51 598 1136.5C598 1138.49 598.79 1140.4 600.197 1141.8C601.603 1143.21 603.511 1144 605.5 1144Z" fill="#2563EB" />
        </svg>
      );
    case "payments": // bi:credit-card-2-back-fill
      return (
        <svg viewBox="792 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="792" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M800 1132C800 1130.41 800.632 1128.88 801.757 1127.76C802.883 1126.63 804.409 1126 806 1126H842C843.591 1126 845.117 1126.63 846.243 1127.76C847.368 1128.88 848 1130.41 848 1132V1147H800V1132ZM834.5 1135C834.102 1135 833.721 1135.16 833.439 1135.44C833.158 1135.72 833 1136.1 833 1136.5V1139.5C833 1139.9 833.158 1140.28 833.439 1140.56C833.721 1140.84 834.102 1141 834.5 1141H840.5C840.898 1141 841.279 1140.84 841.561 1140.56C841.842 1140.28 842 1139.9 842 1139.5V1136.5C842 1136.1 841.842 1135.72 841.561 1135.44C841.279 1135.16 840.898 1135 840.5 1135H834.5ZM800 1153V1156C800 1157.59 800.632 1159.12 801.757 1160.24C802.883 1161.37 804.409 1162 806 1162H842C843.591 1162 845.117 1161.37 846.243 1160.24C847.368 1159.12 848 1157.59 848 1156V1153H800Z" fill="#2563EB" />
        </svg>
      );
    case "backup": // basil:cloud-upload-solid
      return (
        <svg viewBox="1000 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="1000" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path fillRule="evenodd" clipRule="evenodd" d="M1024.92 1134.57C1026.13 1132.7 1027.9 1131.25 1029.98 1130.44C1032.06 1129.64 1034.34 1129.5 1036.49 1130.07C1038.65 1130.63 1040.58 1131.86 1041.99 1133.58C1043.41 1135.3 1044.25 1137.43 1044.39 1139.65C1044.5 1139.65 1044.61 1139.65 1044.73 1139.65C1045.88 1139.65 1047.02 1139.87 1048.09 1140.32C1049.15 1140.76 1050.12 1141.4 1050.93 1142.22C1051.75 1143.03 1052.39 1144 1052.83 1145.06C1053.27 1146.13 1053.5 1147.27 1053.5 1148.42C1053.5 1149.57 1053.27 1150.71 1052.83 1151.78C1052.39 1152.84 1051.75 1153.81 1050.93 1154.62C1050.12 1155.44 1049.15 1156.09 1048.09 1156.53C1047.02 1156.97 1045.88 1157.19 1044.73 1157.19H1022C1020.37 1157.19 1018.75 1156.84 1017.26 1156.17C1015.78 1155.49 1014.45 1154.51 1013.37 1153.28C1012.29 1152.06 1011.49 1150.61 1011.01 1149.05C1010.54 1147.49 1010.4 1145.84 1010.61 1144.22C1010.81 1142.6 1011.37 1141.04 1012.22 1139.65C1013.08 1138.26 1014.23 1137.07 1015.58 1136.16C1016.94 1135.25 1018.47 1134.63 1020.08 1134.36C1021.69 1134.08 1023.34 1134.15 1024.92 1134.57ZM1038.17 1144.94C1038.05 1145.09 1037.9 1145.22 1037.72 1145.32C1037.55 1145.41 1037.36 1145.47 1037.17 1145.49C1036.97 1145.51 1036.77 1145.5 1036.58 1145.44C1036.39 1145.39 1036.22 1145.3 1036.06 1145.17L1033.5 1143.12V1150C1033.5 1150.4 1033.34 1150.78 1033.06 1151.06C1032.78 1151.34 1032.4 1151.5 1032 1151.5C1031.6 1151.5 1031.22 1151.34 1030.94 1151.06C1030.66 1150.78 1030.5 1150.4 1030.5 1150V1143.12L1027.94 1145.17C1027.78 1145.29 1027.61 1145.38 1027.42 1145.44C1027.23 1145.49 1027.03 1145.51 1026.83 1145.49C1026.64 1145.47 1026.45 1145.41 1026.27 1145.31C1026.1 1145.22 1025.95 1145.09 1025.83 1144.94C1025.7 1144.78 1025.61 1144.6 1025.56 1144.42C1025.5 1144.23 1025.49 1144.03 1025.51 1143.83C1025.53 1143.64 1025.59 1143.45 1025.69 1143.27C1025.78 1143.1 1025.91 1142.95 1026.06 1142.83L1031.06 1138.83C1031.32 1138.62 1031.65 1138.5 1031.99 1138.5H1032C1032.36 1138.5 1032.69 1138.63 1032.95 1138.84L1037.94 1142.83C1038.09 1142.95 1038.22 1143.1 1038.32 1143.27C1038.41 1143.45 1038.47 1143.64 1038.49 1143.83C1038.51 1144.03 1038.5 1144.23 1038.44 1144.42C1038.39 1144.61 1038.3 1144.78 1038.17 1144.94Z" fill="#2563EB" />
        </svg>
      );
    case "anywhere": // fluent:phone-laptop-20-filled
      return (
        <svg viewBox="1208 1112 64 64" className="w-[64px] h-[64px] shrink-0" aria-hidden="true">
          <rect opacity="0.1" x="1208" y="1112" width="64" height="64" rx="8" fill="#2563EB" />
          <path d="M1223.2 1130.8C1223.2 1129.85 1223.58 1128.93 1224.25 1128.25C1224.93 1127.58 1225.85 1127.2 1226.8 1127.2H1253.2C1254.15 1127.2 1255.07 1127.58 1255.75 1128.25C1256.42 1128.93 1256.8 1129.85 1256.8 1130.8V1147.6C1256.8 1148.55 1256.42 1149.47 1255.75 1150.15C1255.07 1150.82 1254.15 1151.2 1253.2 1151.2H1240V1139.2C1240 1137.93 1239.49 1136.71 1238.59 1135.81C1237.69 1134.91 1236.47 1134.4 1235.2 1134.4H1223.2V1130.8ZM1240 1156H1258C1258.32 1156 1258.62 1155.87 1258.85 1155.65C1259.07 1155.42 1259.2 1155.12 1259.2 1154.8C1259.2 1154.48 1259.07 1154.18 1258.85 1153.95C1258.62 1153.73 1258.32 1153.6 1258 1153.6H1240V1156ZM1220.8 1140.4C1220.8 1139.45 1221.18 1138.53 1221.85 1137.85C1222.53 1137.18 1223.45 1136.8 1224.4 1136.8H1234C1234.95 1136.8 1235.87 1137.18 1236.55 1137.85C1237.22 1138.53 1237.6 1139.45 1237.6 1140.4V1159.6C1237.6 1160.55 1237.22 1161.47 1236.55 1162.15C1235.87 1162.82 1234.95 1163.2 1234 1163.2H1224.4C1223.45 1163.2 1222.53 1162.82 1221.85 1162.15C1221.18 1161.47 1220.8 1160.55 1220.8 1159.6V1140.4ZM1228 1156C1227.68 1156 1227.38 1156.13 1227.15 1156.35C1226.93 1156.58 1226.8 1156.88 1226.8 1157.2C1226.8 1157.52 1226.93 1157.82 1227.15 1158.05C1227.38 1158.27 1227.68 1158.4 1228 1158.4H1230.4C1230.72 1158.4 1231.02 1158.27 1231.25 1158.05C1231.47 1157.82 1231.6 1157.52 1231.6 1157.2C1231.6 1156.88 1231.47 1156.58 1231.25 1156.35C1231.02 1156.13 1230.72 1156 1230.4 1156H1228Z" fill="#2563EB" />
        </svg>
      );
  }
}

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
      className="group px-5 sm:px-7 py-5 sm:py-6 flex items-start gap-4 sm:gap-5 hover:bg-[#f8faff]/70 transition-colors duration-150"
    >
      <span
        className="w-[34px] sm:w-[40px] shrink-0 text-center text-[40px] leading-[46px] sm:text-[52px] sm:leading-[56px] font-bold text-[#2563eb] opacity-40 group-hover:opacity-75 transition-opacity duration-200 select-none"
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
      className="home-landing-scope min-h-screen bg-white text-[#171b35] selection:bg-[#2563eb]/15 selection:text-[#171b35] overflow-x-clip"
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

      <main className="pb-0">
        {/* 1. BREADCRUMB BAR */}
        <div className="pt-3 sm:pt-4 pb-3 sm:pb-4 bg-white">
          <div className={HOME_CONTAINER}>
            <nav
              data-gsap="hero-stagger"
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-[13px] sm:text-[14px] font-medium leading-[20px] text-[#667085]"
            >
              <Link href="/" className="hover:text-[#2563eb] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <Link
                href="/features"
                className="hover:text-[#2563eb] transition-colors"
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
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
            <img
              src="/images/inventory-management/hero-wave-bg.webp"
              alt=""
              aria-hidden="true"
              className="absolute h-[159.5%] left-[-16.46%] max-w-none top-[-51.5%] w-[132.92%]"
            />
          </div>

          <div className="max-w-[1440px] mx-auto relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-4 min-[1440px]:pl-[108px] min-[1440px]:pr-[40px] py-8 sm:py-10 md:py-12 xl:py-0 min-[1440px]:h-[600px] grid grid-cols-1 md:grid-cols-[minmax(0,360px)_1fr] lg:grid-cols-[minmax(0,460px)_1fr] xl:grid-cols-[minmax(0,550px)_1fr] min-[1440px]:grid-cols-[587px_739px] min-[1440px]:justify-between items-center gap-6 sm:gap-8 lg:gap-6 xl:gap-4 min-[1440px]:gap-0">
            {/* Left Copy */}
            <div className="relative z-10 max-w-[587px]">
              <div
                data-gsap="hero-stagger"
                className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-[16px] py-[6px] rounded-[24px]"
              >
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[20px] text-[#2563eb] whitespace-nowrap">
                  Create GST Bills &amp; Invoices In Seconds
                </span>
              </div>

              <h1
                data-gsap="hero-stagger"
                className="mt-4 sm:mt-[24px] text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] md:text-[32px] md:leading-[40px] lg:text-[42px] lg:leading-[50px] xl:text-[46px] xl:leading-[54px] min-[1440px]:text-[48px] min-[1440px]:leading-[56px] font-bold text-[#171b35]"
              >
                GST <span className="text-[#2563eb]">Billing</span> &amp;{" "}
                <span className="text-[#2563eb]">Invoicing</span>
              </h1>

              <p
                data-gsap="hero-stagger"
                className="mt-3 sm:mt-[16px] text-[14px] leading-[22px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[587px]"
              >
                Create GST and non-GST invoices, customise bill details and
                designs, automate calculations, record payments and print or
                share invoices with customers - all in one place.
              </p>

              <button
                data-gsap="hero-stagger"
                type="button"
                onClick={handleOpenSignup}
                className="mt-5 sm:mt-[32px] min-[1440px]:mt-[40px] w-full sm:w-[240px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                Sign up for free
              </button>
            </div>

            {/* Right Billing Dashboard Laptop Mockup */}
            <div
              data-gsap="float"
              className="relative w-full max-w-[500px] sm:max-w-[620px] md:max-w-none mx-auto md:ml-auto aspect-[739/492] min-[1440px]:w-[739px] min-[1440px]:h-[492px] pointer-events-none"
            >
              <img
                src="/images/solution/gst-billing-laptop-hero.webp"
                alt="MyOwnBillBook GST Billing & Sales Invoice Dashboard"
                width={1461}
                height={1013}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-contain object-center md:object-right drop-shadow-[0_24px_40px_rgba(37,99,235,0.14)]"
              />
            </div>
          </div>
        </section>

        {/* 3. POWERFUL FEATURES — EVERYTHING YOU NEED TO BILL BETTER */}
        <section className="mt-10 sm:mt-14 lg:mt-16 xl:mt-[96px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[760px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#2563eb]">
                  Powerful Features
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Everything You Need to Bill Better
              </h2>

              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                From creating invoices to tracking payments, MyOwnBillBook helps
                you manage your business effortlessly.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-7 sm:mt-10 xl:mt-[48px] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 xl:gap-[20px]"
            >
              {POWERFUL_FEATURES.map((item) => (
                <div
                  key={item.id}
                  data-gsap="stagger-item"
                  className="group bg-white border border-[#e5e7ef] rounded-[16px] px-3.5 py-5 sm:px-4 sm:py-6 flex flex-col items-center text-center hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_10px_24px_rgba(37,99,235,0.08)] transition-all duration-200"
                >
                  <PowerfulFeatureIcon icon={item.icon} />
                  <h3 className="mt-4 min-h-[42px] sm:min-h-[44px] flex items-center justify-center text-[14.5px] leading-[20px] sm:text-[15.5px] sm:leading-[22px] font-semibold text-[#171b35]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-[18px] sm:text-[13px] sm:leading-[19px] font-normal text-[#667085]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. QUICK AND EASY PROCESS — 9 FULL-WIDTH STEPS */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[112px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[780px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#2563eb]">
                  Quick And Easy Process
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Create GST or Non-GST Invoices in Seconds
              </h2>

              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Follow these simple steps to generate professional invoices
                effortlessly.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-7 sm:mt-10 xl:mt-[48px] bg-white border border-[#e5e7ef] rounded-[16px] divide-y divide-[#e5e7ef] overflow-hidden"
            >
              {[...INVOICE_TOP_STEPS, ...INVOICE_BOTTOM_STEPS].map((step) => (
                <StepCard key={step.number} step={step} />
              ))}
            </div>
          </div>
        </section>

        {/* 5. TRUSTED BY BUSINESS ACROSS INDUSTRIES */}
        <section className="mt-12 sm:mt-16 lg:mt-20 xl:mt-[112px] overflow-x-clip">
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[780px] mx-auto text-center">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#2563eb]">
                  For Every Business
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Trusted by Business Across Industries
              </h2>

              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Follow these simple steps to generate professional invoices
                effortlessly.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-7 sm:mt-10 xl:mt-[48px] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 xl:gap-[20px]"
            >
              {BUSINESS_TYPES.map((biz) => (
                <div
                  key={biz.label}
                  data-gsap="stagger-item"
                  className="group bg-white border border-[#e5e7ef] rounded-[16px] px-4 py-6 sm:py-7 flex flex-col items-center justify-center text-center hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_10px_24px_rgba(37,99,235,0.08)] transition-all duration-200"
                >
                  <div className="w-[64px] h-[64px] rounded-[8px] bg-[#2563eb]/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                    <img
                      src={`${biz.icon}?v=2`}
                      alt=""
                      aria-hidden="true"
                      width={biz.w}
                      height={biz.h}
                      className="max-w-[32px] max-h-[32px] w-auto h-auto object-contain"
                    />
                  </div>
                  <span className="mt-3.5 text-[14.5px] sm:text-[15.5px] leading-[22px] font-semibold text-[#171b35] whitespace-nowrap">
                    {biz.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. INVOICE MANAGEMENT — CENTERED + 5 FULL-WIDTH BLUE-BORDERED CARDS */}
        <section
          id="invoice-management"
          className="scroll-mt-24 mt-12 sm:mt-16 lg:mt-20 xl:mt-[112px] bg-white overflow-x-clip"
        >
          <div className={HOME_CONTAINER}>
            <div data-gsap="reveal" className="max-w-[780px] mx-auto text-center">
              <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-[24px] bg-[#0f9d8a]/10 text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
                Invoice Management
              </div>

              <h2 className="mt-3 sm:mt-5 text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Manage and Share Your{" "}
                <span className="text-[#2563eb]">Invoices</span>
              </h2>

              <p className="mt-2 sm:mt-3 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Once an invoice is created, MyOwnBillBook lets you share it with
                customers, record payments and manage saved bills without
                starting from scratch.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-7 sm:mt-10 xl:mt-[48px] space-y-4 sm:space-y-[18px]"
            >
              {[
                ...INVOICE_MANAGEMENT_TOP_CARDS,
                ...INVOICE_MANAGEMENT_FULL_CARDS,
              ].map((card) => (
                <div
                  key={card.id}
                  data-gsap="stagger-item"
                  className="rounded-[16px] border border-[#2563eb]/70 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_2px_10px_rgba(23,27,53,0.03)] hover:-translate-y-0.5 hover:border-[#2563eb] hover:shadow-[0_8px_22px_rgba(37,99,235,0.10)] transition-all duration-200"
                >
                  <h3 className="text-[16px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-semibold text-[#171b35]">
                    {card.title}
                  </h3>
                  <p className="mt-1 sm:mt-1.5 text-[14px] leading-[21px] sm:text-[16px] sm:leading-[24px] font-medium text-[#667085]">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SolutionExtraSections onOpenDownload={handleOpenSignup} />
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
