"use client";

import React from "react";

export type ReportStatusTone =
  | "paid"
  | "issued"
  | "partially_paid"
  | "overdue"
  | "cancelled";

const STATUS_STYLES: Record<
  ReportStatusTone,
  { bg: string; color: string; dot: string }
> = {
  paid: { bg: "#EAF6F0", color: "#27966A", dot: "#27966A" },
  issued: { bg: "#EDF3FC", color: "#5283C1", dot: "#5283C1" },
  partially_paid: { bg: "#FFF5E5", color: "#B47B27", dot: "#C58A32" },
  overdue: { bg: "#FCEEEE", color: "#C75B5B", dot: "#C75B5B" },
  cancelled: { bg: "#F0F2F5", color: "#7B8492", dot: "#7B8492" },
};

function resolveStatusTone(status: string): ReportStatusTone {
  const s = status.toUpperCase();
  if (
    [
      "PAID",
      "ACTIVE",
      "COMPLETED",
      "VERIFIED",
      "RECEIVED",
      "BALANCED",
      "SUCCEEDED",
      "RECOVERED",
      "RECONCILED",
      "ACCEPTED",
      "CONVERTED",
    ].includes(s)
  ) {
    return "paid";
  }
  if (
    [
      "PARTIALLY_PAID",
      "PARTIAL",
      "PENDING",
      "DRAFT",
      "SYNCING",
      "PLANNED",
      "UNKNOWN",
      "OPEN",
      "OUT OF STOCK",
      "LOW STOCK",
    ].includes(s)
  ) {
    return "partially_paid";
  }
  if (
    [
      "OVERDUE",
      "UNPAID",
      "FAILED",
      "VALIDATION_FAILED",
      "REJECTED",
      "VARIANCE",
      "DAMAGE",
      "SHORTAGE",
    ].includes(s)
  ) {
    return "overdue";
  }
  if (["CANCELLED", "VOID", "INACTIVE", "REVERSED", "EXPIRED"].includes(s)) {
    return "cancelled";
  }
  return "issued";
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function ReportStatusBadge({
  status,
  tone,
  label,
}: {
  status?: string | null;
  tone?: ReportStatusTone;
  label?: string;
}) {
  if (!status && !label) return null;
  const resolvedTone = tone || resolveStatusTone(status || "");
  const palette = STATUS_STYLES[resolvedTone];
  const display = label || formatStatusLabel(status || "");

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap"
      style={{ backgroundColor: palette.bg, color: palette.color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: palette.dot }}
      />
      <span>{display}</span>
    </span>
  );
}
