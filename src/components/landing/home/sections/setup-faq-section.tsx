"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { HOME_CONTAINER, SETUP_FEATURES, FAQ_ITEMS } from "../data/home-content";

export interface SetupFaqSectionProps {
  onScrollToDownload: () => void;
}

/** Sections 14–15: 100% Free Account Setup banner and FAQ accordion. */
export function SetupFaqSection({ onScrollToDownload }: SetupFaqSectionProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <>
      {/* 14. 100% FREE COMPLETE ACCOUNT SETUP BANNER */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px] relative overflow-hidden bg-gradient-to-r from-[#2B43F3] via-[#4E4DF6] to-[#595BF8]">
        <div className="max-w-[1440px] mx-auto relative min-h-[280px] md:min-h-[340px] xl:min-h-[400px] flex flex-col md:flex-row md:items-center">
          {/* Desktop & Tablet Background Specialist Image */}
          <div className="hidden md:block absolute inset-0 overflow-hidden">
            <img
              src="/images/home/sections/setup-specialist-bg.png"
              alt="MyOwnBillBook onboarding and support specialist"
              loading="lazy"
              decoding="async"
              className="absolute h-[226.75%] md:left-[6%] lg:left-[2%] xl:left-[-0.85%] max-w-none top-[-126.75%] w-[101.58%] pointer-events-none"
            />
            <div
              className="xl:hidden absolute inset-0 bg-gradient-to-r from-[#2537F1] via-[#4B40F4]/95 via-50% to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Left Overlay Content */}
          <div
            data-gsap="reveal"
            className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] min-[1440px]:pl-[108px] pt-6 pb-4 md:py-8 xl:py-[40px] w-full md:max-w-[400px] lg:max-w-[540px] xl:max-w-[740px]"
          >
            <h2 className="text-[24px] leading-[32px] sm:text-[36px] sm:leading-[44px] md:text-[26px] md:leading-[34px] lg:text-[36px] lg:leading-[44px] xl:text-[48px] xl:leading-[56px] font-bold text-white max-w-[600px]">
              100% Free Complete{" "}
              <span className="text-[#f4a340]">Account Setup</span>
            </h2>

            <div
              data-gsap="stagger-group"
              className="mt-4 sm:mt-6 xl:mt-[24px] grid grid-cols-4 gap-2 md:gap-2.5 lg:gap-5 xl:gap-[28px] max-w-[600px]"
            >
              {SETUP_FEATURES.map((item) => (
                <div
                  data-gsap="stagger-item"
                  key={item.label}
                  className="flex flex-col items-center text-center"
                >
                  <div className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] md:w-[46px] md:h-[46px] lg:w-[56px] lg:h-[56px] rounded-[8px] bg-white flex items-center justify-center shadow-xs">
                    <img
                      src={item.icon}
                      alt=""
                      width={item.w}
                      height={item.h}
                      className="scale-[0.7] md:scale-[0.74] lg:scale-100"
                    />
                  </div>
                  <span className="mt-[6px] sm:mt-[8px] text-[10.5px] leading-[14px] md:text-[11px] md:leading-[15px] lg:text-[14px] lg:leading-[20px] xl:text-[15px] xl:leading-[22px] font-medium text-white">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onScrollToDownload}
              className="mt-4 sm:mt-6 xl:mt-[24px] w-full sm:w-[220px] lg:w-[240px] xl:w-[260px] h-[42px] sm:h-[44px] xl:h-[48px] rounded-[8px] bg-white text-[14px] sm:text-[16px] font-semibold leading-[24px] text-[#4338ca] flex items-center justify-center shadow-xs hover:bg-white/95 transition-colors cursor-pointer"
            >
              Download MyOwnBillBook
            </button>
          </div>

          {/* Mobile Specialist Preview Card */}
          <div className="md:hidden relative z-10 px-4 sm:px-6 pb-5">
            <div className="relative w-full h-[170px] sm:h-[200px] rounded-[14px] overflow-hidden border-2 border-white/80 shadow-md">
              <img
                src="/images/home/sections/setup-specialist-bg.png"
                alt="MyOwnBillBook onboarding and support specialist"
                loading="lazy"
                decoding="async"
                className="absolute h-[226.75%] left-[-106%] max-w-none top-[-126.75%] w-[212%] pointer-events-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 15. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Have Question?
              </span>
            </div>

            <h2 className="mt-3 sm:mt-5 xl:mt-[28px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              Frequently <span className="text-[#4338ca]">Asked</span>{" "}
              <span className="text-[#0f9d8a]">Questions</span>
            </h2>

            <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              Quick Answers to common questions about MyOwnBillBook,
              <br className="hidden sm:inline" /> So you can get started with
              confidence.
            </p>
          </div>

          <div className="mt-5 sm:mt-10 xl:mt-[64px] grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 md:gap-6 xl:gap-[48px] items-center">
            {/* Left 3D Illustration */}
            <div
              data-gsap="float-slow"
              className="md:col-span-5 flex items-center justify-center"
            >
              <div className="relative w-full max-w-[200px] sm:max-w-[280px] md:max-w-[300px] lg:max-w-[360px] xl:max-w-[400px]">
                <img
                  src="/images/home/sections/faq-3d-illustration.png"
                  alt="Frequently Asked Questions about MyOwnBillBook GST billing software"
                  width={421}
                  height={427}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* Right Accordion List */}
            <div data-gsap="stagger-group" className="md:col-span-7 space-y-2.5 sm:space-y-[12px]">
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
                      className="w-full px-3.5 sm:px-[18px] py-2.5 sm:py-[13px] flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#f8f9fd]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-[14px] min-w-0">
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
                        <span className="text-[14px] leading-[20px] sm:text-[16px] sm:leading-[24px] font-semibold text-[#171b35]">
                          {item.question}
                        </span>
                      </div>

                      <span className="text-[#4338ca] shrink-0">
                        {isOpen ? (
                          <ChevronUp
                            className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
                            strokeWidth={2}
                          />
                        ) : (
                          <ChevronDown
                            className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]"
                            strokeWidth={2}
                          />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-3.5 sm:px-[18px] pb-3 sm:pb-[16px]">
                        <p className="text-[13px] leading-[19px] sm:text-[14px] sm:leading-[20px] font-normal text-[#667085]">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
