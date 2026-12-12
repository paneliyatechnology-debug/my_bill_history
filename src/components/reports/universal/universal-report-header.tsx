"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { ReportBreadcrumb } from "./report-breadcrumb";
import {
  ReportActionToolbar,
  ReportActionToolbarProps,
} from "./report-action-toolbar";

export interface UniversalReportHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backHref?: string;
  backLabel?: string;
  rootLabel?: string;
  rootHref?: string;
  showIllustration?: boolean;
  switcher?: {
    currentIndex: number;
    total: number;
    prevTitle?: string;
    nextTitle?: string;
    onPrev: () => void;
    onNext: () => void;
    lang?: string;
  };
  rightExtra?: React.ReactNode;
  actions?: ReportActionToolbarProps;
}

function SubtleReportIllustration() {
  return (
    <div
      className="hidden xl:flex items-center justify-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        width="136"
        height="72"
        viewBox="0 0 136 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[104px] h-auto"
      >
        <ellipse cx="76" cy="40" rx="54" ry="29" fill="#EAF2FA" />
        <rect
          x="44"
          y="7"
          width="54"
          height="58"
          rx="9"
          fill="#FFFFFF"
          stroke="#DCE3EC"
          strokeWidth="1.4"
        />
        <rect x="54" y="17" width="26" height="4.5" rx="2.25" fill="#CFE1F4" />
        <rect x="54" y="25" width="34" height="3.5" rx="1.75" fill="#E6EFF8" />
        <rect x="55" y="42" width="7" height="14" rx="2" fill="#E8B86B" />
        <rect x="65" y="36" width="7" height="20" rx="2" fill="#5283C1" />
        <rect x="75" y="39" width="7" height="17" rx="2" fill="#5DB28E" />
        <rect x="85" y="32" width="7" height="24" rx="2" fill="#397DBB" />
        <circle cx="101" cy="51" r="10.5" fill="#FFFFFF" stroke="#DCE3EC" strokeWidth="1.2" />
        <text
          x="101"
          y="55"
          textAnchor="middle"
          fill="#397DBB"
          fontSize="11"
          fontWeight="600"
          fontFamily="Inter, sans-serif"
        >
          ₹
        </text>
      </svg>
    </div>
  );
}

export function UniversalReportHeader({
  title,
  subtitle,
  onBack,
  backHref = "/reports",
  backLabel = "Back to Reports",
  rootLabel = "Reports",
  rootHref = "/reports",
  showIllustration = true,
  switcher,
  rightExtra,
  actions,
}: UniversalReportHeaderProps) {
  return (
    <header className="bg-[#F7F9FC] rounded-[10px] px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            title={backLabel}
            aria-label={backLabel}
            className="mt-1 sm:mt-0 w-9 h-9 rounded-[8px] bg-white border border-[#DCE3EC] hover:bg-[#F6F8FB] text-[#43536A] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.85} />
          </button>
        ) : (
          <Link
            href={backHref}
            title={backLabel}
            aria-label={backLabel}
            className="mt-1 sm:mt-0 w-9 h-9 rounded-[8px] bg-white border border-[#DCE3EC] hover:bg-[#F6F8FB] text-[#43536A] flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.85} />
          </Link>
        )}

        <div className="min-w-0 space-y-1">
          <ReportBreadcrumb
            reportTitle={title}
            onRootClick={onBack}
            rootHref={rootHref}
            rootLabel={rootLabel}
          />
          <h1 className="text-[22px] sm:text-[26px] font-medium text-[#243247] leading-[1.2] tracking-[-0.015em] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13px] font-normal text-[#66758A] truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 self-start lg:self-center shrink-0">
        <div className="flex flex-col items-start lg:items-end gap-2">
          {(switcher || rightExtra) && (
            <div className="flex flex-wrap items-center gap-2">
              {rightExtra}
              {switcher && (
                <div className="flex items-center gap-1 bg-white border border-[#DCE3EC] rounded-[8px] p-1 shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                  <button
                    type="button"
                    onClick={switcher.onPrev}
                    title={
                      switcher.prevTitle
                        ? `Previous: ${switcher.prevTitle} (Press ←)`
                        : "Previous Report"
                    }
                    className="h-7 px-2 rounded-[6px] text-[12px] font-medium text-[#43536A] hover:text-[#397DBB] hover:bg-[#EAF2FA]/60 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {switcher.lang === "gu" ? "પાછલું" : "Prev"}
                    </span>
                  </button>
                  <span className="text-[11px] font-medium text-[#66758A] px-1.5 tabular-nums border-x border-[#E0E6ED]">
                    {switcher.currentIndex + 1} / {switcher.total}
                  </span>
                  <button
                    type="button"
                    onClick={switcher.onNext}
                    title={
                      switcher.nextTitle
                        ? `Next: ${switcher.nextTitle} (Press →)`
                        : "Next Report"
                    }
                    className="h-7 px-2 rounded-[6px] text-[12px] font-medium text-[#43536A] hover:text-[#397DBB] hover:bg-[#EAF2FA]/60 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span className="hidden sm:inline">
                      {switcher.lang === "gu" ? "આગલું" : "Next"}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {actions && <ReportActionToolbar {...actions} compact />}
        </div>

        {showIllustration && <SubtleReportIllustration />}
      </div>
    </header>
  );
}
