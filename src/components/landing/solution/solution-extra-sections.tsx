"use client";

import React from "react";
import { HOME_CONTAINER } from "../home/data/home-content";
import {
  GST_COMPLIANCE_ITEMS,
  INVOICE_TYPE_CARDS,
} from "./data/solution-content";

export interface SolutionExtraSectionsProps {
  onOpenDownload?: () => void;
}

function InvoiceTypeIcon({ id }: { id: string }) {
  if (id === "sales-invoice") {
    return (
      <svg viewBox="132 5790 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect opacity="0.1" x="132" y="5790" width="48" height="48" rx="8" fill="#2563EB" />
        <path d="M151.5 5828C152.881 5828 154 5826.88 154 5825.5C154 5824.12 152.881 5823 151.5 5823C150.119 5823 149 5824.12 149 5825.5C149 5826.88 150.119 5828 151.5 5828Z" fill="#2563EB" />
        <path d="M164.5 5828C165.881 5828 167 5826.88 167 5825.5C167 5824.12 165.881 5823 164.5 5823C163.119 5823 162 5824.12 162 5825.5C162 5826.88 163.119 5828 164.5 5828Z" fill="#2563EB" />
        <path d="M171.1 5802.39C171.007 5802.27 170.887 5802.17 170.75 5802.1C170.613 5802.04 170.463 5802 170.31 5802H147.21L146.76 5800.57C146.711 5800.42 146.625 5800.28 146.51 5800.16C146.395 5800.05 146.254 5799.97 146.1 5799.92L142 5798.66C141.874 5798.62 141.741 5798.61 141.61 5798.62C141.479 5798.63 141.351 5798.67 141.235 5798.73C140.999 5798.86 140.823 5799.07 140.745 5799.33C140.667 5799.58 140.693 5799.85 140.818 5800.09C140.942 5800.33 141.155 5800.5 141.41 5800.58L145 5801.68L149.58 5816.15L147.95 5817.49L147.82 5817.62C147.417 5818.09 147.189 5818.68 147.174 5819.3C147.159 5819.91 147.359 5820.51 147.74 5821C148.013 5821.33 148.359 5821.59 148.751 5821.77C149.144 5821.94 149.571 5822.02 150 5822H166.69C166.955 5822 167.21 5821.89 167.397 5821.71C167.585 5821.52 167.69 5821.27 167.69 5821C167.69 5820.73 167.585 5820.48 167.397 5820.29C167.21 5820.11 166.955 5820 166.69 5820H149.84C149.725 5820 149.613 5819.96 149.514 5819.9C149.416 5819.84 149.335 5819.76 149.278 5819.66C149.222 5819.56 149.193 5819.44 149.193 5819.33C149.193 5819.21 149.223 5819.1 149.28 5819L151.69 5817H167.12C167.348 5817.01 167.572 5816.93 167.754 5816.8C167.936 5816.66 168.065 5816.46 168.12 5816.24L171.32 5803.24C171.35 5803.09 171.346 5802.94 171.308 5802.79C171.27 5802.64 171.199 5802.51 171.1 5802.39Z" fill="#2563EB" />
      </svg>
    );
  }
  if (id === "proforma-invoice") {
    return (
      <svg viewBox="548 5790 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect opacity="0.1" x="548" y="5790" width="48" height="48" rx="8" fill="#2563EB" />
        <path d="M572 5798.25C563.302 5798.25 556.25 5805.3 556.25 5814C556.25 5822.7 563.302 5829.75 572 5829.75C580.698 5829.75 587.75 5822.7 587.75 5814C587.75 5805.3 580.698 5798.25 572 5798.25ZM578.205 5818.84L577.2 5820.21C577.178 5820.24 577.15 5820.27 577.119 5820.29C577.087 5820.31 577.052 5820.32 577.015 5820.32C576.979 5820.33 576.941 5820.33 576.905 5820.32C576.869 5820.31 576.836 5820.29 576.806 5820.27L570.991 5816.03C570.955 5816.01 570.925 5815.97 570.905 5815.93C570.885 5815.89 570.875 5815.85 570.875 5815.8V5806.12C570.875 5805.97 571.002 5805.84 571.156 5805.84H572.847C573.002 5805.84 573.129 5805.97 573.129 5806.12V5814.83L578.142 5818.45C578.268 5818.54 578.296 5818.71 578.205 5818.84Z" fill="#2563EB" />
      </svg>
    );
  }
  return (
    <svg viewBox="964 5790 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
      <rect opacity="0.1" x="964" y="5790" width="48" height="48" rx="8" fill="#2563EB" />
      <path d="M987.737 5805.68L987.724 5805.67L986.535 5804.87C985.718 5804.32 984.744 5804.06 983.762 5804.12C982.779 5804.17 981.843 5804.55 981.095 5805.19L978.175 5807.69C977.971 5807.87 977.711 5807.96 977.443 5807.96H974.125C973.827 5807.96 973.54 5808.08 973.33 5808.29C973.119 5808.5 973 5808.79 973 5809.09V5818.13C973 5818.75 973.504 5819.26 974.125 5819.26H977.257C977.417 5819.26 977.575 5819.29 977.72 5819.36C977.866 5819.42 977.996 5819.52 978.102 5819.64L981.61 5823.63C982.156 5824.25 982.911 5824.65 983.732 5824.75C984.553 5824.85 985.382 5824.65 986.062 5824.18L987.088 5823.47L988.189 5823.84C988.869 5824.07 989.606 5824.08 990.291 5823.86C990.976 5823.65 991.574 5823.22 991.997 5822.64L992.702 5821.68L993.192 5821.74C993.869 5821.83 994.558 5821.72 995.167 5821.41C995.777 5821.1 996.278 5820.61 996.605 5820.01L996.679 5819.88H1001.88C1002.17 5819.88 1002.46 5819.76 1002.67 5819.55C1002.88 5819.34 1003 5819.05 1003 5818.75V5809.09C1003 5808.79 1002.88 5808.51 1002.67 5808.29C1002.46 5808.08 1002.17 5807.97 1001.88 5807.97H998.558C998.289 5807.97 998.028 5807.87 997.823 5807.69L995.29 5805.5C994.233 5804.59 992.875 5804.1 991.478 5804.14C990.082 5804.17 988.748 5804.72 987.736 5805.68M985.276 5806.74L986.119 5807.31L983.179 5810.26C982.862 5810.58 982.612 5810.96 982.444 5811.38C982.275 5811.8 982.191 5812.24 982.198 5812.69C982.204 5813.14 982.3 5813.58 982.479 5814C982.659 5814.41 982.92 5814.78 983.245 5815.09L983.347 5815.18C984.562 5816.34 986.44 5816.43 987.758 5815.39L990.877 5812.95L994.863 5816.78C995.041 5816.95 995.157 5817.18 995.195 5817.42C995.233 5817.66 995.189 5817.91 995.071 5818.13L995.033 5818.2L995.012 5818.23L994.63 5818.93C994.521 5819.13 994.354 5819.3 994.151 5819.4C993.948 5819.5 993.719 5819.54 993.493 5819.51L992.34 5819.36C992.139 5819.33 991.935 5819.36 991.749 5819.44C991.563 5819.52 991.402 5819.64 991.282 5819.81L990.181 5821.31C990.04 5821.5 989.841 5821.65 989.612 5821.72C989.384 5821.79 989.139 5821.79 988.912 5821.71L987.277 5821.16C987.111 5821.1 986.933 5821.08 986.759 5821.11C986.585 5821.13 986.42 5821.2 986.275 5821.3L984.784 5822.33C984.557 5822.48 984.28 5822.55 984.007 5822.52C983.733 5822.48 983.481 5822.35 983.299 5822.14L979.79 5818.15C979.474 5817.79 979.083 5817.51 978.646 5817.31C978.209 5817.11 977.735 5817.01 977.255 5817.01H975.25V5810.21H977.441C978.247 5810.21 979.026 5809.93 979.638 5809.4L982.559 5806.9C982.933 5806.58 983.401 5806.39 983.892 5806.36C984.384 5806.33 984.871 5806.47 985.279 5806.74M997.459 5817.63C997.464 5817.17 997.375 5816.71 997.197 5816.29C997.019 5815.86 996.756 5815.48 996.424 5815.16L992.642 5811.52C992.812 5811.3 992.897 5811.03 992.88 5810.76C992.864 5810.48 992.747 5810.23 992.553 5810.03C992.358 5809.84 992.099 5809.72 991.825 5809.7C991.55 5809.69 991.279 5809.77 991.063 5809.94L990.304 5810.54L990.214 5810.61L986.371 5813.63C986.158 5813.79 985.892 5813.88 985.622 5813.87C985.352 5813.85 985.095 5813.74 984.899 5813.56L984.797 5813.46C984.689 5813.36 984.602 5813.23 984.542 5813.09C984.482 5812.96 984.45 5812.81 984.448 5812.66C984.446 5812.51 984.474 5812.36 984.53 5812.22C984.586 5812.08 984.669 5811.96 984.775 5811.85L989.222 5807.38C989.825 5806.77 990.634 5806.42 991.488 5806.39C992.341 5806.36 993.175 5806.65 993.821 5807.21L996.352 5809.39C996.966 5809.92 997.749 5810.21 998.56 5810.21H1000.75V5817.63H997.459Z" fill="#2563EB" />
    </svg>
  );
}

