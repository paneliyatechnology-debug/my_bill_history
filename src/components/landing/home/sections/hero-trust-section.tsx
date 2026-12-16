"use client";

import React from "react";
import dynamic from "next/dynamic";
import { HOME_CONTAINER, TRUST_ITEMS, FEATURE_CARDS } from "../data/home-content";

const HeroAmbientCanvas = dynamic(
  () =>
    import("../motion/hero-ambient-canvas").then((m) => m.HeroAmbientCanvas),
  { ssr: false }
);

export interface HeroTrustSectionProps {
  onScrollToDownload: () => void;
}

/** Sections 1–3: Hero showcase, trust badge strip, and 5 core platform highlight cards. */
export function HeroTrustSection({ onScrollToDownload }: HeroTrustSectionProps) {
  return (
    <>
      {/* 1. HERO SECTION */}
      <section
        id="top"
        className="relative overflow-hidden bg-[linear-gradient(125deg,#e8efff_0%,#f7f9ff_38%,#f8faff_64%,#dfe8ff_100%)]"
      >
        {/* Decorative Flowing Wave Backdrop matching Figma Hero */}
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 599"
            fill="none"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <defs>
              <linearGradient id="heroWaveTopLeft" x1="0%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#c9dcff" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#eef4ff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="heroWaveTopRight" x1="20%" y1="0%" x2="100%" y2="85%">
                <stop offset="0%" stopColor="#dde8ff" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#9ec2ff" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="heroWaveBottomRight" x1="15%" y1="100%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#818cf8" stopOpacity="0.2" />
                <stop offset="55%" stopColor="#6366f1" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.78" />
              </linearGradient>
              <radialGradient id="heroDashboardGlow" cx="76%" cy="52%" r="36%">
                <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.35" />
                <stop offset="65%" stopColor="#bfdbfe" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
            </defs>

            <path
              d="M0 0H540C380 85 215 140 0 215V0Z"
              fill="url(#heroWaveTopLeft)"
            />
            <path
              d="M780 0H1440V270C1285 205 1030 130 780 0Z"
              fill="url(#heroWaveTopRight)"
            />
            <ellipse
              cx="1095"
              cy="310"
              rx="420"
              ry="260"
              fill="url(#heroDashboardGlow)"
            />
            <path
              d="M520 599C795 570 1125 505 1440 375V599H520Z"
              fill="url(#heroWaveBottomRight)"
            />
            <path
              d="M760 599C995 585 1235 535 1440 445V599H760Z"
              fill="#6366f1"
              fillOpacity="0.32"
            />
          </svg>
        </div>

        {/* Lightweight Three.js ambient particle & wireframe depth */}
        <HeroAmbientCanvas />

        <div className="max-w-[1440px] mx-auto relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-8 min-[1440px]:pl-[108px] min-[1440px]:pr-10 py-6 sm:py-9 md:py-10 xl:py-8 min-[1440px]:min-h-[599px] grid grid-cols-1 md:grid-cols-[minmax(0,340px)_1fr] lg:grid-cols-[minmax(0,450px)_1fr] xl:grid-cols-[minmax(0,540px)_1fr] min-[1440px]:grid-cols-[minmax(0,587px)_1fr] items-center gap-5 sm:gap-7 md:gap-5 lg:gap-7 xl:gap-6">
          {/* Left Content */}
          <div className="relative z-10">
            <div
              data-gsap="hero-stagger"
              className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]"
            >
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Product Overview
              </span>
            </div>

            <h1
              data-gsap="hero-stagger"
              className="mt-3 sm:mt-[24px] text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] md:text-[30px] md:leading-[38px] lg:text-[40px] lg:leading-[50px] xl:text-[46px] xl:leading-[58px] min-[1440px]:text-[48px] min-[1440px]:leading-[64px] font-bold text-[#171b35] max-w-[587px]"
            >
              One Powerful Platform for Your{" "}
              <span className="text-[#4338ca]">Entire</span>{" "}
              <span className="text-[#0f9d8a]">Business</span>
            </h1>

            <p
              data-gsap="hero-stagger"
              className="mt-2.5 sm:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14.5px] md:leading-[22px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[587px]"
            >
              From billing to reports, inventory to accounting - MyOwnBillBook
              brings everything together in one simple, powerful platform.
            </p>

            <button
              data-gsap="hero-stagger"
              type="button"
              onClick={onScrollToDownload}
              className="mt-4 sm:mt-[28px] xl:mt-[36px] min-[1440px]:mt-[40px] w-full sm:w-[240px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
            >
              Download MyOwnBillBook
            </button>
          </div>

          {/* Right Dashboard Visual */}
          <div
            data-gsap="float"
            className="relative w-full max-w-[400px] sm:max-w-[500px] md:max-w-none mx-auto aspect-[924/682] min-[1440px]:max-w-[705px] min-[1440px]:ml-auto pointer-events-none"
          >
            <img
              src="/images/home/hero/hero-dashboard-3d.png"
              alt="MyOwnBillBook Business Overview Dashboard"
              className="w-full h-full object-contain object-center md:object-right drop-shadow-[0_20px_40px_rgba(37,55,241,0.12)]"
            />
          </div>
        </div>
      </section>

      {/* 2. TRUST PILL STRIP */}
      <section className="mt-6 sm:mt-10 xl:mt-[80px]">
        <div className={HOME_CONTAINER}>
          <div
            data-gsap="stagger-group"
            className="bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[28px] xl:rounded-[200px] xl:h-[128px] p-3.5 sm:p-6 lg:p-5 xl:px-[32px] xl:py-0 grid grid-cols-2 lg:grid-cols-4 xl:flex xl:items-center xl:justify-between gap-3 sm:gap-5 lg:gap-3 xl:gap-0"
          >
            {TRUST_ITEMS.map((item, idx) => (
              <React.Fragment key={item.title}>
                <div
                  data-gsap="stagger-item"
                  className="flex items-center gap-2.5 sm:gap-3.5 lg:gap-2.5 xl:gap-[16px] xl:w-[242px] min-w-0"
                >
                  <div className="relative w-[40px] h-[40px] sm:w-[52px] sm:h-[52px] lg:w-[46px] lg:h-[46px] xl:w-[64px] xl:h-[64px] shrink-0 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                    <img
                      src={item.icon}
                      alt=""
                      width={item.iconW}
                      height={item.iconH}
                      className="relative z-10 scale-[0.62] sm:scale-[0.8] lg:scale-[0.72] xl:scale-100"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`font-semibold text-[12px] leading-[16px] sm:text-[15px] lg:text-[13.5px] lg:leading-[18px] xl:text-[16px] text-[#171b35] ${
                        item.twoLineTitle
                          ? "sm:leading-[20px]"
                          : "sm:leading-[22px] xl:leading-[24px]"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-[2px] xl:mt-[4px] font-medium text-[10.5px] leading-[14px] sm:text-[14px] sm:leading-[20px] lg:text-[12px] lg:leading-[16px] xl:text-[14px] xl:leading-[20px] text-[#667085]">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                {idx < TRUST_ITEMS.length - 1 && (
                  <div
                    className="hidden xl:block w-[1px] h-[64px] bg-[#e5e7ef] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* 3. MANAGE YOUR BUSINESS SMARTER, GROW BIGGER */}
      <section className="mt-9 sm:mt-14 xl:mt-[80px]">
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Your Business Journey Simpler &amp; Safer
              </span>
            </div>

            <h2 className="mt-3 sm:mt-6 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              Manage Your Business{" "}
              <span className="text-[#4338ca]">Smarter</span>,{" "}
              <span className="text-[#0f9d8a]">Grow</span>{" "}
              <span className="text-[#f4a340]">Bigger</span>
            </h2>

            <p className="mt-2 sm:mt-[16px] text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              From billing to reports, inventory to accounting - MyOwnBillBook
              brings everything together in one simple, powerful platform.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            className="mt-5 sm:mt-10 xl:mt-[64px] grid grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-3 sm:gap-4 xl:gap-[23px]"
          >
            {FEATURE_CARDS.map((card, idx) => (
              <div
                data-gsap="stagger-item"
                key={card.title}
                className={`bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] p-3.5 sm:p-5 lg:p-4 xl:p-[24px] min-h-[142px] sm:min-h-[190px] lg:min-h-[205px] xl:min-h-[232px] flex hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 ${
                  idx === 4
                    ? "col-span-2 md:col-span-3 lg:col-span-1 flex-row lg:flex-col items-center lg:items-start gap-3.5 lg:gap-0"
                    : idx === 3
                      ? "md:col-span-3 lg:col-span-1 flex-col"
                      : "md:col-span-2 lg:col-span-1 flex-col"
                }`}
              >
                <div className="relative w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] xl:w-[64px] xl:h-[64px] flex items-center justify-center shrink-0">
                  <div className={`absolute inset-0 rounded-[8px] ${card.boxBg}`} />
                  <img
                    src={card.icon}
                    alt=""
                    width={48}
                    height={48}
                    className="relative z-10 scale-[0.7] sm:scale-[0.84] xl:scale-100"
                  />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`${
                      idx === 4
                        ? "mt-0 lg:mt-4 xl:mt-[16px]"
                        : "mt-2.5 sm:mt-4 xl:mt-[16px]"
                    } text-[14px] leading-[19px] sm:text-[17px] sm:leading-[24px] lg:text-[15.5px] lg:leading-[22px] xl:text-[18px] xl:leading-[28px] font-semibold ${card.titleColor}`}
                  >
                    {card.title}
                  </h3>
                  <p className="mt-1 sm:mt-[8px] text-[12px] leading-[17px] sm:text-[14px] sm:leading-[20px] lg:text-[13px] lg:leading-[18px] xl:text-[14px] xl:leading-[20px] font-normal text-[#667085]">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
