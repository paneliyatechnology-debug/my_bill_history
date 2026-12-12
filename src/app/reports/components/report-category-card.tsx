"use client";

import React from "react";
import {
  ChevronRight,
  Layers,
  Package,
  Percent,
  Receipt,
  ShoppingCart,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import {
  DirectoryReportEntry,
  ReportCategoryConfig,
  ReportIconKey,
} from "./reports-directory-data";

export function ReportGlyph({
  icon,
  className = "w-4 h-4",
  color,
}: {
  icon: ReportIconKey;
  className?: string;
  color?: string;
}) {
  const style = color ? { color } : undefined;
  switch (icon) {
    case "receipt":
      return <Receipt className={className} style={style} strokeWidth={1.85} />;
    case "shopping-cart":
      return <ShoppingCart className={className} style={style} strokeWidth={1.85} />;
    case "box":
      return <Package className={className} style={style} strokeWidth={1.85} />;
    case "users":
      return <Users className={className} style={style} strokeWidth={1.85} />;
    case "tag":
      return <Tag className={className} style={style} strokeWidth={1.85} />;
    case "layers":
      return <Layers className={className} style={style} strokeWidth={1.85} />;
    case "percent":
      return <Percent className={className} style={style} strokeWidth={1.85} />;
    case "sparkles":
      return <Sparkles className={className} style={style} strokeWidth={1.85} />;
  }
}

interface ReportCategoryCardProps {
  category: ReportCategoryConfig;
  lang?: string;
  onOpenReport: (entry: DirectoryReportEntry) => void;
}

export function ReportCategoryCard({
  category,
  lang = "en",
  onOpenReport,
}: ReportCategoryCardProps) {
  return (
    <section
      aria-label={category.title}
      className="bg-white border border-[#E7ECF4] rounded-[16px] shadow-[0_2px_8px_rgba(30,60,100,0.04)] overflow-hidden flex flex-col"
    >
      {/* Pastel Category Header */}
      <div
        className="min-h-[45px] px-4 py-2.5 flex items-center gap-2.5 border-b border-[#EDF0F5]"
        style={{ backgroundColor: category.background }}
      >
        <span className="shrink-0 flex items-center justify-center">
          <ReportGlyph icon={category.icon} color={category.color} className="w-[17px] h-[17px]" />
        </span>
        <h3 className="text-[16px] font-medium text-[#101828] leading-snug truncate">
          {lang === "gu" ? category.titleGu : category.title}
        </h3>
      </div>

      {/* Report Rows */}
      <div className="divide-y divide-[#EDF0F5] bg-white">
        {category.reports.map((report) => (
          <button
            key={report.id}
            type="button"
            onClick={() => onOpenReport(report)}
            className="w-full min-h-[38px] px-4 py-2 flex items-center justify-between gap-2 text-left text-[14px] font-normal text-[#172B4D] hover:bg-[#F5F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1673F9] transition-colors cursor-pointer group"
          >
            <span className="truncate group-hover:text-[#1673F9] transition-colors">
              {lang === "gu" ? report.nameGu : report.name}
            </span>
            <ChevronRight
              className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1673F9] group-hover:translate-x-0.5 transition-all shrink-0"
              strokeWidth={1.85}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
