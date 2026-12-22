"use client";

import React from "react";
import { FileText, IndianRupee, Layers, Package, Percent, TrendingUp, Users } from "lucide-react";

export type SummaryTone = "blue" | "green" | "purple" | "amber" | "rose" | "neutral";

export interface ReportSummaryMetric {
  id: string;
  label: string;
  value: string | number;
  tone?: SummaryTone;
  icon?: React.ReactNode;
  subtext?: string;
}

const TONE_MAP: Record<
  SummaryTone,
  {
    cardBg: string;
    iconBg: string;
    iconColor: string;
    valueColor: string;
  }
> = {
  blue: {
    cardBg: "bg-[#F5F9FF]",
    iconBg: "bg-[#EAF2FA] border border-[#D8E7F6]",
    iconColor: "text-[#397DBB]",
    valueColor: "text-[#243247]",
  },
  green: {
    cardBg: "bg-[#F4FBF7]",
    iconBg: "bg-[#EAF6F0] border border-[#D4EDE0]",
    iconColor: "text-[#27966A]",
    valueColor: "text-[#243247]",
  },
  purple: {
    cardBg: "bg-[#F8F6FF]",
    iconBg: "bg-[#F2EAFF] border border-[#E4D7FB]",
    iconColor: "text-[#7A56C2]",
    valueColor: "text-[#243247]",
  },
  amber: {
    cardBg: "bg-[#FFFBF4]",
    iconBg: "bg-[#FFF5E5] border border-[#F5E3C2]",
    iconColor: "text-[#C58A32]",
    valueColor: "text-[#243247]",
  },
  rose: {
    cardBg: "bg-[#FFF7F7]",
    iconBg: "bg-[#FCEEEE] border border-[#F5D6D6]",
    iconColor: "text-[#C75B5B]",
    valueColor: "text-[#C75B5B]",
  },
  neutral: {
    cardBg: "bg-white",
    iconBg: "bg-[#F1F4F8] border border-[#DCE3EC]",
    iconColor: "text-[#43536A]",
    valueColor: "text-[#243247]",
  },
};

function defaultIconForIndex(idx: number) {
  switch (idx % 6) {
    case 0:
      return <FileText className="w-4 h-4" strokeWidth={1.8} />;
    case 1:
      return <IndianRupee className="w-4 h-4" strokeWidth={1.8} />;
    case 2:
      return <Layers className="w-4 h-4" strokeWidth={1.8} />;
    case 3:
      return <TrendingUp className="w-4 h-4" strokeWidth={1.8} />;
    case 4:
      return <Package className="w-4 h-4" strokeWidth={1.8} />;
    case 5:
      return <Users className="w-4 h-4" strokeWidth={1.8} />;
    default:
      return <Percent className="w-4 h-4" strokeWidth={1.8} />;
  }
}

export function ReportSummaryCards({
  metrics,
  className = "",
}: {
  metrics: ReportSummaryMetric[];
  className?: string;
}) {
  if (!metrics || metrics.length === 0) return null;

  const gridColsClass =
    metrics.length === 1
      ? "grid-cols-1 max-w-sm"
      : metrics.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : metrics.length === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : metrics.length === 5
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            : "grid-cols-2 lg:grid-cols-4";

  return (
    <section
      aria-label="Report summary"
      className={`grid ${gridColsClass} gap-3.5 min-w-0 ${className}`}
    >
      {metrics.map((metric, idx) => {
        const tone = TONE_MAP[metric.tone || "neutral"];
        return (
          <div
            key={metric.id}
            className={`${tone.cardBg} border border-[#E1E7EF] rounded-[10px] p-3 shadow-[0_1px_3px_rgba(30,50,80,0.035)] flex items-center gap-3 min-w-0 transition-shadow hover:shadow-[0_2px_6px_rgba(30,50,80,0.06)]`}
          >
            <div
              className={`w-10 h-10 rounded-[10px] ${tone.iconBg} ${tone.iconColor} flex items-center justify-center shrink-0`}
            >
              {metric.icon || defaultIconForIndex(idx)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-normal text-[#66758A] truncate">
                {metric.label}
              </p>
              <p
                className={`text-[18px] sm:text-[20px] font-medium ${tone.valueColor} tabular-nums leading-tight mt-0.5 truncate`}
              >
                {metric.value}
              </p>
              {metric.subtext && (
                <p className="text-[11px] font-normal text-[#8A96A8] mt-0.5 truncate">
                  {metric.subtext}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
