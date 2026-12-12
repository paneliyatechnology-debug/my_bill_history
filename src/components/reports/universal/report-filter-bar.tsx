"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, CheckCircle2, ChevronDown, Search, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { formatReportShortDate } from "./universal-report-tokens";

export const REPORT_DATE_PRESETS = [
  { value: "This FY", label: "This Financial Year", labelGu: "ચાલુ નાણાકીય વર્ષ" },
  { value: "Last FY", label: "Previous Financial Year", labelGu: "ગત નાણાકીય વર્ષ" },
  { value: "Today", label: "Today", labelGu: "આજ" },
  { value: "Yesterday", label: "Yesterday", labelGu: "ગઈકાલ" },
  { value: "This Week", label: "This Week", labelGu: "આ અઠવાડિયું" },
  { value: "This Month", label: "This Month", labelGu: "આ મહિનો" },
  { value: "Last Month", label: "Last Month", labelGu: "ગત મહિનો" },
  { value: "Last 30 Days", label: "Last 30 Days", labelGu: "છેલ્લા ૩૦ દિવસ" },
  { value: "This Quarter", label: "This Quarter", labelGu: "આ ત્રિમાસિક" },
  { value: "Custom", label: "Custom Range", labelGu: "કસ્ટમ તારીખ" },
];

export interface ReportFilterBarProps {
  lang?: string;
  selectedPreset: string;
  onSelectPreset: (preset: string) => void;
  startDate: string;
  endDate: string;
  onChangeStartDate: (val: string) => void;
  onChangeEndDate: (val: string) => void;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}

