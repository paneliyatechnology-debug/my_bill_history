"use client";

import React from "react";
import dynamic from "next/dynamic";
import { HOME_CONTAINER, TRUST_ITEMS, FEATURE_CARDS } from "../data/home-content";

const FEATURE_CARD_HOVER: Record<string, string> = {
  "text-[#4338ca]":
    "hover:border-[#4338ca]/35 hover:shadow-[0_10px_24px_rgba(67,56,202,0.07)]",
  "text-[#0f9d8a]":
    "hover:border-[#0f9d8a]/35 hover:shadow-[0_10px_24px_rgba(15,157,138,0.07)]",
  "text-[#f4a340]":
    "hover:border-[#f4a340]/40 hover:shadow-[0_10px_24px_rgba(244,163,64,0.09)]",
};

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
        aria-labelledby="home-hero-heading"
        className="relative overflow-hidden bg-[#f8faff]"
      >
        {/* Figma Growth Wave Backdrop (#13:179) */}
        <img
          src="/images/home/hero/hero-wave-bg-18ad03.png"
          alt=""
          aria-hidden="true"
          width={1335}
          height={556}
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        {/* Lightweight Three.js ambient particle & wireframe depth */}
        <HeroAmbientCanvas />

        <div className="max-w-[1440px] mx-auto relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] xl:pr-0 min-[1440px]:pl-[108px] min-[1440px]:pr-0 py-6 sm:py-9 md:py-10 xl:py-[60px] min-[1440px]:h-[600px] grid grid-cols-1 md:grid-cols-[minmax(0,360px)_1fr] lg:grid-cols-[minmax(0,450px)_1fr] xl:grid-cols-[minmax(0,550px)_1fr] min-[1440px]:grid-cols-[587px_720px] min-[1440px]:justify-between items-center gap-5 sm:gap-7 md:gap-5 lg:gap-7 xl:gap-0">
          {/* Left Content */}
          <div className="relative z-10 max-w-[587px]">
            <div
              data-gsap="hero-stagger"
              className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]"
            >
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Product Overview
              </span>
            </div>

            <h1
              id="home-hero-heading"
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
            className="relative w-full max-w-[420px] sm:max-w-[520px] md:max-w-none mx-auto aspect-[720/480] min-[1440px]:w-[720px] min-[1440px]:h-[480px] md:ml-auto pointer-events-none"
          >
            <img
              src="/images/home/hero/hero-dashboard-3d.png"
              alt="MyOwnBillBook GST billing, sales, purchases and inventory overview dashboard"
              width={1536}
              height={1024}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-contain object-center md:object-right drop-shadow-[0_20px_40px_rgba(37,55,241,0.12)]"
            />
          </div>
        </div>
      </section>

      {/* 2. TRUST PILL STRIP */}
      <section aria-label="Platform Trust & Security" className="mt-5 sm:mt-8 xl:mt-[80px]">
        <div className={HOME_CONTAINER}>
          {/* Mobile & Portrait Tablet (< 1024px): Single-line continuous pill bar */}
          <div
            data-gsap="reveal"
            className="lg:hidden bg-white border border-[#e5e7ef] rounded-[999px] py-2.5 sm:py-3.5 px-2 overflow-hidden"
          >
            <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
              <div className="animate-marquee-infinite items-center">
                {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
                  <div
                    key={`${item.title}-${idx}`}
                    aria-hidden={idx >= TRUST_ITEMS.length}
                    className="flex items-center shrink-0 pr-5 sm:pr-7"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                      <div className="relative w-[36px] h-[36px] sm:w-[44px] sm:h-[44px] shrink-0 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                        <img
                          src={item.icon}
                          alt=""
                          width={item.iconW}
                          height={item.iconH}
                          className="relative z-10 scale-[0.56] sm:scale-[0.7]"
                        />
                      </div>
                      <div className="whitespace-nowrap">
                        <p className="font-semibold text-[12.5px] sm:text-[14px] leading-[17px] sm:leading-[20px] text-[#171b35]">
                          {item.title}
                        </p>
                        <p className="mt-[1px] font-medium text-[10.5px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#667085]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <div
                      className="w-[1px] h-[30px] sm:h-[36px] bg-[#e5e7ef] ml-5 sm:ml-7 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Landscape Tablet & Desktop (>= 1024px): Static 4-column Figma pill strip */}
          <div
            data-gsap="stagger-group"
            className="hidden lg:grid lg:grid-cols-4 xl:flex xl:items-center xl:justify-between bg-white border border-[#e5e7ef] rounded-[200px] xl:h-[128px] lg:p-5 xl:px-[32px] xl:py-0 gap-3 xl:gap-0"
          >
            {TRUST_ITEMS.map((item, idx) => (
              <React.Fragment key={item.title}>
                <div
                  data-gsap="stagger-item"
                  className="flex items-center gap-2.5 xl:gap-[16px] xl:w-[242px] min-w-0"
                >
                  <div className="relative w-[46px] h-[46px] xl:w-[64px] xl:h-[64px] shrink-0 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                    <img
                      src={item.icon}
                      alt=""
                      width={item.iconW}
                      height={item.iconH}
                      className="relative z-10 scale-[0.72] xl:scale-100"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`font-semibold text-[13.5px] leading-[18px] xl:text-[16px] text-[#171b35] ${
                        item.twoLineTitle
                          ? "xl:leading-[22px]"
                          : "xl:leading-[24px]"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-[2px] xl:mt-[4px] font-medium text-[12px] leading-[16px] xl:text-[14px] xl:leading-[20px] text-[#667085]">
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
      <section
        aria-labelledby="home-features-heading"
        className="mt-9 sm:mt-14 xl:mt-[80px]"
      >
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Your Business Journey Simpler &amp; Safer
              </span>
            </div>

            <h2
              id="home-features-heading"
              className="mt-3 sm:mt-6 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]"
            >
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
            data-gsap="feature-grid"
            className="mt-5 sm:mt-10 xl:mt-[64px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-2.5 sm:gap-4 xl:gap-[23px]"
          >
            {FEATURE_CARDS.map((card, idx) => {
              const hoverStyle =
                FEATURE_CARD_HOVER[card.titleColor] ??
                "hover:border-[#4338ca]/30 hover:shadow-xs";
              const mobileGridSpan =
                idx === 4
                  ? "sm:col-span-2 md:col-span-3 lg:col-span-1 sm:flex-row md:flex-col sm:items-center md:items-start"
                  : idx === 3
                    ? "md:col-span-3 lg:col-span-1"
                    : "md:col-span-2 lg:col-span-1";

              return (
                <div
                  data-gsap="feature-card"
                  key={card.title}
                  className={`group bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] p-3.5 sm:p-5 lg:p-4 xl:p-[24px] min-h-0 sm:min-h-[176px] lg:min-h-[205px] xl:min-h-[232px] flex flex-row sm:flex-col items-center sm:items-start gap-3.5 sm:gap-0 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 ${hoverStyle} ${mobileGridSpan}`}
                >
                  <div className="relative w-[46px] h-[46px] sm:w-[56px] sm:h-[56px] xl:w-[64px] xl:h-[64px] flex items-center justify-center shrink-0">
                    <div
                      className={`absolute inset-0 rounded-[10px] sm:rounded-[8px] ${card.boxBg}`}
                    />
                    <img
                      src={card.icon}
                      alt=""
                      width={48}
                      height={48}
                      className="relative z-10 scale-[0.72] sm:scale-[0.84] xl:scale-100"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`${
                        idx === 4
                          ? "sm:mt-0 md:mt-4 xl:mt-[16px]"
                          : "sm:mt-4 xl:mt-[16px]"
                      } text-[14.5px] leading-[20px] sm:text-[17px] sm:leading-[24px] lg:text-[15.5px] lg:leading-[22px] xl:text-[18px] xl:leading-[28px] font-semibold ${card.titleColor}`}
                    >
                      {card.title}
                    </h3>
                    <p className="mt-0.5 sm:mt-[8px] text-[12.5px] leading-[17px] sm:text-[14px] sm:leading-[20px] lg:text-[13px] lg:leading-[18px] xl:text-[14px] xl:leading-[20px] font-normal text-[#667085]">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
