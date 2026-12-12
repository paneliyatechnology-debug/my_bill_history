"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Search,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import {
  DirectoryReportEntry,
  QUICK_REPORTS,
  REPORT_CATEGORIES,
} from "./reports-directory-data";
import { ReportCategoryCard, ReportGlyph } from "./report-category-card";

export interface ReportItem {
  id: string;
  tabId: string;
  name: string;
  nameGu: string;
  categories: string[];
  tags: string[];
  description: string;
  iconBg: string;
  iconColor: string;
  iconType: string;
}

export const ALL_REPORTS: ReportItem[] = REPORT_CATEGORIES.flatMap((cat) =>
  cat.reports.map((r) => ({
    id: r.id,
    tabId: r.tabId || r.id,
    name: r.name,
    nameGu: r.nameGu,
    categories: [cat.id],
    tags: r.keywords,
    description: r.name,
    iconBg: "",
    iconColor: "",
    iconType: cat.icon,
  }))
);

const DATE_PRESET_OPTIONS = [
  { value: "This FY", label: "This Financial Year", labelGu: "ચાલુ નાણાકીય વર્ષ" },
  { value: "Last FY", label: "Previous Financial Year", labelGu: "ગત નાણાકીય વર્ષ" },
  { value: "This Month", label: "This Month", labelGu: "આ મહિનો" },
  { value: "Last Month", label: "Last Month", labelGu: "ગત મહિનો" },
  { value: "This Quarter", label: "This Quarter", labelGu: "આ ત્રિમાસિક" },
  { value: "This Week", label: "This Week", labelGu: "આ અઠવાડિયું" },
  { value: "Today", label: "Today", labelGu: "આજ" },
  { value: "Yesterday", label: "Yesterday", labelGu: "ગઈકાલ" },
  { value: "Custom", label: "Custom Range", labelGu: "કસ્ટમ તારીખ" },
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatShortMonthDate(dateStr?: string): string {
  if (!dateStr) return "—";
  const clean = dateStr.split("T")[0];
  const parts = clean.split("-");
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  const monthLabel = SHORT_MONTHS[monthIdx] || m;
  return `${d.padStart(2, "0")} ${monthLabel} ${y}`;
}

function ReportsHeaderIllustration() {
  return (
    <div
      className="hidden sm:flex items-center justify-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        width="172"
        height="92"
        viewBox="0 0 172 92"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[150px] lg:w-[172px] h-auto"
      >
        <ellipse cx="96" cy="52" rx="68" ry="38" fill="#E6F0FF" />
        {/* Back document sheet */}
        <rect
          x="84"
          y="10"
          width="58"
          height="68"
          rx="10"
          fill="#FFFFFF"
          stroke="#D7E5FA"
          strokeWidth="1.5"
        />
        <rect x="94" y="22" width="32" height="5" rx="2.5" fill="#CFE2FF" />
        <rect x="94" y="33" width="38" height="4" rx="2" fill="#E5EFFD" />
        <rect x="94" y="42" width="26" height="4" rx="2" fill="#E5EFFD" />
        <rect x="94" y="51" width="34" height="4" rx="2" fill="#E5EFFD" />

        {/* Front chart card */}
        <rect
          x="32"
          y="22"
          width="72"
          height="58"
          rx="10"
          fill="#FFFFFF"
          stroke="#D7E5FA"
          strokeWidth="1.5"
        />
        <rect x="42" y="32" width="28" height="5" rx="2.5" fill="#DCEAFF" />
        <rect x="44" y="54" width="9" height="16" rx="2.5" fill="#F59A16" fillOpacity="0.85" />
        <rect x="57" y="47" width="9" height="23" rx="2.5" fill="#1673F9" fillOpacity="0.85" />
        <rect x="70" y="51" width="9" height="19" rx="2.5" fill="#16B84E" fillOpacity="0.85" />
        <rect x="83" y="42" width="9" height="28" rx="2.5" fill="#639BFF" />

        {/* Verified badge */}
        <circle cx="134" cy="58" r="11" fill="#16B84E" />
        <path
          d="M129.5 58.2L132.5 61.2L138.8 54.8"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function ReportsOverview({
  lang = "en",
  onSelectReport,
  startDate = "",
  endDate = "",
  preset = "This FY",
  onPreset,
  onCustomRange,
  financialYear = "",
}: {
  lang?: string;
  onSelectReport: (tabId: string, extra?: Record<string, string>) => void;
  onOpenCaSharing?: () => void;
  startDate?: string;
  endDate?: string;
  preset?: string;
  onPreset?: (preset: string) => void;
  onCustomRange?: (from: string, to: string) => void;
  companyName?: string;
  financialYear?: string;
}) {
  const router = useRouter();
  const { financialYears, currentFY, switchFinancialYear } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [customFromDate, setCustomFromDate] = useState(startDate || "");
  const [customToDate, setCustomToDate] = useState(endDate || "");
  const [isSwitchingFy, setIsSwitchingFy] = useState(false);

  const periodDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCustomFromDate(startDate || "");
    setCustomToDate(endDate || "");
  }, [startDate, endDate]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        periodDropdownRef.current &&
        !periodDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPeriodDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsPeriodDropdownOpen(false);
        setShowCustomDateModal(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const currentPresetLabel = useMemo(() => {
    const match = DATE_PRESET_OPTIONS.find((opt) => opt.value === preset);
    if (!match) return lang === "gu" ? "ચાલુ નાણાકીય વર્ષ" : "This Financial Year";
    return lang === "gu" ? match.labelGu : match.label;
  }, [preset, lang]);

  const dateRangeDisplay = useMemo(() => {
    if (!startDate && !endDate) return "—";
    return `${formatShortMonthDate(startDate)} - ${formatShortMonthDate(endDate)}`;
  }, [startDate, endDate]);

  const handleOpenEntry = (entry: DirectoryReportEntry) => {
    if (entry.href) {
      router.push(entry.href);
      return;
    }
    if (entry.tabId) {
      onSelectReport(entry.tabId);
    }
  };

  const handleApplyCustomDates = (e: React.FormEvent) => {
    e.preventDefault();
    if (customFromDate && customToDate) {
      onCustomRange?.(customFromDate, customToDate);
      setShowCustomDateModal(false);
      setIsPeriodDropdownOpen(false);
    }
  };

  const handleSwitchFy = async (fyId: string) => {
    if (fyId === currentFY?.id) {
      onPreset?.("This FY");
      setIsPeriodDropdownOpen(false);
      return;
    }
    setIsSwitchingFy(true);
    try {
      await switchFinancialYear(fyId);
      onPreset?.("This FY");
      setIsPeriodDropdownOpen(false);
    } finally {
      setIsSwitchingFy(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredQuickReports = useMemo(() => {
    if (!normalizedQuery) return QUICK_REPORTS;
    return QUICK_REPORTS.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.titleGu.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.keywords.some((k) => k.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return REPORT_CATEGORIES;
    return REPORT_CATEGORIES.map((category) => {
      const categoryMatches =
        category.title.toLowerCase().includes(normalizedQuery) ||
        category.titleGu.toLowerCase().includes(normalizedQuery);
      if (categoryMatches) return category;

      const matchingReports = category.reports.filter(
        (rep) =>
          rep.name.toLowerCase().includes(normalizedQuery) ||
          rep.nameGu.toLowerCase().includes(normalizedQuery) ||
          rep.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
      );
      return { ...category, reports: matchingReports };
    }).filter((category) => category.reports.length > 0);
  }, [normalizedQuery]);

  const primaryCategories = useMemo(
    () => filteredCategories.slice(0, 3),
    [filteredCategories]
  );
  const secondaryCategories = useMemo(
    () => filteredCategories.slice(3),
    [filteredCategories]
  );

  return (
    <div className="w-full min-w-0 font-sans bg-white border border-[#E8EDF5] rounded-[16px] p-4 sm:p-[22px] space-y-6">
      {/* 1. Page Header Banner */}
      <header className="bg-[#F8FBFF] border border-[#E8EDF5] rounded-[16px] min-h-[115px] px-5 py-4 sm:px-6 flex items-center justify-between gap-4 overflow-hidden">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#E8F3FF] border border-[#D8E8FF] text-[#1673F9] flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <h1 className="text-[26px] sm:text-[34px] font-semibold text-[#101828] leading-[1.15] tracking-[-0.02em]">
              {lang === "gu" ? "અહેવાલો (Reports)" : "Reports"}
            </h1>
            <p className="text-[14px] font-normal text-[#344563] mt-1 leading-snug">
              {lang === "gu"
                ? "તમારા વ્યવસાયના તમામ રિપોર્ટ્સ એક જ જગ્યાએ જુઓ, પ્રિન્ટ કરો અને ડાઉનલોડ કરો."
                : "View, print and download all your business reports in one place."}
            </p>
          </div>
        </div>

        <ReportsHeaderIllustration />
      </header>

      {/* 2. Filters & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Financial Period / Financial Year Selector */}
          <div className="relative" ref={periodDropdownRef}>
            <button
              type="button"
              onClick={() => setIsPeriodDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isPeriodDropdownOpen}
              className="h-10 px-3.5 bg-white border border-[#E7ECF4] hover:border-[#C7D7F4] rounded-xl flex items-center gap-2 text-[14px] font-medium text-[#101828] transition-colors cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1673F9]"
            >
              <Calendar className="w-4 h-4 text-[#344563] shrink-0" strokeWidth={1.85} />
              <span>{currentPresetLabel}</span>
              <ChevronDown className="w-4 h-4 text-[#667085] shrink-0" />
            </button>

            {isPeriodDropdownOpen && (
              <div
                role="listbox"
                aria-label="Select financial period"
                className="absolute left-0 mt-2 w-64 bg-white border border-[#E7ECF4] rounded-xl shadow-[0_8px_24px_rgba(16,24,40,0.08)] z-40 py-1.5 divide-y divide-[#EDF0F5]"
              >
                <div className="py-1">
                  {DATE_PRESET_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        if (opt.value === "Custom") {
                          setIsPeriodDropdownOpen(false);
                          setShowCustomDateModal(true);
                        } else {
                          onPreset?.(opt.value);
                          setIsPeriodDropdownOpen(false);
                        }
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] font-normal flex items-center justify-between transition-colors cursor-pointer ${
                        preset === opt.value
                          ? "bg-[#E5F0FF] text-[#0969F5] font-medium"
                          : "text-[#172B4D] hover:bg-[#F5F8FC]"
                      }`}
                    >
                      <span>{lang === "gu" ? opt.labelGu : opt.label}</span>
                      {preset === opt.value && (
                        <CheckCircle2 className="w-4 h-4 text-[#1673F9] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                {financialYears.length > 0 && (
                  <div className="py-1.5 px-2">
                    <p className="px-2 pb-1 text-[11px] font-medium text-[#667085] uppercase tracking-wider">
                      {lang === "gu" ? "નાણાકીય વર્ષ બદલો" : "Financial Year"}
                    </p>
                    {financialYears.map((fy) => {
                      const isCurrent = fy.id === currentFY?.id;
                      return (
                        <button
                          key={fy.id}
                          type="button"
                          disabled={isSwitchingFy}
                          onClick={() => handleSwitchFy(fy.id)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                            isCurrent
                              ? "bg-[#E5F0FF] text-[#0969F5] font-medium"
                              : "text-[#172B4D] hover:bg-[#F5F8FC]"
                          }`}
                        >
                          <span>{fy.name || financialYear || "FY"}</span>
                          {isCurrent && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1673F9] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date Range Display & Picker Trigger */}
          <button
            type="button"
            onClick={() => setShowCustomDateModal(true)}
            title={lang === "gu" ? "તારીખ બદલો" : "Change report date range"}
            className="h-10 px-3.5 bg-white border border-[#E7ECF4] hover:border-[#C7D7F4] rounded-xl flex items-center gap-2 text-[14px] font-medium text-[#101828] transition-colors cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1673F9]"
          >
            <Calendar className="w-4 h-4 text-[#344563] shrink-0" strokeWidth={1.85} />
            <span className="tabular-nums whitespace-nowrap">{dateRangeDisplay}</span>
          </button>
        </div>

        {/* Search Input (35% width on desktop) */}
        <div className="relative w-full md:w-[35%] md:min-w-[260px]">
          <Search
            className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.85}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search reports"
            placeholder={
              lang === "gu"
                ? "રિપોર્ટ શોધો (દા.ત. Sales, GST, Party...)"
                : "Search report (e.g., Sales, GST, Party...)"
            }
            className="w-full h-10 bg-white border border-[#E7ECF4] rounded-xl pl-10 pr-9 text-[14px] font-normal text-[#101828] placeholder:text-[#667085] focus:outline-none focus:border-[#1673F9] focus:ring-2 focus:ring-[#1673F9]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#667085] hover:text-[#101828] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Quick Reports Section */}
      {filteredQuickReports.length > 0 && (
        <section aria-labelledby="quick-reports-heading" className="space-y-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap
                className="w-[18px] h-[18px] text-[#F59A16] fill-[#F59A16] shrink-0"
                strokeWidth={1.8}
              />
              <h2
                id="quick-reports-heading"
                className="text-[21px] font-medium text-[#101828] leading-snug"
              >
                {lang === "gu" ? "ઝડપી અહેવાલો (Quick Reports)" : "Quick Reports"}
              </h2>
            </div>
            <p className="text-[13px] font-normal text-[#667085] mt-0.5">
              {lang === "gu"
                ? "સૌથી વધુ વપરાતા અહેવાલો, માત્ર એક ક્લિકમાં."
                : "Most used reports, just one click away."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredQuickReports.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectReport(item.tabId)}
                className="bg-white border border-[#E7ECF4] hover:border-[#C7D7F4] hover:bg-[#F5F8FC]/60 rounded-[16px] p-3.5 shadow-[0_2px_8px_rgba(30,60,100,0.04)] flex items-center justify-between gap-3 text-left transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1673F9]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: item.background }}
                  >
                    <ReportGlyph icon={item.icon} color={item.color} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-medium text-[#101828] group-hover:text-[#1673F9] transition-colors truncate">
                      {lang === "gu" ? item.titleGu : item.title}
                    </p>
                    <p className="text-[13px] font-normal text-[#667085] truncate">
                      {lang === "gu" ? item.descriptionGu : item.description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  className="w-4 h-4 text-[#667085] group-hover:text-[#1673F9] group-hover:translate-x-0.5 transition-all shrink-0"
                  strokeWidth={1.85}
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. All Reports Category Grid */}
      <section aria-labelledby="all-reports-heading" className="space-y-3.5">
        <h2
          id="all-reports-heading"
          className="text-[21px] font-medium text-[#101828] leading-snug"
        >
          {lang === "gu" ? "તમામ અહેવાલો (All Reports)" : "All Reports"}
        </h2>

        {filteredCategories.length === 0 ? (
          <div className="bg-[#F8FBFF] border border-[#E8EDF5] rounded-[16px] py-14 px-4 text-center">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#E7ECF4] text-[#667085] flex items-center justify-center mx-auto mb-3">
              <Search className="w-5 h-5" />
            </div>
            <p className="text-[16px] font-medium text-[#101828]">
              {lang === "gu" ? "કોઈ રિપોર્ટ મળ્યો નથી" : "No matching reports found"}
            </p>
            <p className="text-[14px] font-normal text-[#667085] mt-1">
              {lang === "gu"
                ? "અલગ શબ્દ વડે શોધી જુઓ અથવા સર્ચ ક્લિયર કરો."
                : "Try searching with another keyword like Sales, GST, Stock, or Party."}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-4 h-9 px-4 bg-white border border-[#E7ECF4] hover:bg-[#F5F8FC] rounded-xl text-[13px] font-medium text-[#1673F9] transition-colors cursor-pointer"
            >
              {lang === "gu" ? "સર્ચ ક્લિયર કરો" : "Clear Search"}
            </button>
          </div>
        ) : normalizedQuery ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
            {filteredCategories.map((category) => (
              <ReportCategoryCard
                key={category.id}
                category={category}
                lang={lang}
                onOpenReport={handleOpenEntry}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Row 1: 3-column grid (Sales, Purchase, Inventory) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
              {primaryCategories.map((category) => (
                <ReportCategoryCard
                  key={category.id}
                  category={category}
                  lang={lang}
                  onOpenReport={handleOpenEntry}
                />
              ))}
            </div>

            {/* Row 2: 4-column grid on xl desktop, 2-column on tablet, 1-column on mobile */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
              {secondaryCategories.map((category) => (
                <ReportCategoryCard
                  key={category.id}
                  category={category}
                  lang={lang}
                  onOpenReport={handleOpenEntry}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Custom Date Range Modal */}
      {showCustomDateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Select Custom Date Range"
          onClick={() => setShowCustomDateModal(false)}
        >
          <form
            onSubmit={handleApplyCustomDates}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[16px] shadow-xl border border-[#E8EDF5] w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EDF0F5]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1673F9]" />
                <h3 className="text-[16px] font-medium text-[#101828]">
                  {lang === "gu" ? "તારીખની રેન્જ પસંદ કરો" : "Select Custom Date Range"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomDateModal(false)}
                aria-label="Close date range modal"
                className="text-[#667085] hover:text-[#101828] p-1 rounded-lg hover:bg-[#F5F8FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-medium text-[#344563] mb-1.5">
                  {lang === "gu" ? "શરૂઆતની તારીખ" : "From Date"}
                </label>
                <CustomDatePicker
                  value={customFromDate}
                  onChange={(val) => setCustomFromDate(val || "")}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#344563] mb-1.5">
                  {lang === "gu" ? "અંતિમ તારીખ" : "To Date"}
                </label>
                <CustomDatePicker
                  value={customToDate}
                  onChange={(val) => setCustomToDate(val || "")}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#EDF0F5]">
              <button
                type="button"
                onClick={() => setShowCustomDateModal(false)}
                className="h-9 px-4 rounded-xl border border-[#E7ECF4] text-[13px] font-medium text-[#344563] hover:bg-[#F5F8FC] cursor-pointer"
              >
                {lang === "gu" ? "રદ કરો" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={!customFromDate || !customToDate}
                className="h-9 px-4 rounded-xl bg-[#1673F9] hover:bg-[#0969F5] disabled:opacity-50 text-white text-[13px] font-medium cursor-pointer transition-colors"
              >
                {lang === "gu" ? "લાગુ કરો" : "Apply Range"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