export function ReportFilterBar({
  lang = "en",
  selectedPreset,
  onSelectPreset,
  startDate,
  endDate,
  onChangeStartDate,
  onChangeEndDate,
  showSearch = true,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  children,
}: ReportFilterBarProps) {
  const { financialYears, currentFY, switchFinancialYear } = useAuth();
  const [isPresetOpen, setIsPresetOpen] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(startDate);
  const [draftTo, setDraftTo] = useState(endDate);
  const [isSwitchingFy, setIsSwitchingFy] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftFrom(startDate);
    setDraftTo(endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsPresetOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsPresetOpen(false);
        setIsCustomOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const currentPresetLabel = useMemo(() => {
    const found = REPORT_DATE_PRESETS.find((p) => p.value === selectedPreset);
    if (!found) return lang === "gu" ? "ચાલુ નાણાકીય વર્ષ" : "This Financial Year";
    return lang === "gu" ? found.labelGu : found.label;
  }, [selectedPreset, lang]);

  const dateRangeLabel = useMemo(() => {
    if (!startDate && !endDate) return "Select Date Range";
    return `${formatReportShortDate(startDate)} - ${formatReportShortDate(endDate)}`;
  }, [startDate, endDate]);

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftFrom || !draftTo) return;
    onSelectPreset("Custom");
    onChangeStartDate(draftFrom);
    onChangeEndDate(draftTo);
    setIsCustomOpen(false);
  };

  const handleFySwitch = async (fyId: string) => {
    if (fyId === currentFY?.id) {
      onSelectPreset("This FY");
      setIsPresetOpen(false);
      return;
    }
    setIsSwitchingFy(true);
    try {
      await switchFinancialYear(fyId);
      onSelectPreset("This FY");
      setIsPresetOpen(false);
    } finally {
      setIsSwitchingFy(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-[#DCE3EC] rounded-[10px] p-2.5 sm:p-3 shadow-[0_1px_3px_rgba(30,50,80,0.035)] print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5 flex-wrap">
          {/* 1. Financial Period / Year Dropdown */}
          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsPresetOpen((p) => !p)}
              aria-haspopup="listbox"
              aria-expanded={isPresetOpen}
              className="w-full sm:w-auto h-[40px] px-3 bg-white border border-[#DCE3EC] hover:border-[#B8C5D6] rounded-[8px] flex items-center justify-between gap-2 text-[13px] font-medium text-[#243247] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB]"
            >
              <span className="flex items-center gap-2 truncate">
                <Calendar className="w-4 h-4 text-[#66758A] shrink-0" strokeWidth={1.8} />
                <span className="truncate">{currentPresetLabel}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#8A96A8] shrink-0" />
            </button>

            {isPresetOpen && (
              <div
                role="listbox"
                aria-label="Financial Period"
                className="absolute left-0 mt-1.5 w-64 bg-white border border-[#DCE3EC] rounded-[10px] shadow-[0_6px_20px_rgba(30,50,80,0.1)] z-40 py-1.5 divide-y divide-[#E0E6ED]"
              >
                <div className="py-1 max-h-64 overflow-y-auto">
                  {REPORT_DATE_PRESETS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (opt.value === "Custom") {
                          setIsPresetOpen(false);
                          setIsCustomOpen(true);
                        } else {
                          onSelectPreset(opt.value);
                          setIsPresetOpen(false);
                        }
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                        selectedPreset === opt.value
                          ? "bg-[#EAF2FA] text-[#397DBB] font-medium"
                          : "text-[#243247] hover:bg-[#F6F8FB]"
                      }`}
                    >
                      <span>{lang === "gu" ? opt.labelGu : opt.label}</span>
                      {selectedPreset === opt.value && (
                        <CheckCircle2 className="w-4 h-4 text-[#397DBB] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                {financialYears.length > 0 && (
                  <div className="py-1.5 px-2">
                    <p className="px-2 pb-1 text-[11px] font-medium text-[#66758A] uppercase tracking-wider">
                      {lang === "gu" ? "નાણાકીય વર્ષ" : "Financial Year"}
                    </p>
                    {financialYears.map((fy) => {
                      const isCurrent = fy.id === currentFY?.id;
                      return (
                        <button
                          key={fy.id}
                          type="button"
                          disabled={isSwitchingFy}
                          onClick={() => handleFySwitch(fy.id)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                            isCurrent
                              ? "bg-[#EAF2FA] text-[#397DBB] font-medium"
                              : "text-[#243247] hover:bg-[#F6F8FB]"
                          }`}
                        >
                          <span>{fy.name}</span>
                          {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-[#397DBB]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Date Range Selector Pill */}
          <button
            type="button"
            onClick={() => setIsCustomOpen(true)}
            title={lang === "gu" ? "તારીખ બદલો" : "Change Date Range"}
            className="w-full sm:w-auto h-[40px] px-3 bg-white border border-[#DCE3EC] hover:border-[#B8C5D6] rounded-[8px] flex items-center gap-2 text-[13px] font-medium text-[#243247] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397DBB]"
          >
            <Calendar className="w-4 h-4 text-[#66758A] shrink-0" strokeWidth={1.8} />
            <span className="tabular-nums whitespace-nowrap">{dateRangeLabel}</span>
          </button>

          {/* 3. Report-specific Search Input */}
          {showSearch && onSearchChange && (
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-[#8A96A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full h-[40px] pl-9 pr-8 bg-white border border-[#DCE3EC] rounded-[8px] text-[13px] font-normal text-[#243247] placeholder:text-[#8A96A8] focus:outline-none focus:border-[#397DBB] focus:ring-2 focus:ring-[#397DBB]/15 transition-all"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#8A96A8] hover:text-[#243247] hover:bg-[#F6F8FB] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* 4. Report-specific Filter Controls Slot */}
          {children && (
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              {children}
            </div>
          )}
        </div>
      </div>

      {/* Custom Date Range Modal */}
      {isCustomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Custom Date Range"
          onClick={() => setIsCustomOpen(false)}
        >
          <form
            onSubmit={handleApplyCustom}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#DCE3EC] rounded-[10px] shadow-xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E0E6ED]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#397DBB]" />
                <h3 className="text-[16px] font-medium text-[#243247]">
                  {lang === "gu" ? "કસ્ટમ તારીખ પસંદ કરો" : "Select Date Range"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomOpen(false)}
                aria-label="Close"
                className="p-1 rounded-[6px] text-[#66758A] hover:text-[#243247] hover:bg-[#F6F8FB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-medium text-[#66758A] mb-1.5">
                  {lang === "gu" ? "શરૂઆતની તારીખ" : "From Date"}
                </label>
                <CustomDatePicker
                  value={draftFrom}
                  onChange={(val) => setDraftFrom(val || "")}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#66758A] mb-1.5">
                  {lang === "gu" ? "અંતિમ તારીખ" : "To Date"}
                </label>
                <CustomDatePicker
                  value={draftTo}
                  onChange={(val) => setDraftTo(val || "")}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E0E6ED]">
              <button
                type="button"
                onClick={() => setIsCustomOpen(false)}
                className="h-[38px] px-4 rounded-[8px] border border-[#DCE3EC] bg-white text-[13px] font-medium text-[#43536A] hover:bg-[#F6F8FB] cursor-pointer"
              >
                {lang === "gu" ? "રદ કરો" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={!draftFrom || !draftTo}
                className="h-[38px] px-4 rounded-[8px] bg-[#397DBB] hover:bg-[#286BA9] disabled:opacity-50 text-white text-[13px] font-medium cursor-pointer transition-colors"
              >
                {lang === "gu" ? "લાગુ કરો" : "Apply Range"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
