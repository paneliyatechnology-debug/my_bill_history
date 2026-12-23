"use client";

import { formatDate } from "@/lib/date-utils";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/context/auth-context";

export interface DueInvoiceItem {
  id: string;
  type: "SALES_INVOICE" | "PURCHASE_INVOICE";
  invoiceNumber: string;
  partyId?: string;
  partyName: string;
  dueDate: string;
  daysRemaining: number;
  balanceAmount: number;
  invoiceDate?: string;
  hasExplicitDueDate?: boolean;
  urgencyStatus?: "OVERDUE" | "DUE_TODAY" | "DUE_SOON";
  partyPhone?: string;
  grandTotal?: number;
  paidAmount?: number;
  deepLink?: string;
  actionLink?: string;
  actionLabel?: string;
}

interface UpcomingDuesResponse {
  dues: DueInvoiceItem[];
  totalSalesDueAmount?: number;
  totalPurchaseDueAmount?: number;
  salesCount?: number;
  purchaseCount?: number;
  totalOverdueAmount: number;
  totalDueSoonAmount: number;
  totalDueAmount: number;
  count: number;
}

export function UpcomingDuesAlertCard() {
  const { tenantContext } = useAuth();
  const [data, setData] = useState<UpcomingDuesResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [daysFilter, setDaysFilter] = useState<number>(3);
  const [typeFilter, setTypeFilter] = useState<"ALL" | "SALES" | "PURCHASES">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchDues = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get<UpcomingDuesResponse>(
        "/dashboard/upcoming-dues",
        {
          days: daysFilter,
          type: "ALL",
        }
      );
      if (res && Array.isArray(res.dues)) {
        setData(res);
      }
    } catch (err) {
      console.error("[UpcomingDues] Failed to fetch dues:", err);
    } finally {
      setIsLoading(false);
    }
  }, [daysFilter]);

  useEffect(() => {
    if (!tenantContext?.companyId) return;
    fetchDues();
  }, [fetchDues, tenantContext?.companyId, tenantContext?.financialYearId]);

  useEffect(() => {
    const handleRefresh = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (detail?.financialYearId && detail.financialYearId === tenantContext?.financialYearId) return;
      fetchDues();
    };
    window.addEventListener("financial-year-changed", handleRefresh);
    window.addEventListener("tenant-context-updated", handleRefresh);
    return () => {
      window.removeEventListener("financial-year-changed", handleRefresh);
      window.removeEventListener("tenant-context-updated", handleRefresh);
    };
  }, [fetchDues, tenantContext?.financialYearId]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDueDate = (dateStr: string) => {
    if (!dateStr) return "";
    const clean = dateStr.split("T")[0];
    const parts = clean.split("-");
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const monthIndex = Number(parts[1]) - 1;
      const day = Number(parts[2]);
      const d = new Date(year, monthIndex, day);
      return formatDate(d);
    }
    return dateStr;
  };

  const allDues = data?.dues || [];
  const salesCount = data?.salesCount ?? allDues.filter((d) => d.type === "SALES_INVOICE").length;
  const purchaseCount = data?.purchaseCount ?? allDues.filter((d) => d.type === "PURCHASE_INVOICE").length;
  const totalCount = allDues.length;

  const duesList = useMemo(() => {
    const byType =
      typeFilter === "SALES"
        ? allDues.filter((d) => d.type === "SALES_INVOICE")
        : typeFilter === "PURCHASES"
        ? allDues.filter((d) => d.type === "PURCHASE_INVOICE")
        : allDues;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byType;

    return byType.filter(
      (d) =>
        d.partyName?.toLowerCase().includes(q) ||
        d.invoiceNumber?.toLowerCase().includes(q)
    );
  }, [allDues, typeFilter, searchQuery]);

  const activeTotalDue = useMemo(() => {
    return duesList.reduce((sum, d) => sum + (d.balanceAmount || 0), 0);
  }, [duesList]);

  const activeOverdue = useMemo(() => {
    return duesList
      .filter((d) => d.daysRemaining < 0)
      .reduce((sum, d) => sum + (d.balanceAmount || 0), 0);
  }, [duesList]);

  // If there are no dues at all, hide section completely
  if (!isLoading && data && totalCount === 0) {
    return null;
  }

  // During initial load before any data is received, do not render or flash anything
  if (isLoading && !data) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
      {/* Header with Title, Stats, and Clean Segmented Filters */}
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#EDF0F4] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]/60 text-[#2563EB] flex items-center justify-center shrink-0 shadow-2xs">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="typo-section-heading text-[#1E293B]">
                Upcoming Dues
              </h2>
              {duesList.length > 0 && (
                <span className="typo-badge text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {duesList.length} Bills Due
                </span>
              )}
            </div>

            <p className="typo-page-subtitle text-[#64748B] mt-0.5 truncate">
              Due within next {daysFilter} days
              {activeTotalDue > 0 && (
                <span className="ml-1.5 font-medium text-[#1E293B]">
                  • Total: {formatCurrency(activeTotalDue)}
                </span>
              )}
              {activeOverdue > 0 && (
                <span className="ml-1.5 font-medium text-[#D45B5B]">
                  ({formatCurrency(activeOverdue)} overdue)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Filter Controls: Search (when >5 items) + Clean Segmented Pills */}
        <div className="flex items-center gap-2.5 self-start md:self-center shrink-0 flex-wrap">
          {totalCount > 5 && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search party or bill #..."
                aria-label="Search dues by party or bill number"
                className="w-44 sm:w-52 pl-7 pr-6 py-1.5 text-xs bg-slate-50 border border-slate-200/90 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
              />
              <svg
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs leading-none cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>
          )}

          {/* Type Filter: ALL, SALES, PURCHASES */}
          <div className="inline-flex rounded-xl bg-slate-100/90 p-1 text-xs border border-slate-200/80">
            <button
              type="button"
              onClick={() => setTypeFilter("ALL")}
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === "ALL"
                  ? "bg-[#2563EB] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#1E293B] font-medium"
              }`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter("SALES")}
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === "SALES"
                  ? "bg-[#2563EB] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#1E293B] font-medium"
              }`}
            >
              Receivables ({salesCount})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter("PURCHASES")}
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === "PURCHASES"
                  ? "bg-[#2563EB] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#1E293B] font-medium"
              }`}
            >
              Payables ({purchaseCount})
            </button>
          </div>

          {/* Days Horizon Filter: 3 Days, 7 Days */}
          <div className="inline-flex rounded-xl bg-slate-100/90 p-1 text-xs border border-slate-200/80">
            <button
              type="button"
              onClick={() => setDaysFilter(3)}
              className={`px-3 py-1 rounded-lg transition-all ${
                daysFilter === 3
                  ? "bg-[#2563EB] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#1E293B] font-medium"
              }`}
            >
              3 Days
            </button>
            <button
              type="button"
              onClick={() => setDaysFilter(7)}
              className={`px-3 py-1 rounded-lg transition-all ${
                daysFilter === 7
                  ? "bg-[#2563EB] text-white shadow-2xs font-semibold"
                  : "text-[#64748B] hover:text-[#1E293B] font-medium"
              }`}
            >
              7 Days
            </button>
          </div>
        </div>
      </div>

      {/* Dues Listing Table - Compact, Sticky Header, Scrollable for 50-100+ Dues */}
      <div className="overflow-x-auto max-h-[340px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-[#FAFBFD] shadow-[inset_0_-1px_0_0_#F1F5F9]">
            <tr className="typo-table-th text-slate-500 uppercase tracking-wider">
              <th className="px-4 py-2.5 whitespace-nowrap">Party</th>
              <th className="px-3 py-2.5 whitespace-nowrap">Type</th>
              <th className="px-3 py-2.5 whitespace-nowrap">Bill / Invoice No.</th>
              <th className="px-3 py-2.5 whitespace-nowrap">Due Date</th>
              <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Amount</th>
              <th className="px-4 py-2.5 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-3"><div className="h-4 w-36 bg-slate-100 rounded" /></td>
                  <td className="px-3 py-3"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  <td className="px-3 py-3"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                  <td className="px-3 py-3"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  <td className="px-3 py-3"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  <td className="px-3 py-3 text-right"><div className="h-4 w-24 bg-slate-100 rounded ml-auto" /></td>
                  <td className="px-4 py-3 text-right"><div className="h-6 w-16 bg-slate-100 rounded-lg ml-auto" /></td>
                </tr>
              ))
            ) : duesList.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center">
                  <p className="text-xs font-medium text-[#64748B]">
                    {searchQuery.trim()
                      ? `No dues matching "${searchQuery.trim()}".`
                      : typeFilter === "SALES"
                      ? "No sales receivables due in this period."
                      : "No purchase bills due in this period."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-2 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    {searchQuery.trim() ? "Clear Search" : "Show All Dues"}
                  </button>
                </td>
              </tr>
            ) : (
              duesList.map((item) => {
                const isOverdue = item.daysRemaining < 0;
                const isToday = item.daysRemaining === 0;
                const isTomorrow = item.daysRemaining === 1;
                const isSales = item.type === "SALES_INVOICE";

                const dotColor = isOverdue
                  ? "bg-[#D45B5B]"
                  : isSales
                  ? "bg-[#2563EB]"
                  : "bg-[#E58A45]";

                const statusText = isOverdue
                  ? `Overdue ${Math.abs(item.daysRemaining)}d`
                  : isToday
                  ? "Due Today"
                  : isTomorrow
                  ? "Due in 1d"
                  : `Due in ${item.daysRemaining}d`;

                const detailHref =
                  item.deepLink ||
                  (isSales ? `/sales/invoices/${item.id}` : `/purchases/${item.id}`);

                const actionHref = item.actionLink
                  ? item.actionLink.includes("amount=")
                    ? item.actionLink
                    : `${item.actionLink}${item.actionLink.includes("?") ? "&" : "?"}amount=${item.balanceAmount}`
                  : isSales
                  ? `/sales/payment-in/new?partyId=${item.partyId || ""}&invoiceId=${item.id}&amount=${item.balanceAmount}`
                  : `/purchases/payment-out/new?partyId=${item.partyId || ""}&billId=${item.id}&amount=${item.balanceAmount}`;

                return (
                  <tr
                    key={`${item.type}-${item.id}`}
                    className="hover:bg-[#F8FBFF] transition-colors"
                  >
                    {/* Party */}
                    <td className="px-4 py-2.5 max-w-[180px] sm:max-w-[240px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                        <span
                          className="text-[13px] font-semibold text-[#0F172A] truncate"
                          title={item.partyName}
                        >
                          {item.partyName}
                        </span>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          isSales ? "text-[#2563EB]" : "text-[#B45309]"
                        }`}
                      >
                        {isSales ? "Receivable" : "Payable"}
                      </span>
                    </td>

                    {/* Bill / Invoice No. */}
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <Link
                        href={detailHref}
                        className="typo-invoice-no text-[#2563EB] hover:underline"
                        title={item.invoiceNumber}
                      >
                        {item.invoiceNumber}
                      </Link>
                    </td>

                    {/* Due Date */}
                    <td className="px-3 py-2.5 typo-table-td text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDueDate(item.dueDate)}
                    </td>

                    {/* Status */}
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          isOverdue
                            ? "text-[#DC2626]"
                            : isToday
                            ? "text-[#B45309]"
                            : isSales
                            ? "text-[#64748B]"
                            : "text-[#B45309]"
                        }`}
                      >
                        {statusText}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="px-3 py-2.5 text-right typo-table-amount text-[#182230] tabular-nums whitespace-nowrap">
                      {formatCurrency(item.balanceAmount)}
                    </td>

                    {/* Action */}
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <Link
                        href={actionHref}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-slate-50 hover:border-slate-400 transition-colors shadow-2xs"
                      >
                        <span>{isSales ? "Collect" : "Pay"}</span>
                        <span className="text-xs">→</span>
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
