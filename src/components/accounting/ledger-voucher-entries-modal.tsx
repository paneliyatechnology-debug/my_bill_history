"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Modal } from "@/components/ui/modal";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { ExportDropdown } from "@/components/ui/export-dropdown";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/context/auth-context";
import { formatDate, formatDateForInput, getTodayDate } from "@/lib/date-utils";
import { ExportColumn } from "@/lib/export/export-types";
import { ChevronDown, ChevronRight, Pencil, ExternalLink, AlertCircle } from "lucide-react";

export interface LedgerVoucherEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: {
    id: string;
    name: string;
    code?: string;
    group?: { name?: string; nature?: string };
  } | null;
}

interface VoucherLineDetail {
  id: string;
  accountId: string;
  accountName: string;
  accountCode?: string | null;
  debitAmount: string | number;
  creditAmount: string | number;
  lineNarration?: string | null;
}

interface GeneralLedgerEntry {
  id: string;
  voucherId: string;
  sourceDocument?: string | null;
  sourceEntityId?: string | null;
  invoiceId?: string | null;
  purchaseInvoiceId?: string | null;
  date: string;
  voucherNumber: string;
  voucherType: string;
  referenceNo?: string | null;
  paymentMode?: string | null;
  particulars?: string | null;
  contraAccountName?: string | null;
  narration?: string | null;
  debit: string | number;
  credit: string | number;
  runningBalance: string | number;
  balanceType: "DR" | "CR";
  voucherLines?: VoucherLineDetail[];
}

function formatDrCrLabel(type?: string | null): string {
  return String(type || "DR").toUpperCase() === "CR" ? "Cr." : "Dr.";
}

