"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, Mail, ChevronDown } from "lucide-react";
import { HOME_CONTAINER, FOOTER_COLUMNS } from "../data/home-content";
import { StoreBadgeButtons } from "./store-badge-buttons";

export interface HomeFooterProps {
  onOpenSignup: () => void;
  onScrollToDownload: () => void;
}

/** Figma-matched Footer section with Brand CTA card, Need Help card, and 5-column directory. */
export function HomeFooter({
  onOpenSignup,
  onScrollToDownload,
}: HomeFooterProps) {
  const currentYear = new Date().getFullYear();
  const [openSectionIdx, setOpenSectionIdx] = useState<number | null>(0);

  return (
    <footer className="bg-white pt-4 sm:pt-6 xl:pt-[16px] pb-8 sm:pb-10 xl:pb-[48px]">
      <div className={HOME_CONTAINER}>
        {/* Top Row: Left Brand + App Download Card & Right Need Help Card */}
        <div
          data-gsap="stagger-group"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 xl:gap-[24px]"
        >
          {/* Left Card */}
          <div
            data-gsap="stagger-item"
            className="lg:col-span-7 bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] p-4 sm:p-7 xl:p-[32px] flex flex-col justify-between"
          >
            <div>
              {/* Brand Logo */}
              <Link
                href="/"
                className="relative h-[38px] w-[162px] sm:h-[44px] sm:w-[188px] xl:h-[48px] xl:w-[206px] block overflow-hidden"
                aria-label="MyOwnBillBook Home"
              >
                <img
                  src="/images/home/brand/logo-growth.png"
                  alt="MyOwnBillBook"
                  className="absolute h-[146.6%] left-0 max-w-none top-[-20%] w-full pointer-events-none"
                />
              </Link>

              <h3 className="mt-3.5 sm:mt-5 xl:mt-[20px] text-[19px] leading-[26px] sm:text-[22px] sm:leading-[30px] xl:text-[24px] xl:leading-[32px] font-bold text-[#171b35]">
                Smart <span className="text-[#4338ca]">Billing,</span>{" "}
                <span className="text-[#0f9d8a]">Simplified</span>{" "}
                <span className="text-[#f4a340]">Business</span>
              </h3>

              <p className="mt-2 xl:mt-[10px] text-[13px] leading-[20px] sm:text-[14px] sm:leading-[22px] font-normal text-[#667085] max-w-[560px]">
                MyOwnBillBook is an easy to use GST billing and invoicing
                software for small businesses in India. Create professional
                invoices, manage inventory, track payments and simplify your
                business operations from anywhere.
              </p>
            </div>

            {/* Download CTA + Google Play & App Store Badges */}
            <div className="mt-4 sm:mt-6 xl:mt-[24px] flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 xl:gap-[12px]">
              <button
                type="button"
                onClick={onScrollToDownload}
                className="w-full sm:w-auto sm:min-w-[224px] xl:min-w-[238px] h-[42px] sm:h-[44px] xl:h-[46px] px-5 rounded-[8px] bg-gradient-to-r from-[#4338ca] to-[#0f9d8a] to-[92.308%] text-[14px] xl:text-[15px] font-semibold leading-[22px] text-white flex items-center justify-center hover:opacity-95 transition-opacity cursor-pointer"
              >
                Download MyOwnBillBook App
              </button>

              <StoreBadgeButtons
                onClick={onOpenSignup}
                variant="compact"
                className="w-full sm:w-auto justify-center sm:justify-start gap-2 min-[375px]:gap-2.5 sm:gap-3"
              />
            </div>
          </div>

          {/* Right Card: Need Help? */}
          <div
            data-gsap="stagger-item"
            className="lg:col-span-5 bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] p-4 sm:p-7 xl:p-[32px] flex flex-col justify-between"
          >
            <div className="flex items-center gap-3.5">
              <img
                src="/images/home/icons/need-help.svg"
                alt=""
                width={56}
                height={56}
                className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] shrink-0"
              />
              <div>
                <h3 className="text-[18px] sm:text-[20px] leading-[24px] sm:leading-[26px] font-bold text-[#171b35]">
                  Need Help?
                </h3>
                <p className="text-[12.5px] sm:text-[13.5px] leading-[18px] font-medium text-[#667085]">
                  Our team is here to support you
                </p>
              </div>
            </div>

            <div className="mt-3.5 sm:mt-5 xl:mt-[20px] space-y-2.5 sm:space-y-3">
              <a
                href="tel:+918849218118"
                className="flex items-center gap-3 sm:gap-3.5 bg-white border border-[#e5e7ef] rounded-[12px] px-3.5 sm:px-4 py-2.5 sm:py-3 hover:border-[#4338ca]/40 transition-colors"
              >
                <span className="w-[34px] h-[34px] rounded-[8px] bg-[#0f9d8a]/10 text-[#0f9d8a] flex items-center justify-center shrink-0">
                  <Phone className="w-[16px] h-[16px]" strokeWidth={2} />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] sm:text-[15px] leading-[20px] font-semibold text-[#171b35]">
                    +91 8849218118
                  </p>
                  <p className="text-[11.5px] sm:text-[12px] leading-[16px] font-medium text-[#667085]">
                    Mon - Sat, 9 AM to 7 PM
                  </p>
                </div>
              </a>

              <a
                href="mailto:support@myownbillbook.in"
                className="flex items-center gap-3 sm:gap-3.5 bg-white border border-[#e5e7ef] rounded-[12px] px-3.5 sm:px-4 py-2.5 sm:py-3 hover:border-[#4338ca]/40 transition-colors"
              >
                <span className="w-[34px] h-[34px] rounded-[8px] bg-[#0f9d8a]/10 text-[#0f9d8a] flex items-center justify-center shrink-0">
                  <Mail className="w-[16px] h-[16px]" strokeWidth={2} />
                </span>
                <p className="text-[13.5px] sm:text-[15px] leading-[20px] font-semibold text-[#171b35] truncate">
                  support@myownbillbook.in
                </p>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom 5-Column Directory Card (Accordion on mobile, multi-column grid on tablet/desktop) */}
        <nav
          aria-label="Footer Directory"
          data-gsap="reveal"
          className="mt-4 sm:mt-5 xl:mt-[24px] bg-white border border-[#e5e7ef] rounded-[16px] sm:rounded-[20px] xl:rounded-[24px] px-4 py-1 sm:p-7 xl:px-[36px] xl:py-[32px]"
        >
          <div className="divide-y divide-[#eef0f6] sm:divide-y-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-7 xl:gap-[28px]">
            {FOOTER_COLUMNS.map((col, idx) => {
              const Icon = col.Icon;
              const isOpen = openSectionIdx === idx;
              return (
                <div key={col.title} className="min-w-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenSectionIdx((prev) => (prev === idx ? null : idx))
                    }
                    className="w-full flex items-center justify-between gap-2.5 py-3.5 sm:py-0 sm:pointer-events-none sm:cursor-default text-left sm:min-h-[40px] xl:min-h-0"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-[28px] h-[28px] rounded-[6px] ${col.iconBg} text-white flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-[14px] h-[14px]" strokeWidth={2.2} />
                      </span>
                      <span className="text-[14px] sm:text-[15px] leading-[20px] font-semibold text-[#171b35]">
                        {col.title}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-[16px] h-[16px] text-[#667085] shrink-0 transition-transform duration-200 sm:hidden ${
                        isOpen ? "rotate-180 text-[#4338ca]" : ""
                      }`}
                    />
                  </button>

                  <ul
                    className={`${
                      isOpen ? "block pb-3.5 pl-[38px]" : "hidden"
                    } sm:block sm:pb-0 sm:pl-0 sm:mt-3.5 space-y-2 sm:space-y-[10px]`}
                  >
                    {col.links.map((item) => (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          className="text-[13px] leading-[20px] font-normal text-[#475467] hover:text-[#4338ca] transition-colors inline-flex items-center py-0.5 sm:py-0"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        {/* Subtle Legal & Regional Strip */}
        <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[12px] font-normal text-[#667085]">
          <p>
            &copy; {currentYear} MyOwnBillBook by Paneliya Technology. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1">
            <span>Regions:</span>
            <Link href="/in" className="hover:text-[#4338ca] transition-colors">
              India (INR)
            </Link>
            <Link href="/us" className="hover:text-[#4338ca] transition-colors">
              US (USD)
            </Link>
            <Link href="/uk" className="hover:text-[#4338ca] transition-colors">
              UK (GBP)
            </Link>
            <Link href="/ae" className="hover:text-[#4338ca] transition-colors">
              UAE (AED)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