/** Sections 6–11 of the GST Billing & Invoicing solution page (Customise, AI Billing, Management, GST Compliance, Invoice Types, and Bottom CTA). */
export function SolutionExtraSections({
  onOpenDownload,
}: SolutionExtraSectionsProps) {
  return (
    <>
      {/* 9. GST COMPLIANCE */}
      <section
        id="gst-compliance"
        className="scroll-mt-24 mt-12 sm:mt-16 lg:mt-16 xl:mt-[clamp(64px,9.5vh,128px)] bg-white overflow-x-clip"
      >
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-[24px] bg-[#0f9d8a]/10 text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
              GST Compliance
            </div>

            <h2 className="mt-5 sm:mt-6 text-[24px] leading-[32px] sm:text-[30px] sm:leading-[38px] lg:text-[34px] lg:leading-[42px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              Use Your Invoice Details for GST Compliance
            </h2>

            <p className="mt-3 sm:mt-4 text-[14px] leading-[22px] sm:text-[16px] sm:leading-[25px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              With MyOwnBillBook, your invoice details can be used for other
              GST-related tasks without entering the same information again.
              Once a sales invoice is created, you can use its details to
              generate e-Invoices, prepare e-Way Bills and access GST reports.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            className="mt-8 sm:mt-10 xl:mt-[48px] space-y-5 sm:space-y-6 lg:space-y-7"
          >
            {GST_COMPLIANCE_ITEMS.map((item) => {
              const isImageLeft = item.imagePosition === "left";
              return (
                <div
                  key={item.id}
                  data-gsap="stagger-item"
                  className="relative lg:pt-6"
                >
                  <div className="group bg-white border border-[#e5e7ef] rounded-[16px] px-4 py-5 sm:px-6 sm:py-6 lg:min-h-[124px] lg:px-6 lg:py-5 hover:-translate-y-0.5 hover:border-[#2563eb]/45 hover:shadow-[0_8px_22px_rgba(37,99,235,0.08)] transition-all duration-200">
                    <div
                      className={`grid grid-cols-1 items-center gap-5 md:gap-6 ${
                        isImageLeft
                          ? "md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]"
                          : "md:grid-cols-[minmax(0,1fr)_220px] lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_310px]"
                      }`}
                    >
                      {/* Copy */}
                      <div
                        className={`${
                          isImageLeft ? "md:order-2 lg:pl-2" : "md:order-1"
                        }`}
                      >
                        <h3 className="text-[16px] leading-[24px] sm:text-[18px] sm:leading-[28px] font-semibold text-[#171b35]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 sm:mt-2 text-[13.5px] leading-[20px] sm:text-[14px] sm:leading-[20px] font-medium text-[#667085] max-w-[888px]">
                          {item.description}
                        </p>
                      </div>

                      {/* 3D Illustration */}
                      <div
                        className={`flex ${
                          isImageLeft
                            ? "md:order-1 justify-center md:justify-start"
                            : "md:order-2 justify-center md:justify-end"
                        }`}
                      >
                        <div className="w-full max-w-[230px] sm:max-w-[260px] md:max-w-none lg:-mt-[46px] lg:-mb-[6px]">
                          <div
                            className="w-full mx-auto md:mx-0 group-hover:-translate-y-1 group-hover:scale-[1.02] transition-transform duration-200"
                            style={{ maxWidth: `${item.width}px` }}
                          >
                            <img
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              width={item.width}
                              height={item.height}
                              loading="lazy"
                              className="w-full h-auto object-contain drop-shadow-[0_6px_14px_rgba(23,27,53,0.06)]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. TYPES OF INVOICES */}
      <section
        id="invoice-types"
        className="scroll-mt-24 mt-12 sm:mt-16 lg:mt-16 xl:mt-[clamp(64px,9.5vh,128px)] bg-white"
      >
        <div className={HOME_CONTAINER}>
          <div data-gsap="reveal" className="max-w-[808px] mx-auto text-center">
            <h2 className="text-[24px] leading-[32px] sm:text-[30px] sm:leading-[38px] lg:text-[34px] lg:leading-[42px] xl:text-[36px] xl:leading-[44px] font-semibold text-[#171b35]">
              Types of Invoices You Can Create in
              <br className="hidden sm:inline" />{" "}
              <span className="text-[#2563eb]">MyOwnBillBook</span>
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[22px] sm:text-[16px] sm:leading-[25px] xl:text-[18px] xl:leading-[28px] font-medium text-[#667085]">
              From billing to reports, inventory to accounting - MyOwnBillBook
              brings everything together in one simple, powerful platform.
            </p>
          </div>

          <div
            data-gsap="feature-grid"
            className="mt-8 sm:mt-10 xl:mt-[42px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {INVOICE_TYPE_CARDS.map((card) => (
              <div
                key={card.id}
                data-gsap="feature-card"
                className="group rounded-[16px] border border-[#2563eb]/70 bg-white p-5 sm:p-6 h-full flex flex-col justify-between hover:-translate-y-0.5 hover:border-[#2563eb] hover:shadow-[0_10px_24px_rgba(37,99,235,0.10)] transition-all duration-200 md:last:col-span-2 md:last:w-full md:last:max-w-[356px] md:last:mx-auto lg:last:col-span-1 lg:last:max-w-none lg:last:mx-0"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <InvoiceTypeIcon id={card.id} />
                    <h3 className="text-[17px] leading-[25px] sm:text-[18px] sm:leading-[28px] font-semibold text-[#171b35]">
                      {card.title}
                    </h3>
                  </div>

                  <p className="mt-4 text-[14px] leading-[20px] font-normal text-[#667085]">
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. BOTTOM CREATE INVOICES CTA BANNER */}
      <section
        id="create-invoices-cta"
        className="scroll-mt-24 mt-12 sm:mt-16 lg:mt-16 xl:mt-[clamp(64px,9.5vh,128px)] bg-[#2563eb] overflow-hidden"
      >
        <div className={HOME_CONTAINER}>
          <div
            data-gsap="stagger-group"
            className="py-12 sm:py-16 xl:py-[76px] max-w-[808px] mx-auto text-center flex flex-col items-center"
          >
            <h2
              data-gsap="stagger-item"
              className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-white"
            >
              Create GST or Non-GST Invoices in Seconds
            </h2>

            <p
              data-gsap="stagger-item"
              className="mt-3 sm:mt-4 text-[14px] leading-[22px] sm:text-[16px] sm:leading-[25px] xl:text-[18px] xl:leading-[28px] font-medium text-white/90 max-w-[600px]"
            >
              Follow these simple steps to generate professional invoices
              effortlessly.
            </p>

            <button
              data-gsap="stagger-item"
              type="button"
              onClick={onOpenDownload}
              className="mt-6 sm:mt-8 w-full sm:w-auto sm:min-w-[240px] xl:min-w-[260px] h-[46px] sm:h-[48px] px-7 rounded-[8px] bg-white text-[15px] sm:text-[16px] font-semibold leading-[24px] flex items-center justify-center shadow-xs hover:bg-white/95 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.18)] active:scale-[0.99] transition-all duration-200 cursor-pointer"
            >
              <span className="text-[#2563eb]">
                Download MyOwnBillBook
              </span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
