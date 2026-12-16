"use client";

import React from "react";
import Link from "next/link";
import {
  HOME_CONTAINER,
  PURCHASE_BULLETS,
  POS_BULLETS,
  COLLECTION_CARDS,
} from "../data/home-content";

export interface CoreFeaturesSectionProps {
  onOpenSignup: () => void;
}

/** Sections 4–7: Invoice Templates, AI Purchase Scan, POS Billing, and Smart Collection. */
export function CoreFeaturesSection({ onOpenSignup }: CoreFeaturesSectionProps) {
  return (
    <>
      {/* 4. BEAUTIFUL TEMPLATES */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,704px)_1fr] gap-5 sm:gap-8 xl:gap-[24px] items-center">
            <div
              data-gsap="reveal"
              className="md:col-span-7 xl:col-span-1 relative w-full aspect-[704/320] rounded-[16px] sm:rounded-[28px] xl:rounded-[40px] border border-[#e5e7ef] overflow-hidden bg-white"
            >
              <img
                src="/images/home/features/invoice-templates-dashboard.png"
                alt="MyOwnBillBook custom GST invoice templates gallery preview"
                loading="lazy"
                decoding="async"
                className="absolute h-[134.43%] left-[-4.43%] max-w-none top-[-16.14%] w-[108.85%]"
              />
            </div>

            <div data-gsap="reveal" className="md:col-span-5 xl:col-span-1">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  Beautiful Templates
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[30px] sm:leading-[38px] md:text-[24px] md:leading-[32px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Design Invoices
                <br />
                That Reflect <span className="text-[#4338ca]">Your</span>{" "}
                <span className="text-[#0f9d8a]">Brand</span>
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[21px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Choose from stunning templates or create your own. Make every
                invoice look professional.
              </p>

              <Link
                href="/invoice-generator"
                className="mt-4 sm:mt-6 xl:mt-[32px] w-full sm:w-[220px] lg:w-[250px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity"
              >
                Explore Templates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AI POWERED PURCHASE ENTRY */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,600px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[24px] items-center">
            <div data-gsap="reveal" className="md:col-span-6 xl:col-span-1">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  AI Powered Purchase Entry
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[30px] sm:leading-[38px] md:text-[24px] md:leading-[32px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Scan a Purchase Bill.
                <br />
                Entry Done. <span className="text-[#4338ca]">Stock</span>{" "}
                <span className="text-[#0f9d8a]">Updated</span>
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[21px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[600px]">
                Use the scan &amp; Record feature to scan, take a photo, or
                upload any purchases bill. AI fills in party, items, quantity,
                GST and HSN details. Review and save - your purchase is recorded
                and stock is updated automatically in MyOwnBillBook.
              </p>

              <div className="mt-4 sm:mt-6 xl:mt-[32px] grid grid-cols-1 gap-2 sm:gap-3 xl:space-y-[16px] xl:block">
                {PURCHASE_BULLETS.map((row) => (
                  <div
                    key={row.text}
                    className="flex items-center gap-2.5 sm:gap-3.5 xl:gap-[16px]"
                  >
                    <div className="relative w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] xl:w-[40px] xl:h-[40px] shrink-0 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                      <img
                        src={row.icon}
                        alt=""
                        width={30}
                        height={30}
                        className="relative z-10 scale-[0.7] sm:scale-[0.82] xl:scale-100"
                      />
                    </div>
                    <span className="text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[20px] lg:text-[16px] lg:leading-[24px] xl:text-[18px] xl:leading-[28px] font-medium text-[#171b35]">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenSignup}
                className="mt-4 sm:mt-6 xl:mt-[32px] w-full sm:w-[230px] lg:w-[260px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
              >
                Try Scan &amp; Record Bills
              </button>
            </div>

            {/* Right Purchase Scan Cards */}
            <div
              data-gsap="stagger-group"
              className="md:col-span-6 xl:col-span-1 grid grid-cols-2 gap-2.5 sm:gap-5 xl:gap-[24px] items-start max-w-[380px] sm:max-w-[540px] md:max-w-[620px] mx-auto w-full"
            >
              <div
                data-gsap="stagger-item"
                className="relative w-full aspect-[324.7/500.3] rounded-[12px] sm:rounded-[16px] overflow-hidden shadow-xs border border-[#e5e7ef]/60 bg-white"
              >
                <img
                  src="/images/home/features/ai-purchase-scan.png"
                  alt="AI purchase bill scan preview extracting supplier and GST item details"
                  loading="lazy"
                  decoding="async"
                  className="absolute h-[131.47%] left-[-170.06%] max-w-none top-[-13.55%] w-[359.92%]"
                />
              </div>

              <div data-gsap="stagger-item" className="flex flex-col gap-2 sm:gap-[17px]">
                <div className="relative w-full aspect-[271.69/479.32] rounded-[12px] sm:rounded-[16px] overflow-hidden shadow-xs border border-[#e5e7ef]/60 bg-white">
                  <img
                    src="/images/home/features/ai-purchase-scan.png"
                    alt="AI extracted purchase invoice items, HSN codes and tax summary"
                    loading="lazy"
                    decoding="async"
                    className="absolute h-[137.86%] left-[-325.7%] max-w-none top-[-15.37%] w-[431.9%]"
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenSignup}
                  className="w-full h-[38px] sm:h-[53px] rounded-[8px] bg-[#4338ca] text-[13px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:bg-[#3730a3] transition-colors cursor-pointer"
                >
                  Save Purchase
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAST & EASY BILLING — POS BILLING */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="relative grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,496px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[24px] items-center">
            <div
              data-gsap="reveal"
              className="order-2 md:order-1 md:col-span-5 xl:col-span-1 relative w-full max-w-[320px] sm:max-w-[400px] md:max-w-[440px] xl:max-w-[496px] mx-auto md:mx-0 aspect-[496/626] rounded-[14px] sm:rounded-[16px] border border-[#e5e7ef] overflow-hidden bg-white"
            >
              <img
                src="/images/home/features/pos-billing-dashboard.png"
                alt="MyOwnBillBook fast barcode checkout POS billing counter interface"
                loading="lazy"
                decoding="async"
                className="absolute h-[126.82%] left-[-15.91%] max-w-none top-[-9.16%] w-[284.16%]"
              />
            </div>

            <div data-gsap="reveal" className="order-1 md:order-2 md:col-span-7 xl:col-span-1 relative">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  Fast &amp; Easy Billing
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[30px] sm:leading-[38px] md:text-[24px] md:leading-[32px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Faster Checkout.
                <br />
                <span className="text-[#4338ca]">Less</span>{" "}
                <span className="text-[#0f9d8a]">Waiting.</span>
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[21px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085] max-w-[652px]">
                Scan items, create bills in seconds and accept cash, UPI or card
                with{" "}
                <span className="text-[#171b35]">
                  MyOwnBillBook POS Billing.
                </span>{" "}
                Whether you run one counter or many, enjoy quick and accurate
                billing every time.
              </p>

              <div className="mt-4 sm:mt-6 xl:mt-[32px] space-y-2 sm:space-y-3 xl:space-y-[16px]">
                {POS_BULLETS.map((row) => (
                  <div
                    key={row.text}
                    className="flex items-center gap-2.5 sm:gap-3.5 xl:gap-[16px]"
                  >
                    <div className="relative w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] xl:w-[40px] xl:h-[40px] shrink-0 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] opacity-15" />
                      <img
                        src={row.icon}
                        alt=""
                        width={30}
                        height={30}
                        className="relative z-10 scale-[0.7] sm:scale-[0.82] xl:scale-100"
                      />
                    </div>
                    <span className="text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[20px] lg:text-[16px] lg:leading-[24px] xl:text-[18px] xl:leading-[28px] font-medium text-[#171b35]">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 sm:mt-6 xl:mt-[32px] flex items-end justify-between gap-3">
                <Link
                  href="/pos-billing-software"
                  className="relative z-10 w-full sm:w-[200px] md:w-[190px] lg:w-[240px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity shrink-0"
                >
                  Try POS Billing
                </Link>

                {/* Decorative 3D POS Receipt and Shopping Bag */}
                <div className="hidden sm:block xl:absolute xl:right-[-10px] min-[1440px]:right-[-52px] xl:bottom-[-24px] w-[130px] md:w-[120px] lg:w-[175px] xl:w-[250px] min-[1440px]:w-[326px] aspect-[326/356] pointer-events-none shrink-0">
                  <img
                    src="/images/home/features/pos-receipt-bag.png"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SMART COLLECTION */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,496px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[24px] items-center">
            <div data-gsap="reveal" className="md:col-span-6 lg:col-span-5 xl:col-span-1">
              <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
                <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                  Smart Collection
                </span>
              </div>

              <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[30px] sm:leading-[38px] md:text-[24px] md:leading-[32px] lg:text-[32px] lg:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
                Stop Chasing Payments.
                <br />
                Let <span className="text-[#4338ca]">AI</span>
                <span className="text-[#0f9d8a]"> Follow Up.</span>
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] md:text-[14px] md:leading-[21px] lg:text-[16px] lg:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                MyOwnBillBook helps you automate payment reminders via WhatsApp,
                Email and SMS, and track their responses so you get paid faster,
                effortlessly.
              </p>

              <div
                data-gsap="stagger-group"
                className="mt-4 sm:mt-6 xl:mt-[32px] space-y-2.5 sm:space-y-3 xl:space-y-[16px]"
              >
                {COLLECTION_CARDS.map((item) => (
                  <div
                    data-gsap="stagger-item"
                    key={item.title}
                    className="bg-white border border-[#e5e7ef] rounded-[12px] sm:rounded-[16px] min-h-[60px] sm:min-h-[72px] xl:min-h-[88px] p-2.5 sm:p-3 xl:p-[16px] flex items-center gap-3 md:gap-2.5 lg:gap-3.5 xl:gap-[16px] hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200"
                  >
                    <div className="relative w-[40px] h-[40px] sm:w-[44px] sm:h-[44px] lg:w-[48px] lg:h-[48px] xl:w-[56px] xl:h-[56px] shrink-0 flex items-center justify-center">
                      <div className={`absolute inset-0 rounded-[8px] ${item.boxBg}`} />
                      <img
                        src={item.icon}
                        alt=""
                        width={item.iconW}
                        height={item.iconH}
                        className="relative z-10 scale-[0.68] sm:scale-[0.76] lg:scale-[0.82] xl:scale-100"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] leading-[20px] sm:text-[15px] sm:leading-[22px] lg:text-[16px] lg:leading-[24px] xl:text-[18px] xl:leading-[28px] font-semibold text-[#171b35]">
                        {item.title}
                      </p>
                      <p className="text-[12px] leading-[17px] sm:text-[13px] sm:leading-[18px] lg:text-[14px] lg:leading-[20px] xl:text-[16px] xl:leading-[24px] font-medium text-[#667085]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/features"
                className="mt-4 sm:mt-6 xl:mt-[32px] w-full sm:w-[230px] lg:w-[250px] xl:w-[288px] h-[44px] sm:h-[48px] rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[15px] sm:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center hover:opacity-95 transition-opacity"
              >
                Explore MyOwnBillBook
              </Link>
            </div>

            <div
              data-gsap="reveal"
              className="md:col-span-6 lg:col-span-7 xl:col-span-1 relative w-full aspect-[704/571] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] border border-[#e5e7ef] overflow-hidden bg-white"
            >
              <img
                src="/images/home/features/collections-dashboard.png"
                alt="MyOwnBillBook automated WhatsApp, SMS and Email payment collection dashboard"
                loading="lazy"
                decoding="async"
                className="absolute h-[114.56%] left-[-2.09%] max-w-none top-[-5.14%] w-[104.18%]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
