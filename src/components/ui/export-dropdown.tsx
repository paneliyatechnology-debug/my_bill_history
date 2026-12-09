"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  ExportColumn,
  ExportMetadata,
  ExportFormat,
} from "../../lib/export/export-types";
import { executeExport } from "../../lib/export/export-engine";
import { Check, AlertTriangle, X, FileSpreadsheet, FileText, File } from "lucide-react";

export interface ExportDropdownProps {
  /** If providing data directly to the dropdown */
  columns?: ExportColumn[];
  data?: any[];
  metadata?: ExportMetadata;

  /** Or custom export handler for specialized views */
  onExport?: (format: ExportFormat) => Promise<void> | void;

  /** Selection status */
  selectedCount?: number;
  totalCount?: number;

  /** UI Customization */
  lang?: "en" | "gu" | string;
  className?: string;
  disabled?: boolean;
  themeColor?: "saffron" | "purple";
  buttonVariant?: "default" | "outline" | "compact";
  align?: "left" | "right" | "auto";
}

export function ExportDropdown({
  columns,
  data,
  metadata,
  onExport,
  selectedCount = 0,
  totalCount,
  lang = "en",
  className = "",
  disabled = false,
  themeColor = "saffron",
  buttonVariant = "default",
  align = "auto",
}: ExportDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleExport = async (format: ExportFormat) => {
    if (isExporting || disabled) return;

    setIsOpen(false);
    setIsExporting(true);
    setExportingFormat(format);
    setToastMessage(null);

    const formatLabels: Record<ExportFormat, string> = {
      xlsx: "Excel (.xlsx)",
      csv: "CSV (.csv)",
      pdf: "PDF (.pdf)",
    };

    try {
      if (onExport) {
        await onExport(format);
      } else if (columns && data && metadata) {
        await executeExport(format, columns, data, metadata);
      } else {
        throw new Error("No export handler or dataset configured for this screen.");
      }

      setToastMessage({
        type: "success",
        text:
          lang === "gu"
            ? `${formatLabels[format]} ફાઇલ સફળતાપૂર્વક ડાઉનલોડ થઈ ગઈ છે!`
            : `${formatLabels[format]} exported successfully!`,
      });
    } catch (err: any) {
      console.error("Export error:", err);
      setToastMessage({
        type: "error",
        text:
          err.message ||
          (lang === "gu"
            ? `${formatLabels[format]} એક્સપોર્ટ કરવામાં ભૂલ આવી.`
            : `Failed to export ${formatLabels[format]}.`),
      });
    } finally {
      setIsExporting(false);
      setExportingFormat(null);
    }
  };

  const isSaffron = themeColor === "saffron";

  const buttonClasses = {
    default:
      "h-10 px-3.5 bg-white hover:bg-[#F8FBFF] text-[#182230] border border-[#E2E8F0] rounded-xl text-[13px] font-normal transition-colors hover:border-[#1677E8] shadow-2xs",
    outline:
      "h-10 px-3.5 bg-white hover:bg-[#F8FBFF] text-[#182230] border border-[#E2E8F0] rounded-xl text-[13px] font-normal transition-colors hover:border-[#1677E8] shadow-2xs",
    compact:
      "h-9 px-3 bg-white hover:bg-[#F8FBFF] text-[#182230] border border-[#E2E8F0] rounded-[10px] text-[13px] font-medium transition-colors hover:border-[#1677E8]",
  }[buttonVariant];

  const countBadge =
    selectedCount > 0 ? (
      <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#EFF6FF] text-[#0F172A]">
        {selectedCount}
      </span>
    ) : null;

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold animate-slideUp ${
            toastMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {toastMessage.type === "success" ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Export ▾ Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={disabled || isExporting}
        className={`flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${buttonClasses}`}
        title={lang === "gu" ? "ડેટા એક્સપોર્ટ કરો" : "Export data"}
      >
        {isExporting ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-[#1677E8] border-t-transparent rounded-full animate-spin shrink-0" />
            <span>
              {lang === "gu"
                ? `${exportingFormat?.toUpperCase()}...`
                : `Exporting ${exportingFormat?.toUpperCase()}...`}
            </span>
          </>
        ) : (
          <>
            <svg
              className="w-3.5 h-3.5 text-slate-500 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>{lang === "gu" ? "એક્સપોર્ટ" : "Export"}</span>
            {countBadge}
            <svg
              className={`w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0 ${
                isOpen ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute ${
            align === "left"
              ? "left-0"
              : align === "right"
              ? "right-0"
              : "left-0 sm:left-auto sm:right-0"
          } mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-40 animate-fadeIn overflow-hidden`}
        >
          {/* Header Info */}
          <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            {selectedCount > 0 ? (
              <span className="text-slate-800 font-semibold">
                {lang === "gu"
                  ? `માત્ર પસંદ કરેલ ${selectedCount} રેકોર્ડ્સ એક્સપોર્ટ થશે`
                  : `Exporting ${selectedCount} selected row${selectedCount === 1 ? "" : "s"}`}
              </span>
            ) : totalCount !== undefined ? (
              <span>
                {lang === "gu"
                  ? `તમામ ${totalCount} ફિલ્ટર કરેલા રેકોર્ડ્સ`
                  : `Exporting all ${totalCount} filtered record${totalCount === 1 ? "" : "s"}`}
              </span>
            ) : (
              <span>{lang === "gu" ? "ફોર્મેટ પસંદ કરો" : "Choose export format"}</span>
            )}
          </div>

          {/* Format Options */}
          <div className="p-1.5 space-y-1">
            {/* 1. Excel (.xlsx) */}
            <button
              type="button"
              onClick={() => handleExport("xlsx")}
              className="w-full text-left px-2.5 py-2.5 rounded-xl text-[13px] text-slate-700 hover:bg-emerald-50/80 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-emerald-100/90 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-[13px] leading-tight text-slate-800 group-hover:text-emerald-900">
                    {lang === "gu" ? "એક્સેલ પત્રક (Excel)" : "Excel Workbook"}
                  </p>
                  <p className="text-[11px] leading-tight text-slate-400 group-hover:text-emerald-700 mt-0.5 truncate">
                    {lang === "gu" ? "સંપૂર્ણ ગાણિતિક ફોર્મ્યુલા સપોર્ટ" : "Spreadsheet with numeric cells"}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 group-hover:bg-emerald-100 text-[10px] tabular-nums text-slate-500 group-hover:text-emerald-700 font-semibold shrink-0">
                .xlsx
              </span>
            </button>

            {/* 2. CSV (.csv) */}
            <button
              type="button"
              onClick={() => handleExport("csv")}
              className="w-full text-left px-2.5 py-2.5 rounded-xl text-[13px] text-slate-700 hover:bg-sky-50/80 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-sky-100/90 text-sky-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-[13px] leading-tight text-slate-800 group-hover:text-sky-900">
                    {lang === "gu" ? "સીએસવી ફાઇલ (CSV)" : "CSV File"}
                  </p>
                  <p className="text-[11px] leading-tight text-slate-400 group-hover:text-sky-700 mt-0.5 truncate">
                    {lang === "gu" ? "યુનિકોડ UTF-8 ગુજરતી સપોર્ટ" : "UTF-8 BOM tabular data"}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 group-hover:bg-sky-100 text-[10px] tabular-nums text-slate-500 group-hover:text-sky-700 font-semibold shrink-0">
                .csv
              </span>
            </button>

            {/* 3. PDF (.pdf) */}
            <button
              type="button"
              onClick={() => handleExport("pdf")}
              className="w-full text-left px-2.5 py-2.5 rounded-xl text-[13px] text-slate-700 hover:bg-rose-50/80 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-rose-100/90 text-rose-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <File className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-[13px] leading-tight text-slate-800 group-hover:text-rose-900">
                    {lang === "gu" ? "પીડીએફ દસ્તાવેજ (PDF)" : "PDF Document"}
                  </p>
                  <p className="text-[11px] leading-tight text-slate-400 group-hover:text-rose-700 mt-0.5 truncate">
                    {lang === "gu" ? "પ્રિન્ટિંગ & ઓડિટ રેકોર્ડ" : "Clean printable report"}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 group-hover:bg-rose-100 text-[10px] tabular-nums text-slate-500 group-hover:text-rose-700 font-semibold shrink-0">
                .pdf
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
