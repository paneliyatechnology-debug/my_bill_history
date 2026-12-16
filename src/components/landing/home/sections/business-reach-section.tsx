"use client";

import React from "react";
import {
  HOME_CONTAINER,
  WHY_CHOOSE_CARDS,
  BUSINESS_TYPES,
  INDIA_NODES,
} from "../data/home-content";

export interface BusinessReachSectionProps {
  onScrollToDownload: () => void;
}

const WHY_CHOOSE_MOBILE_ORDERS = [
  "order-1 lg:order-none",
  "order-2 lg:order-none",
  "order-3 lg:order-none",
  "order-5 lg:order-none",
  "order-6 lg:order-none",
  "order-4 lg:order-none",
] as const;

/** Sections 8–11: Why Choose cards, Multi-device showcase, Built for Every Business, and Across India reach. */
export function BusinessReachSection({
  onScrollToDownload,
}: BusinessReachSectionProps) {
  return (
    <>
      {/* 8. WHY CHOOSE MYOWNBILLBOOK */}
      <section id="why-choose" className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Why Choose MyOwnBillBook?
              </span>
            </div>

            <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              A <span className="text-[#4338ca]">Smart</span> Way to Manage Your{" "}
              <span className="text-[#0f9d8a]">Business</span>
            </h2>

            <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              From billing to reports, inventory to accounting - MyOwnBillBook
              brings everything together in one simple, powerful platform.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            className="mt-5 sm:mt-10 xl:mt-[64px] grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5 xl:gap-[24px]"
          >
            {WHY_CHOOSE_CARDS.map((card, idx) => (
              <div
                data-gsap="stagger-item"
                key={card.title}
                className={`relative min-h-[92px] sm:min-h-[116px] xl:min-h-[124px] rounded-[12px] sm:rounded-[16px] overflow-hidden p-3 sm:p-5 xl:p-[24px] flex flex-col justify-center bg-[#f8f9fd] hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 ${WHY_CHOOSE_MOBILE_ORDERS[idx] ?? ""}`}
              >
                <img
                  src={card.bgImage}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className={`absolute max-w-none pointer-events-none ${card.opacity} ${card.cropClass}`}
                />
                <div className="relative z-10">
                  <h3
                    className={`text-[14px] leading-[19px] sm:text-[17px] sm:leading-[24px] xl:text-[18px] xl:leading-[28px] font-semibold ${card.titleColor}`}
                  >
                    {card.title}
                  </h3>
                  <p className="mt-1 sm:mt-[6px] xl:mt-[8px] text-[11.5px] leading-[16px] sm:text-[14px] sm:leading-[20px] font-medium text-[#171b35]">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. THE REAL MULTI DEVICE EXPERIENCE */}
      <section id="multi-device" className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,600px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[16px] items-center">
            <div data-gsap="reveal" className="md:col-span-6 xl:col-span-1">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  The Real Multi Device Experience
                </span>
              </div>

              <h2 className="mt-3 sm:mt-6 xl:mt-[42px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] md:text-[26px] md:leading-[34px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                <span className="text-[#4338ca]">Access,</span>{" "}
                <span className="text-[#0f9d8a]">Manage,</span>{" "}
                <span className="text-[#f4a340]">Grow</span>
              </h2>

              <p className="mt-2 sm:mt-4 xl:mt-[26px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[21px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[659px]">
                From billing to reports, inventory to accounting - MyOwnBillBook
                brings everything together in one simple, powerful platform.
              </p>

              <div className="mt-4 sm:mt-6 xl:mt-[40px] grid grid-cols-2 gap-3 lg:gap-4 xl:gap-[24px] max-w-[600px]">
                <div className="bg-white border border-[#e5e7ef] rounded-[14px] sm:rounded-[20px] xl:rounded-[24px] min-h-[76px] sm:min-h-[86px] lg:min-h-[96px] xl:h-[116px] p-3 lg:p-4 xl:px-[24px] flex items-center gap-2.5 lg:gap-3.5 xl:gap-[16px]">
                  <div className="relative w-[38px] h-[38px] md:w-[40px] md:h-[40px] lg:w-[50px] lg:h-[50px] xl:w-[64px] xl:h-[64px] shrink-0 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                    <img
                      src="/images/home/icons/trust-people.svg"
                      alt=""
                      width={48}
                      height={48}
                      className="relative z-10 scale-[0.6] md:scale-[0.65] lg:scale-[0.8] xl:scale-100"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      data-gsap="counter"
                      data-start="90"
                      data-target="99.9"
                      data-decimals="1"
                      data-suffix="%"
                      className="text-[18px] leading-[22px] md:text-[18px] md:leading-[24px] lg:text-[24px] lg:leading-[30px] xl:text-[28px] xl:leading-[36px] font-semibold text-[#171b35]"
                    >
                      99.9%
                    </p>
                    <p className="mt-[2px] xl:mt-[4px] text-[11.5px] leading-[15px] md:text-[11.5px] md:leading-[15px] lg:text-[14px] lg:leading-[20px] xl:text-[16px] xl:leading-[24px] font-medium text-[#667085]">
                      Uptime Reliable
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-[#e5e7ef] rounded-[14px] sm:rounded-[20px] xl:rounded-[24px] min-h-[76px] sm:min-h-[86px] lg:min-h-[96px] xl:h-[116px] p-3 lg:p-4 xl:px-[24px] flex items-center gap-2.5 lg:gap-3.5 xl:gap-[16px]">
                  <div className="relative w-[38px] h-[38px] md:w-[40px] md:h-[40px] lg:w-[50px] lg:h-[50px] xl:w-[64px] xl:h-[64px] shrink-0 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-10" />
                    <img
                      src="/images/home/icons/trust-bolt.svg"
                      alt=""
                      width={48}
                      height={48}
                      className="relative z-10 scale-[0.6] md:scale-[0.65] lg:scale-[0.8] xl:scale-100"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[18px] leading-[22px] md:text-[18px] md:leading-[24px] lg:text-[24px] lg:leading-[30px] xl:text-[28px] xl:leading-[36px] font-semibold text-[#171b35]">
                      Instant
                    </p>
                    <p className="mt-[2px] xl:mt-[4px] text-[11.5px] leading-[15px] md:text-[11.5px] md:leading-[15px] lg:text-[14px] lg:leading-[20px] xl:text-[16px] xl:leading-[24px] font-medium text-[#667085]">
                      Data Sync
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onScrollToDownload}
                className="mt-4 sm:mt-6 xl:mt-[40px] w-full sm:w-[230px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
              >
                Download MyOwnBillBook
              </button>
            </div>

            <div
              data-gsap="reveal"
              className="md:col-span-6 xl:col-span-1 relative w-full aspect-[676.75/451.17] max-w-[340px] sm:max-w-[520px] md:max-w-[677px] mx-auto md:ml-auto"
            >
              <img
                src="/images/home/features/multidevice-mockup.png"
                alt="MyOwnBillBook desktop, web and mobile billing software multi-device sync"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 10. BUILT FOR EVERY BUSINESS */}
      <section className="mt-12 sm:mt-20 xl:mt-[157px]">
        <div className={HOME_CONTAINER}>
          <div className="relative bg-[#0f9d8a]/[0.15] rounded-[20px] sm:rounded-[32px] xl:rounded-[36px] md:min-h-[300px] lg:min-h-[360px] xl:min-h-[420px] pt-0 pb-5 px-4 sm:px-8 md:p-0">
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[360px_1fr] xl:grid-cols-[460px_1fr] min-[1440px]:grid-cols-[520px_1fr] items-center gap-3 md:gap-5 lg:gap-6">
              {/* Smiling professional cutout popping slightly above & left */}
              <div className="relative mx-auto md:mx-0 w-[195px] sm:w-[270px] md:w-[270px] md:h-[222px] lg:w-[380px] lg:h-[314px] xl:w-[480px] xl:h-[396px] min-[1440px]:w-[545px] min-[1440px]:h-[449px] -mt-4 md:-mt-[22px] lg:-mt-[29px] md:-ml-3 lg:-ml-4 xl:-ml-8 min-[1440px]:-ml-[49px] md:self-end shrink-0">
                <img
                  src="/images/home/sections/smiling-professional.png"
                  alt="Indian small business owner using MyOwnBillBook GST billing software"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div data-gsap="reveal" className="md:py-6 md:pr-5 lg:py-8 lg:pr-6 xl:py-[32px] xl:pr-[32px]">
                <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                  <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                    Built for Every Business
                  </span>
                </div>

                <h2 className="mt-3 md:mt-5 xl:mt-[28px] text-[21px] leading-[28px] sm:text-[28px] sm:leading-[36px] md:text-[24px] md:leading-[32px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35] max-w-[625px]">
                  Perfect for <span className="text-[#4338ca]">Retailers</span>,{" "}
                  <span className="text-[#0f9d8a]">Wholesalers</span>,{" "}
                  <span className="text-[#f4a340]">Distributors</span> and{" "}
                  <span className="text-[#4338ca]">Service Providers</span>
                </h2>

                <p className="mt-2 md:mt-3 xl:mt-[16px] text-[13.5px] leading-[20px] md:text-[14px] md:leading-[22px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[672px]">
                  From billing to reports, inventory to accounting - MyOwnBillBook
                  brings everything together in one simple, powerful platform.
                </p>

                <div
                  data-gsap="stagger-group"
                  className="mt-4 md:mt-5 xl:mt-[36px] grid grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-4 xl:gap-5"
                >
                  {BUSINESS_TYPES.map((biz) => (
                    <div
                      data-gsap="stagger-item"
                      key={biz.label}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="w-[46px] h-[46px] sm:w-[52px] sm:h-[52px] md:w-[50px] md:h-[50px] lg:w-[56px] lg:h-[56px] xl:w-[64px] xl:h-[64px] rounded-[8px] bg-white flex items-center justify-center shadow-2xs">
                        <img
                          src={biz.icon}
                          alt=""
                          width={biz.w}
                          height={biz.h}
                          className="scale-[0.68] sm:scale-[0.76] lg:scale-[0.86] xl:scale-100"
                        />
                      </div>
                      <span className="mt-[4px] xl:mt-[8px] text-[11.5px] sm:text-[13px] md:text-[12.5px] lg:text-[14px] xl:text-[16px] font-medium leading-[16px] lg:leading-[22px] xl:leading-[24px] text-[#171b35] whitespace-nowrap">
                        {biz.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. ACROSS EVERY CORNER OF INDIA */}
      <section
        id="across-india"
        className="relative bg-[#f8f9fd] mt-10 sm:mt-16 xl:mt-[128px] overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto relative xl:h-[824px]">
          {/* Background Skyline + India Map (1280px+ full stage) */}
          <img
            src="/images/home/india/india-skyline-bg.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="hidden xl:block absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* Floating India Map Nodes & Center Brand Mark (1280px+) */}
          <div className="hidden xl:block absolute inset-0 pointer-events-none">
            <div className="absolute left-[67.71%] right-[20.26%] top-[38.73%] aspect-[1573/372] overflow-hidden">
              <img
                src="/images/home/brand/logo-growth.png"
                alt="MyOwnBillBook"
                className="absolute h-[197.04%] left-[-34.33%] max-w-none top-[-49.46%] w-[136.43%]"
              />
            </div>
            <div className="absolute left-[71.64%] right-[24.2%] top-[33.01%] aspect-[544/500] overflow-hidden">
              <img
                src="/images/home/brand/logo-growth.png"
                alt=""
                className="absolute h-[146.6%] left-[-5.15%] max-w-none top-[-20%] w-[394.49%]"
              />
            </div>

            {INDIA_NODES.map((node) => (
              <div
                key={node.label}
                className={`absolute ${node.posClass} ${node.widthClass} flex flex-col items-center xl:scale-90 min-[1440px]:scale-100 origin-top-left`}
              >
                <div className="w-[64px] h-[64px] rounded-full overflow-hidden relative z-10 -mb-[5px]">
                  <img
                    src={node.avatar}
                    alt={node.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="bg-white rounded-[12px] px-[12px] py-[8px] shadow-xs w-full flex items-center justify-center">
                  <p className="text-[15px] min-[1440px]:text-[16px] font-semibold leading-[22px] min-[1440px]:leading-[24px] text-[#171b35] text-center">
                    {node.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Left Content + Proportional India Map Stage for Mobile & Tablet (< 1280px) */}
          <div className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-8 xl:pl-[72px] min-[1440px]:pl-[108px] py-7 sm:py-12 xl:pt-[80px] xl:pb-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 xl:block gap-6 lg:gap-5 items-center">
              <div className="lg:col-span-5 xl:max-w-[560px] min-[1440px]:max-w-[659px]">
                <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                  <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                    Product Overview
                  </span>
                </div>

                <h2 className="mt-3 md:mt-5 xl:mt-[46px] text-[22px] leading-[30px] sm:text-[30px] sm:leading-[38px] lg:text-[30px] lg:leading-[38px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                  Supporting Local Small &amp; Medium Businesses Across{" "}
                  <span className="text-[#4338ca]">Every Corner of</span>{" "}
                  <span className="text-[#0f9d8a]">India</span>
                </h2>

                <p className="mt-2 xl:mt-[16px] text-[13.5px] leading-[20px] sm:text-[15px] sm:leading-[23px] lg:text-[15px] lg:leading-[23px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                  From billing to reports, inventory to accounting - MyOwnBillBook
                  brings everything together in one simple, powerful platform.
                </p>

                {/* 3 Amber Metrics */}
                <div className="mt-4 sm:mt-6 xl:mt-[40px] grid grid-cols-3 gap-2.5 sm:gap-6 lg:gap-4 xl:flex xl:items-start xl:gap-[48px]">
                  <div>
                    <p
                      data-gsap="counter"
                      data-start="0"
                      data-target="5"
                      data-suffix="L+"
                      className="text-[26px] leading-[32px] sm:text-[40px] sm:leading-[48px] lg:text-[38px] lg:leading-[46px] xl:text-[56px] xl:leading-[64px] font-bold text-[#f4a340]"
                    >
                      5L+
                    </p>
                    <p className="mt-[2px] xl:mt-[8px] text-[11.5px] leading-[15px] sm:text-[15px] sm:leading-[22px] lg:text-[14px] lg:leading-[20px] xl:text-[18px] xl:leading-[28px] font-semibold text-[#171b35]">
                      Happy Businesses
                    </p>
                  </div>
                  <div>
                    <p
                      data-gsap="counter"
                      data-start="0"
                      data-target="1"
                      data-suffix="Cr+"
                      className="text-[26px] leading-[32px] sm:text-[40px] sm:leading-[48px] lg:text-[38px] lg:leading-[46px] xl:text-[56px] xl:leading-[64px] font-bold text-[#f4a340]"
                    >
                      1Cr+
                    </p>
                    <p className="mt-[2px] xl:mt-[8px] text-[11.5px] leading-[15px] sm:text-[15px] sm:leading-[22px] lg:text-[14px] lg:leading-[20px] xl:text-[18px] xl:leading-[28px] font-semibold text-[#171b35]">
                      App Downloads
                    </p>
                  </div>
                  <div>
                    <p
                      data-gsap="counter"
                      data-start="1"
                      data-target="7"
                      data-suffix="-Day"
                      className="text-[26px] leading-[32px] sm:text-[40px] sm:leading-[48px] lg:text-[38px] lg:leading-[46px] xl:text-[56px] xl:leading-[64px] font-bold text-[#f4a340]"
                    >
                      7-Day
                    </p>
                    <p className="mt-[2px] xl:mt-[8px] text-[11.5px] leading-[15px] sm:text-[15px] sm:leading-[22px] lg:text-[14px] lg:leading-[20px] xl:text-[18px] xl:leading-[28px] font-semibold text-[#171b35]">
                      Customer Support
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onScrollToDownload}
                  className="mt-4 sm:mt-6 xl:mt-[40px] w-full sm:w-[240px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Download MyOwnBillBook
                </button>
              </div>

              {/* Mobile & Tablet Proportional India Map Stage with Center Logo + 5 Floating Pins */}
              <div className="lg:col-span-7 xl:hidden relative w-full max-w-[680px] mx-auto h-[300px] sm:h-[380px] md:h-[440px] lg:h-[460px] rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#f8f9fd]">
                <img
                  src="/images/home/india/india-skyline-bg.png"
                  alt="Across Every Corner of India"
                  className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none"
                />

                {/* Center MyOwnBillBook Logo inside India Map */}
                <div className="absolute left-[34%] top-[41%] w-[24%] aspect-[1573/372] overflow-hidden pointer-events-none">
                  <img
                    src="/images/home/brand/logo-growth.png"
                    alt="MyOwnBillBook"
                    className="absolute h-[197.04%] left-[-34.33%] max-w-none top-[-49.46%] w-[136.43%]"
                  />
                </div>
                <div className="absolute left-[42%] top-[34%] w-[8.5%] aspect-[544/500] overflow-hidden pointer-events-none">
                  <img
                    src="/images/home/brand/logo-growth.png"
                    alt=""
                    className="absolute h-[146.6%] left-[-5.15%] max-w-none top-[-20%] w-[394.49%]"
                  />
                </div>

                {/* 5 Floating Pin Cards around India Map */}
                {INDIA_NODES.map((node) => (
                  <div
                    key={node.label}
                    className={`absolute ${node.stagePosClass} w-[88px] sm:w-[116px] md:w-[126px] lg:w-[116px] flex flex-col items-center`}
                  >
                    <div className="w-[30px] h-[30px] sm:w-[44px] sm:h-[44px] md:w-[50px] md:h-[50px] rounded-full overflow-hidden relative z-10 -mb-[4px] border border-white shadow-xs">
                      <img
                        src={node.avatar}
                        alt={node.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="bg-white rounded-[8px] sm:rounded-[10px] px-1.5 sm:px-2 py-1 sm:py-1.5 shadow-sm w-full flex items-center justify-center">
                      <p className="text-[9px] sm:text-[11px] md:text-[12px] lg:text-[11.5px] font-semibold leading-[11px] sm:leading-[14px] md:leading-[15px] text-[#171b35] text-center">
                        {node.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