function formatMoney(val: string | number | undefined | null): string {
  const n = Number(val || 0);
  return Math.abs(n).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function resolveVoucherHref(entry: GeneralLedgerEntry): string | null {
  const type = String(entry.voucherType || "").toUpperCase();
  if (type === "SALES" && entry.invoiceId) return `/sales/invoices/${entry.invoiceId}`;
  if (type === "PURCHASE" && entry.purchaseInvoiceId) return `/purchases/invoices/${entry.purchaseInvoiceId}`;
  if (type === "RECEIPT" && entry.voucherId) return `/sales/payment-in/${entry.voucherId}`;
  if (type === "PAYMENT" && entry.voucherId) return `/purchases/payment-out/${entry.voucherId}`;
  if (entry.voucherNumber) {
    return `/accounting/vouchers?search=${encodeURIComponent(entry.voucherNumber)}`;
  }
  return null;
}

export function LedgerVoucherEntriesModal({
  isOpen,
  onClose,
  account,
}: LedgerVoucherEntryModalProps) {
  const { currentCompany, currentFY, lang } = useAuth();
  const [fromDate, setFromDate] = useState<string>(() => {
    if (currentFY?.startDate) return formatDateForInput(currentFY.startDate);
    const now = new Date();
    const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    return `${fyStartYear}-04-01`;
  });
  const [toDate, setToDate] = useState<string>(() => getTodayDate());
  const [ledgerData, setLedgerData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (currentFY?.startDate) {
      setFromDate(formatDateForInput(currentFY.startDate));
    }
  }, [currentFY?.startDate]);

  const fetchEntries = useCallback(async () => {
    if (!isOpen || !account?.id) return;
    setIsLoading(true);
    setError(null);
    try {
      const res: any = await apiClient.get("/reports/general-ledger", {
        accountId: account.id,
        fromDate,
        toDate,
      });
      setLedgerData(res);
      setExpandedIds(new Set());
    } catch (err: any) {
      setError(err?.message || "Failed to load voucher entries for this ledger account.");
      setLedgerData(null);
    } finally {
      setIsLoading(false);
    }
  }, [isOpen, account?.id, fromDate, toDate]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const entries: GeneralLedgerEntry[] = ledgerData?.entries || [];
  const openingAmt = Number(ledgerData?.openingBalance?.amount || 0);
  const openingType = ledgerData?.openingBalance?.type || "DR";
  const closingAmt = Number(ledgerData?.closingBalance?.amount || 0);
  const closingType = ledgerData?.closingBalance?.type || "DR";
  const totalDebit = Number(ledgerData?.totalDebit || 0);
  const totalCredit = Number(ledgerData?.totalCredit || 0);

  const exportRows = [
    {
      date: formatDateForInput(fromDate),
      voucherNumber: "—",
      voucherType: "OPENING",
      particulars: "Opening Balance",
      narration: "Opening Balance brought forward",
      debit: openingType === "DR" ? openingAmt : 0,
      credit: openingType === "CR" ? openingAmt : 0,
      balanceText: `${formatMoney(openingAmt)} ${formatDrCrLabel(openingType)}`,
    },
    ...entries.map((e) => ({
      date: formatDateForInput(e.date),
      voucherNumber: e.voucherNumber || "—",
      voucherType: e.voucherType || "—",
      particulars: e.particulars || e.contraAccountName || "—",
      narration: e.narration || "—",
      debit: Number(e.debit || 0),
      credit: Number(e.credit || 0),
      balanceText: `${formatMoney(e.runningBalance)} ${formatDrCrLabel(e.balanceType)}`,
    })),
  ];

  const exportColumns: ExportColumn[] = [
    { header: "Date", key: "date", type: "date", width: 14, align: "center" },
    { header: "Voucher No.", key: "voucherNumber", type: "string", width: 18 },
    { header: "Voucher Type", key: "voucherType", type: "string", width: 14 },
    { header: "Particulars", key: "particulars", type: "string", width: 26 },
    { header: "Narration", key: "narration", type: "string", width: 32 },
    { header: "Debit (₹)", key: "debit", type: "currency", width: 15, align: "right" },
    { header: "Credit (₹)", key: "credit", type: "currency", width: 15, align: "right" },
    { header: "Balance", key: "balanceText", type: "string", width: 18, align: "right" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={account ? `${account.name}${account.code ? ` (${account.code})` : ""}` : "Ledger Voucher Entries"}
      titleGujarati={lang === "gu" ? "ખાતાવહી વાઉચર વિગતો" : `${account?.group?.name || "Ledger"} — Voucher Entry Details`}
      maxWidth="5xl"
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="w-[155px]">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">From Date</label>
              <CustomDatePicker value={fromDate} onChange={(val) => val && setFromDate(val)} size="sm" clearable={false} />
            </div>
            <div className="w-[155px]">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">To Date</label>
              <CustomDatePicker value={toDate} onChange={(val) => val && setToDate(val)} size="sm" clearable={false} />
            </div>
          </div>
          <ExportDropdown
            columns={exportColumns}
            data={exportRows}
            metadata={{
              title: `${account?.name || "Ledger"} - Voucher Entries`,
              fileName: `Ledger_${(account?.name || "account").replace(/[^a-zA-Z0-9_-]/g, "_")}_${fromDate}_to_${toDate}`,
              companyName: currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook",
              companyGstin: currentCompany?.gstin,
              dateRange: { startDate: fromDate, endDate: toDate },
              generatedAt: getTodayDate(),
              summaryCards: [
                { label: "Opening Balance", value: `Rs. ${formatMoney(openingAmt)} ${formatDrCrLabel(openingType)}` },
                { label: "Total Debit", value: `Rs. ${formatMoney(totalDebit)}`, color: "danger" },
                { label: "Total Credit", value: `Rs. ${formatMoney(totalCredit)}`, color: "success" },
                { label: "Closing Balance", value: `Rs. ${formatMoney(closingAmt)} ${formatDrCrLabel(closingType)}` },
              ],
              totals: {
                "Debit (₹)": totalDebit,
                "Credit (₹)": totalCredit,
                Balance: `${formatMoney(closingAmt)} ${formatDrCrLabel(closingType)}`,
              },
            }}
            lang={lang}
            buttonVariant="compact"
          />
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10.5px] font-semibold uppercase text-slate-500">Opening Balance</div>
            <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">
              ₹{formatMoney(openingAmt)} <span className="text-xs font-semibold text-slate-500">{formatDrCrLabel(openingType)}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10.5px] font-semibold uppercase text-slate-500">Total Debit (Dr.)</div>
            <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">₹{formatMoney(totalDebit)}</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10.5px] font-semibold uppercase text-slate-500">Total Credit (Cr.)</div>
            <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">₹{formatMoney(totalCredit)}</div>
          </div>
          <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50">
            <div className="text-[10.5px] font-semibold uppercase text-blue-700">Closing Balance</div>
            <div className="text-sm font-bold tabular-nums text-blue-900 mt-0.5">
              ₹{formatMoney(closingAmt)} <span className="text-xs font-semibold text-blue-700">{formatDrCrLabel(closingType)}</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Voucher Entries Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="overflow-x-auto max-h-[52vh]">
            <table className="w-full min-w-[780px] text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600 font-bold uppercase text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-2.5 w-8"></th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Voucher No.</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Type</th>
                  <th className="py-2.5 px-3">Particulars / Narration</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Debit (Dr.)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Credit (Cr.)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Balance</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      Loading voucher entries...
                    </td>
                  </tr>
                ) : (
                  <>
                    {/* Opening Balance Row */}
                    <tr className="bg-amber-50/60 font-medium">
                      <td className="py-2.5 px-2.5"></td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600 whitespace-nowrap">{formatDate(fromDate)}</td>
                      <td className="py-2.5 px-3 text-slate-400">—</td>
                      <td className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">OPENING</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">Opening Balance</td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-800">
                        {openingType === "DR" ? `₹${formatMoney(openingAmt)}` : "0.00"}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-800">
                        {openingType === "CR" ? `₹${formatMoney(openingAmt)}` : "0.00"}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900 whitespace-nowrap">
                        ₹{formatMoney(openingAmt)} {formatDrCrLabel(openingType)}
                      </td>
                      <td className="py-2.5 px-3"></td>
                    </tr>

                    {entries.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-10 text-center text-slate-400">
                          No voucher entries found for this period.
                        </td>
                      </tr>
                    ) : (
                      entries.map((entry) => {
                        const isExpanded = expandedIds.has(entry.id);
                        const hasLines = Array.isArray(entry.voucherLines) && entry.voucherLines.length > 0;
                        const viewHref = resolveVoucherHref(entry);
                        const canEditJournal =
                          entry.voucherType === "JOURNAL" &&
                          entry.sourceDocument !== "VOUCHER_REVERSAL" &&
                          Boolean(entry.voucherId);

                        return (
                          <React.Fragment key={entry.id}>
                            <tr
                              className="hover:bg-slate-50 cursor-pointer transition-colors"
                              onClick={() => hasLines && toggleExpand(entry.id)}
                            >
                              <td className="py-2.5 px-2.5 text-slate-400">
                                {hasLines ? (
                                  isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />
                                ) : null}
                              </td>
                              <td className="py-2.5 px-3 tabular-nums text-slate-600 whitespace-nowrap">
                                {formatDate(entry.date)}
                              </td>
                              <td className="py-2.5 px-3 tabular-nums font-semibold text-[#1677E8] whitespace-nowrap">
                                {entry.voucherNumber}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                  {entry.voucherType}
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-medium text-slate-900">
                                  {entry.particulars || entry.contraAccountName || "—"}
                                </div>
                                {entry.narration && entry.narration !== entry.particulars && (
                                  <div className="text-[11px] text-slate-500 mt-0.5 whitespace-normal">
                                    {entry.narration}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-slate-900 whitespace-nowrap">
                                {Number(entry.debit || 0) > 0 ? `₹${formatMoney(entry.debit)}` : "0.00"}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-slate-900 whitespace-nowrap">
                                {Number(entry.credit || 0) > 0 ? `₹${formatMoney(entry.credit)}` : "0.00"}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                                ₹{formatMoney(entry.runningBalance)}{" "}
                                <span className={`text-[10px] font-bold ${entry.balanceType === "CR" ? "text-rose-600" : "text-emerald-700"}`}>
                                  {formatDrCrLabel(entry.balanceType)}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1.5">
                                  {canEditJournal && (
                                    <Link
                                      href={`/accounting/vouchers/${entry.voucherId}/edit`}
                                      className="p-1 text-slate-600 hover:text-[#1677E8] hover:bg-blue-50 rounded"
                                      title="Edit Journal Voucher"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </Link>
                                  )}
                                  {viewHref && (
                                    <Link
                                      href={viewHref}
                                      className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded"
                                      title="Open Voucher"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </Link>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {isExpanded && hasLines && (
                              <tr className="bg-slate-50/90">
                                <td colSpan={9} className="px-6 py-3">
                                  <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                                    <div className="px-3 py-1.5 bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                      Voucher Entry Lines — {entry.voucherNumber}
                                    </div>
                                    <table className="w-full text-[11px]">
                                      <thead className="border-b border-slate-100 text-slate-500">
                                        <tr>
                                          <th className="py-1.5 px-3 text-left">Ledger Account</th>
                                          <th className="py-1.5 px-3 text-left">Line Narration</th>
                                          <th className="py-1.5 px-3 text-right">Debit (Dr.)</th>
                                          <th className="py-1.5 px-3 text-right">Credit (Cr.)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {entry.voucherLines!.map((line) => (
                                          <tr key={line.id}>
                                            <td className="py-1.5 px-3 font-medium text-slate-800">
                                              {line.accountName}
                                              {line.accountCode ? <span className="ml-1.5 text-slate-400">({line.accountCode})</span> : null}
                                            </td>
                                            <td className="py-1.5 px-3 text-slate-500">{line.lineNarration || "—"}</td>
                                            <td className="py-1.5 px-3 text-right tabular-nums text-slate-900">
                                              {Number(line.debitAmount || 0) > 0 ? `₹${formatMoney(line.debitAmount)}` : "0.00"}
                                            </td>
                                            <td className="py-1.5 px-3 text-right tabular-nums text-slate-900">
                                              {Number(line.creditAmount || 0) > 0 ? `₹${formatMoney(line.creditAmount)}` : "0.00"}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </>
                )}
              </tbody>
              {!isLoading && (
                <tfoot className="bg-slate-100 border-t-2 border-slate-200 font-bold text-slate-900">
                  <tr>
                    <td colSpan={5} className="py-2.5 px-3 text-right uppercase text-[11px] text-slate-600">
                      Totals / Closing Balance:
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                      ₹{formatMoney(totalDebit)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                      ₹{formatMoney(totalCredit)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                      ₹{formatMoney(closingAmt)} {formatDrCrLabel(closingType)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-[13px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            {lang === "gu" ? "બંધ કરો" : "Close"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
