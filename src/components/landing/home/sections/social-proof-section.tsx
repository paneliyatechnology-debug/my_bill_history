"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { HOME_CONTAINER, TESTIMONIALS } from "../data/home-content";

export interface SocialProofSectionProps {
  onOpenSignup: (prefillPhone?: string) => void;
}

/** Sections 12–13: Customer testimonials showcase and mobile app download signup CTA. */
export function SocialProofSection({ onOpenSignup }: SocialProofSectionProps) {
  const router = useRouter();
  const [mobileNumber, setMobileNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+91");

  const handleMobileSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mobileNumber.replace(/\D/g, "");
    if (cleaned) {
      router.push(`/login?mode=signup&phone=${encodeURIComponent(cleaned)}`);
    } else {
      onOpenSignup();
    }
  };

  return (
    <>
      {/* 12. TRUSTED BY SMALL BUSINESSES ACROSS INDIA — TESTIMONIALS */}
      <section className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-[#0f9d8a]/10 px-3.5 py-1 sm:px-[16px] sm:py-[6px] rounded-[24px]">
              <span className="text-[12px] sm:text-[14px] font-semibold leading-[18px] sm:leading-[20px] text-[#0f9d8a]">
                Trusted &amp; Loved by Business
              </span>
            </div>

            <h2 className="mt-3 sm:mt-5 xl:mt-[32px] text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              Trusted by Small Businesses{" "}
              <span className="text-[#4338ca]">Across</span>{" "}
              <span className="text-[#0f9d8a]">India</span>
            </h2>

            <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[13.5px] leading-[20px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              See how businesses across India are increasing sales, reducing
              overdues, and growing faster with MyOwnBillBook.
            </p>
          </div>

          <div className="mt-4 md:mt-14 xl:mt-[98px] flex overflow-x-auto snap-x snap-mandatory gap-4 pt-9 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:pt-0 md:pb-0 md:overflow-visible md:grid md:grid-cols-3 md:gap-4 lg:gap-[20px] xl:gap-[24px]">
            {TESTIMONIALS.map((card, idx) => (
              <div
                key={idx}
                className={`relative w-[84%] sm:w-[66%] md:w-auto shrink-0 snap-center bg-white border border-solid ${card.borderColor} ${card.shadowColor} rounded-[20px] xl:rounded-[24px] p-3.5 md:p-3 lg:p-4 flex flex-col justify-between min-h-[310px] lg:min-h-[360px] xl:min-h-[390px]`}
              >
                {/* Floating tilted turnover pill */}
                <div
                  className={`absolute left-2 -top-[24px] md:-left-[6px] md:-top-[24px] lg:-left-[10px] lg:-top-[30px] xl:-left-[13px] xl:-top-[35px] z-20 w-[184px] md:w-[162px] lg:w-[192px] xl:w-[216px] h-[56px] md:h-[52px] lg:h-[62px] xl:h-[70px] rounded-[37px] ${card.badgeBg} flex items-center gap-[8px] xl:gap-[10px] px-[14px] md:px-[12px] xl:px-[18px] -rotate-[10.82deg] shadow-sm`}
                >
                  <img
                    src="/images/home/icons/testimonial-graph.svg"
                    alt=""
                    width={32}
                    height={32}
                    className="scale-[0.76] md:scale-[0.72] lg:scale-[0.85] xl:scale-100 shrink-0"
                  />
                  <span className="text-[12.5px] md:text-[11px] lg:text-[12.5px] xl:text-[14px] font-semibold leading-[16px] md:leading-[14px] lg:leading-[17px] xl:leading-[20px] text-white">
                    Increased Turnover by 40%
                  </span>
                </div>

                {/* Top photo with MyOwnBillBook brand overlay */}
                <div className="relative w-full h-[176px] sm:h-[200px] md:h-[150px] lg:h-[190px] xl:h-[230px] rounded-[14px] xl:rounded-[16px] overflow-hidden bg-[#ff8d28]">
                  <img
                    src={card.photo}
                    alt="MyOwnBillBook Customer"
                    className={`absolute max-w-none ${card.photoClass}`}
                  />
                  <div
                    className={`absolute overflow-hidden pointer-events-none ${card.logoWordmark}`}
                  >
                    <img
                      src="/images/home/brand/logo-growth.png"
                      alt=""
                      className="absolute h-[197.04%] left-[-34.33%] max-w-none top-[-49.46%] w-[136.43%]"
                    />
                  </div>
                  <div
                    className={`absolute overflow-hidden pointer-events-none ${card.logoIcon}`}
                  >
                    <img
                      src="/images/home/brand/logo-growth.png"
                      alt=""
                      className="absolute h-[146.6%] left-[-5.15%] max-w-none top-[-20%] w-[394.49%]"
                    />
                  </div>
                </div>

                {/* Quote */}
                <div className="mt-3 xl:mt-[16px] flex items-start gap-2.5 md:gap-2.5 xl:gap-[15px]">
                  <img
                    src="/images/home/icons/quote-mark.svg"
                    alt=""
                    width={27}
                    height={20}
                    className="scale-[0.8] md:scale-[0.75] xl:scale-100 shrink-0 mt-[2px]"
                  />
                  <p className="text-[14px] md:text-[13px] lg:text-[14px] xl:text-[16px] font-medium leading-[20px] md:leading-[19px] lg:leading-[21px] xl:leading-[24px] text-[#171b35]">
                    MyOwnBillBook has made our billing super easy. Sales have
                    grown by 40%!
                  </p>
                </div>

                {/* Author + Stars */}
                <div className="mt-3.5 xl:mt-[24px] flex flex-wrap items-center justify-between gap-2 pb-[2px]">
                  <div className="flex items-center gap-[8px]">
                    <img
                      src="/images/home/testimonials/testimonial-avatar.png"
                      alt="Aniket Lunagariya"
                      width={40}
                      height={40}
                      className="w-[34px] h-[34px] md:w-[32px] md:h-[32px] xl:w-[40px] xl:h-[40px] rounded-full object-cover shrink-0"
                    />
                    <div>
                      <p className="text-[13px] md:text-[12px] xl:text-[14px] font-semibold leading-[18px] md:leading-[16px] xl:leading-[20px] text-[#171b35]">
                        Aniket Lunagariya
                      </p>
                      <p className="text-[11px] md:text-[10.5px] xl:text-[12px] font-medium leading-[15px] md:leading-[14px] xl:leading-[16px] text-[#667085]">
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
                        width={20}
                        height={20}
                        className="scale-[0.78] md:scale-[0.72] xl:scale-100"
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. START USING MYOWNBILLBOOK TODAY */}
      <section id="download-app" className="mt-10 sm:mt-16 xl:mt-[128px]">
        <div className={HOME_CONTAINER}>
          <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,659px)_1fr] gap-5 sm:gap-8 md:gap-6 xl:gap-[40px] items-center">
            <div className="md:col-span-7 xl:col-span-1">
              <h2 className="text-[26px] leading-[34px] sm:text-[38px] sm:leading-[46px] md:text-[34px] md:leading-[42px] lg:text-[42px] lg:leading-[50px] xl:text-[48px] xl:leading-[56px] font-bold text-[#171b35] max-w-[602px]">
                Start Using <span className="text-[#4338ca]">MyOwn</span>
                <span className="text-[#0f9d8a]">Bill</span>
                <span className="text-[#f4a340]">Book</span> Today
              </h2>

              <p className="mt-2 sm:mt-3 xl:mt-[16px] text-[14px] leading-[21px] sm:text-[16px] sm:leading-[26px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
                Grow your business with easy billing &amp; inventory management.
              </p>

              {/* Mobile Number + Sign up for free */}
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
                  className="w-full sm:w-[144px] lg:w-[168px] xl:w-[208px] h-[44px] sm:h-full rounded-[8px] sm:rounded-none bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[14px] lg:text-[15px] xl:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center shrink-0 hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Sign up for free
                </button>
              </form>

              {/* Google Play + App Store Badges */}
              <div className="mt-4 sm:mt-6 xl:mt-[40px] flex items-center gap-3 lg:gap-5 xl:gap-[24px]">
                <button
                  type="button"
                  onClick={() => onOpenSignup()}
                  aria-label="Get it on Google Play"
                  className="relative w-[150px] md:w-[152px] lg:w-[172px] xl:w-[188px] h-[44px] md:h-[46px] lg:h-[52px] xl:h-[56px] rounded-[8px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <img
                    src="/images/home/download/store-badges.png"
                    alt="Get it on Google Play"
                    className="absolute h-[302.72%] left-[-14.55%] max-w-none top-[-168.48%] w-[129.3%]"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSignup()}
                  aria-label="Download on the App Store"
                  className="relative w-[142px] md:w-[144px] lg:w-[164px] xl:w-[178px] h-[44px] md:h-[46px] lg:h-[52px] xl:h-[56px] rounded-[8px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <img
                    src="/images/home/download/store-badges.png"
                    alt="Download on the App Store"
                    className="absolute h-[273.04%] left-[-11.54%] max-w-none top-[-29.9%] w-[123.08%]"
                  />
                </button>
              </div>
            </div>

            {/* Right Floating Smartphones Mockup */}
            <div className="md:col-span-5 xl:col-span-1 relative w-full max-w-[260px] sm:max-w-[360px] xl:max-w-[445px] mx-auto aspect-[445/400] overflow-hidden">
              <img
                src="/images/home/download/smartphones-mockup.png"
                alt="MyOwnBillBook Mobile App Screens"
                className="absolute h-full left-[-18.56%] max-w-none top-0 w-[134.73%]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
