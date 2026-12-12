"use client";

import React from "react";
import { Download, Mail, Printer, Share2 } from "lucide-react";

export interface ReportActionToolbarProps {
  onShareCa?: () => void;
  onEmailExcel?: () => void;
  onDownload?: () => void;
  downloadLabel?: string;
  isDownloading?: boolean;
  onPrint?: () => void;
  extraActions?: React.ReactNode;
  leftContent?: React.ReactNode;
  compact?: boolean;
}

export function ReportActionToolbar({
  onShareCa,
  onEmailExcel,
  onDownload,
  downloadLabel = "Download Excel",
  isDownloading = false,
  onPrint,
  extraActions,
  leftContent,
  compact = false,
}: ReportActionToolbarProps) {
  const hasButtons = Boolean(onShareCa || onEmailExcel || onDownload || onPrint || extraActions);
  if (!hasButtons && !leftContent) return null;

  const buttonClass = compact
    ? "h-[34px] px-2.5 bg-white border border-[#DCE3EC] hover:bg-[#F6F8FB] hover:border-[#CCD6E2] rounded-[8px] text-[12.5px] font-medium text-[#43536A] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-[0_1px_2px_rgba(30,50,80,0.03)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB] disabled:opacity-60 disabled:cursor-not-allowed"
    : "h-[38px] px-3 bg-white border border-[#DCE3EC] hover:bg-[#F6F8FB] hover:border-[#CCD6E2] rounded-[8px] text-[13px] font-medium text-[#43536A] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-[0_1px_2px_rgba(30,50,80,0.03)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB] disabled:opacity-60 disabled:cursor-not-allowed";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
      {leftContent && <div className="min-w-0">{leftContent}</div>}
      <div className="flex flex-wrap items-center justify-start lg:justify-end gap-1.5 sm:gap-2">
        {extraActions}
        {onShareCa && (
          <button type="button" onClick={onShareCa} className={buttonClass}>
            <Share2 className="w-3.5 h-3.5 text-[#397DBB]" strokeWidth={1.85} />
            <span>Share with CA</span>
          </button>
        )}
        {onEmailExcel && (
          <button type="button" onClick={onEmailExcel} className={buttonClass}>
            <Mail className="w-3.5 h-3.5 text-[#66758A]" strokeWidth={1.85} />
            <span>Email Excel</span>
          </button>
        )}
        {onDownload && (
          <button type="button" onClick={onDownload} disabled={isDownloading} className={buttonClass}>
            <Download className="w-3.5 h-3.5 text-[#66758A]" strokeWidth={1.85} />
            <span>{isDownloading ? "Exporting..." : downloadLabel}</span>
          </button>
        )}
        {onPrint && (
          <button type="button" onClick={onPrint} className={buttonClass}>
            <Printer className="w-3.5 h-3.5 text-[#66758A]" strokeWidth={1.85} />
            <span>Print PDF</span>
          </button>
        )}
      </div>
    </div>
  );
}
