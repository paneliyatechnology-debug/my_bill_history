"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, ChevronDown } from "lucide-react";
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
    <footer className="bg-white pt-10 sm:pt-12 xl:pt-[56px] pb-8 sm:pb-10 xl:pb-[48px]">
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
                className="flex items-center h-[38px] w-[162px] sm:h-[44px] sm:w-[188px] xl:h-[48px] xl:w-[216px]"
                aria-label="MyOwnBillBook Home"
              >
                <img
                  src="/images/home/brand/logo-purple-teal.webp"
                  alt="MyOwnBillBook"
                  className="w-full h-auto max-h-full object-contain object-left pointer-events-none"
                />
              </Link>

              <h3 className="mt-3.5 sm:mt-5 xl:mt-[20px] text-[19px] leading-[26px] sm:text-[22px] sm:leading-[30px] xl:text-[28px] xl:leading-[36px] font-semibold text-[#171b35]">
                Smart Billing, Simplified Business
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
                className="w-full sm:w-auto sm:min-w-[224px] xl:min-w-[238px] h-[42px] sm:h-[44px] xl:h-[46px] px-5 rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] xl:text-[15px] font-semibold leading-[22px] text-white flex items-center justify-center transition-colors cursor-pointer"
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
                src="/images/home/icons/need-help.svg?v=2"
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
                className="flex items-center gap-3.5 sm:gap-4 bg-white border border-[#e5e7ef] rounded-[12px] p-4 hover:border-[#2563eb]/40 transition-colors"
              >
                <span className="w-[40px] h-[40px] rounded-[8px] bg-white border border-[#e5e7ef] text-[#2563eb] flex items-center justify-center shrink-0">
                  <Phone className="w-[18px] h-[18px] fill-[#2563eb]" strokeWidth={1.6} />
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
                className="flex items-center gap-3.5 sm:gap-4 bg-white border border-[#e5e7ef] rounded-[12px] p-4 hover:border-[#2563eb]/40 transition-colors"
              >
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[40px] h-[40px] shrink-0" aria-hidden="true">
                  <rect x="0.5" y="0.5" width="39" height="39" rx="3.5" fill="white" stroke="#E5E7EF" />
                  <path d="M30 16.608V24.75C30.0001 25.5801 29.6824 26.3788 29.1123 26.9822C28.5422 27.5856 27.7628 27.948 26.934 27.995L26.75 28H13.25C12.4199 28.0001 11.6212 27.6824 11.0178 27.1123C10.4144 26.5422 10.052 25.7628 10.005 24.934L10 24.75V16.608L19.652 21.664C19.7594 21.7202 19.8788 21.7496 20 21.7496C20.1212 21.7496 20.2406 21.7202 20.348 21.664L30 16.608ZM13.25 12H26.75C27.5556 11.9999 28.3325 12.299 28.93 12.8393C29.5276 13.3795 29.9032 14.1225 29.984 14.924L20 20.154L10.016 14.924C10.0935 14.1543 10.443 13.4375 11.0017 12.9025C11.5605 12.3674 12.2917 12.0492 13.064 12.005L13.25 12Z" fill="#2563EB" />
                </svg>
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
          <div className="divide-y divide-[#eef0f6] sm:divide-y-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-[#eef0f6] sm:gap-7 lg:gap-0">
            {FOOTER_COLUMNS.map((col, idx) => {
              const Icon = col.Icon;
              const isOpen = openSectionIdx === idx;
              return (
                <div
                  key={col.title}
                  className={`min-w-0 ${idx === 0 ? "lg:pr-6" : idx === FOOTER_COLUMNS.length - 1 ? "lg:pl-6" : "lg:px-6"}`}
                >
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
                        isOpen ? "rotate-180 text-[#2563eb]" : ""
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
                          className="text-[13px] leading-[20px] font-normal text-[#475467] hover:text-[#2563eb] transition-colors inline-flex items-center py-0.5 sm:py-0"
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
            <Link href="/in" className="hover:text-[#2563eb] transition-colors">
              India (INR)
            </Link>
            <Link href="/us" className="hover:text-[#2563eb] transition-colors">
              US (USD)
            </Link>
            <Link href="/uk" className="hover:text-[#2563eb] transition-colors">
              UK (GBP)
            </Link>
            <Link href="/ae" className="hover:text-[#2563eb] transition-colors">
              UAE (AED)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
