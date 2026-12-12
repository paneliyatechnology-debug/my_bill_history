"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface ReportBreadcrumbProps {
  reportTitle: string;
  onRootClick?: () => void;
  rootHref?: string;
  rootLabel?: string;
}

export function ReportBreadcrumb({
  reportTitle,
  onRootClick,
  rootHref = "/reports",
  rootLabel = "Reports",
}: ReportBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-[12px] font-normal text-[#66758A] leading-none"
    >
      {onRootClick ? (
        <button
          type="button"
          onClick={onRootClick}
          className="text-[#397DBB] hover:text-[#286BA9] hover:underline transition-colors cursor-pointer font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB] rounded"
        >
          {rootLabel}
        </button>
      ) : (
        <Link
          href={rootHref}
          className="text-[#397DBB] hover:text-[#286BA9] hover:underline transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB] rounded"
        >
          {rootLabel}
        </Link>
      )}
      <ChevronRight className="w-3.5 h-3.5 text-[#8A96A8] shrink-0" />
      <span className="text-[#66758A] truncate">{reportTitle}</span>
    </nav>
  );
}
