"use client";

import React from "react";
import { HOME_CONTAINER, TRUST_ITEMS, FEATURE_CARDS } from "../data/home-content";

export interface HeroTrustSectionProps {
  onScrollToDownload: () => void;
}

/** Sections 1–3: Hero showcase, trust badge strip, and 5 core platform highlight cards. */
export function HeroTrustSection({ onScrollToDownload }: HeroTrustSectionProps) {
  return (
    <>
      {/* 1. HERO SECTION */}
      <section id="top" className="relative bg-[#eff2fd] overflow-hidden">
        <div className="max-w-[1440px] mx-auto relative xl:h-[520px] min-[1440px]:h-[599px] grid grid-cols-1 md:grid-cols-12 xl:block items-center">
          {/* Left Content */}
          <div className="md:col-span-6 relative z-10 px-4 sm:px-6 md:pl-10 md:pr-4 lg:pl-8 lg:pr-6 xl:pl-[72px] min-[1440px]:pl-[108px] xl:pr-0 pt-5 pb-3 sm:pt-8 md:py-10 xl:pt-[96px] min-[1440px]:pt-[128px] xl:pb-0 xl:max-w-[630px] min-[1440px]:max-w-[695px]">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Product Overview
              </span>
            </div>

            <h1 className="mt-3 sm:mt-[24px] text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] md:text-[30px] md:leading-[38px] lg:text-[40px] lg:leading-[50px] xl:text-[46px] xl:leading-[58px] min-[1440px]:text-[48px] min-[1440px]:leading-[64px] font-bold text-[#171b35] max-w-[587px]">
              One Powerful Platform for Your{" "}
              <span className="text-[#4338ca]">Entire</span>{" "}
              <span className="text-[#0f9d8a]">Business</span>
            </h1>

            <p className="mt-2.5 sm:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14.5px] md:leading-[22px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[587px]">
              From billing to reports, inventory to accounting - MyOwnBillBook
              brings everything together in one simple, powerful platform.
            </p>

            <button
              type="button"
              onClick={onScrollToDownload}
              className="mt-4 sm:mt-[28px] xl:mt-[36px] min-[1440px]:mt-[40px] w-full sm:w-[240px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
            >
              Download MyOwnBillBook
            </button>
          </div>

          {/* Right Dashboard Visual */}
          <div className="md:col-span-6 relative w-full max-w-[400px] sm:max-w-[520px] md:max-w-none mx-auto aspect-[732/599] px-2 pb-4 md:p-0 xl:absolute xl:right-0 xl:top-0 xl:w-[635px] xl:h-[520px] min-[1440px]:w-[732px] min-[1440px]:h-[599px] pointer-events-none">
            <img
              src="/images/home/hero/hero-dashboard.png"
              alt="MyOwnBillBook Business Overview Dashboard"
              className="w-full h-full object-contain object-center md:object-right"
            />
          </div>
        </div>
      </section>

      {/* 2. TRUST PILL STRIP */}
      <section className="mt-6 sm:mt-10 xl:mt-[80px]">
        <div className={HOME_CONTAINER}>
          <div className="bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[28px] xl:rounded-[200px] xl:h-[128px] p-3.5 sm:p-6 lg:p-5 xl:px-[32px] xl:py-0 grid grid-cols-2 lg:grid-cols-4 xl:flex xl:items-center xl:justify-between gap-3 sm:gap-5 lg:gap-3 xl:gap-0">
            {TRUST_ITEMS.map((item, idx) => (
              <React.Fragment key={item.title}>
                <div className="flex items-center gap-2.5 sm:gap-3.5 lg:gap-2.5 xl:gap-[16px] xl:w-[242px] min-w-0">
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
          <div className="max-w-[808px] mx-auto text-center">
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

          <div className="mt-5 sm:mt-10 xl:mt-[64px] grid grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-3 sm:gap-4 xl:gap-[23px]">
            {FEATURE_CARDS.map((card, idx) => (
              <div
                key={card.title}
                className={`bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] p-3.5 sm:p-5 lg:p-4 xl:p-[24px] min-h-[142px] sm:min-h-[190px] lg:min-h-[205px] xl:min-h-[232px] flex ${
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
