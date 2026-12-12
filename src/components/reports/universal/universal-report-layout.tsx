"use client";

import React from "react";
import {
  UniversalReportHeader,
  UniversalReportHeaderProps,
} from "./universal-report-header";
import { ReportFilterBar, ReportFilterBarProps } from "./report-filter-bar";
import { ReportSummaryCards, ReportSummaryMetric } from "./report-summary-cards";
import { ReportActionToolbarProps } from "./report-action-toolbar";

export interface UniversalReportLayoutProps {
  header: UniversalReportHeaderProps;
  filters?: ReportFilterBarProps;
  summaryMetrics?: ReportSummaryMetric[];
  actions?: ReportActionToolbarProps;
  subNavigation?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function UniversalReportLayout({
  header,
  filters,
  summaryMetrics,
  actions,
  subNavigation,
  children,
  className = "",
}: UniversalReportLayoutProps) {
  return (
    <div
      className={`universal-report-scope font-sans bg-[#F7F9FC] rounded-[12px] p-2.5 sm:p-3 space-y-[14px] w-full min-w-0 max-w-full ${className}`}
    >
      <UniversalReportHeader {...header} actions={header.actions ?? actions} />

      {subNavigation}

      {filters && <ReportFilterBar {...filters} />}

      {summaryMetrics && summaryMetrics.length > 0 && (
        <ReportSummaryCards metrics={summaryMetrics} />
      )}

      <div className="w-full min-w-0 max-w-full space-y-[14px]">{children}</div>
    </div>
  );
}
