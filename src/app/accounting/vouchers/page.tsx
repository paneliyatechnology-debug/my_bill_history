"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useAuth } from "../../../context/auth-context";
import { apiClient, extractList } from "../../../lib/api-client";
import { Modal } from "../../../components/ui/modal";
import { Badge, StatusBadge } from "../../../components/ui/badge";
import { DataTable, ColumnDef } from "../../../components/ui/data-table";
import { CustomSelect } from "../../../components/ui/custom-select";
import { BookOpenCheck, CircleCheck, RotateCcw, ShieldAlert } from "lucide-react";
import { formatDate, getTodayDate } from "@/lib/date-utils";

interface JournalLine {
  id: string;
  debitAmount: number;
  creditAmount: number;
  narration?: string;
  account?: {
    id: string;
    code: string;
    name: string;
  };
}

interface Voucher {
  id: string;
  voucherType:
    "JOURNAL" | "RECEIPT" | "PAYMENT" | "CONTRA" | "SALES" | "PURCHASE";
  voucherNumber: string;
  voucherDate: string;
  totalAmount: number;
  narration?: string;
  isCancelled: boolean;
  cancelledReason?: string;
  lines: JournalLine[];
}

export default function VouchersPage() {
  const { lang, tenantContext, hasPermission } = useAuth();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const vouchersAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Selected Voucher Modal
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  // Reversal Modal
  const [reversalTarget, setReversalTarget] = useState<Voucher | null>(null);
  const [reversalReason, setReversalReason] = useState("");
  const [isReversing, setIsReversing] = useState(false);
  const [reversalError, setReversalError] = useState<string | null>(null);

  const fetchVouchers = useCallback(async () => {
    vouchersAbortRef.current?.abort();
    const controller = new AbortController();
    vouchersAbortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res: any = await apiClient.get(
        "/accounting/vouchers",
        {
          search: debouncedSearchTerm || undefined,
          voucherType: typeFilter !== "ALL" ? typeFilter : undefined,
        },
        undefined,
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      setVouchers(extractList<Voucher>(res));
    } catch (err: any) {
      if (err?.name === "AbortError" || controller.signal.aborted) return;
      setError(err.message || "Failed to load vouchers.");
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [debouncedSearchTerm, typeFilter]);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchVouchers();
    }
    return () => {
      vouchersAbortRef.current?.abort();
    };
  }, [tenantContext.companyId, fetchVouchers]);

  const handleReverseVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalTarget) return;

    setIsReversing(true);
    setReversalError(null);

    try {
      await apiClient.post(
        `/accounting/vouchers/${reversalTarget.id}/reverse`,
        {
          reason: reversalReason,
          reversalDate: getTodayDate(),
        },
        undefined,
        `voucher-reverse-${reversalTarget.id}`,
      );

      setReversalTarget(null);
      setReversalReason("");
      await fetchVouchers();
    } catch (err: any) {
      setReversalError(err.message || "Failed to reverse voucher.");
    } finally {
      setIsReversing(false);
    }
  };

  const typeStyles: Record<
    string,
    { dot: string; text: string }
  > = {
    JOURNAL: { dot: "bg-purple-500", text: "text-purple-700" },
    RECEIPT: { dot: "bg-emerald-500", text: "text-emerald-700" },
    PAYMENT: { dot: "bg-amber-500", text: "text-amber-700" },
    CONTRA: { dot: "bg-sky-500", text: "text-sky-700" },
    SALES: { dot: "bg-blue-600", text: "text-blue-700" },
    PURCHASE: { dot: "bg-rose-500", text: "text-rose-700" },
    DEBIT_NOTE: { dot: "bg-indigo-500", text: "text-indigo-700" },
    CREDIT_NOTE: { dot: "bg-teal-500", text: "text-teal-700" },
  };

  const voucherSummary = useMemo(() => {
    const posted = vouchers.filter((voucher) => !voucher.isCancelled).length;
    const reversed = vouchers.length - posted;
    const totalValue = vouchers
      .filter((voucher) => !voucher.isCancelled)
      .reduce((sum, voucher) => sum + Number(voucher.totalAmount || 0), 0);
    return { posted, reversed, totalValue };
  }, [vouchers]);

  const columns: ColumnDef<Voucher>[] = [
    {
      header: lang === "gu" ? "વાઉચર નંબર" : "Voucher No.",
      accessorKey: "voucherNumber",
      sortable: true,
      cell: (v) => (
        <span className="typo-invoice-no text-slate-900">
          {v.voucherNumber}
        </span>
      ),
    },
    {
      header: lang === "gu" ? "તારીખ" : "Date",
      accessorKey: "voucherDate",
      sortable: true,
      cell: (v) => (
        <span className="tabular-nums typo-table-td text-slate-600">
          {formatDate(v.voucherDate)}
        </span>
      ),
    },
    {
      header: lang === "gu" ? "પ્રકાર" : "Type",
      accessorKey: "voucherType",
      sortable: true,
      cell: (v) => {
        const style = typeStyles[v.voucherType] || {
          dot: "bg-slate-400",
          text: "text-slate-700",
        };
        return (
          <span
            className={`inline-flex items-center gap-1.5 typo-badge ${style.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            <span>{v.voucherType}</span>
          </span>
        );
      },
    },
    {
      header: lang === "gu" ? "વિગત / લખાણ" : "Narration",
      accessorKey: "narration",
      cell: (v) => (
        <span className="typo-table-td text-slate-600 max-w-xs truncate block">
          {v.narration || "—"}
        </span>
      ),
    },
    {
      header: lang === "gu" ? "રકમ (₹)" : "Amount (₹)",
      accessorKey: "totalAmount",
      sortable: true,
      className: "text-right",
      cell: (v) => (
        <span className="typo-table-amount text-slate-900">
          ₹{Number(v.totalAmount).toFixed(2)}
        </span>
      ),
    },
    {
      header: lang === "gu" ? "સ્થિતિ" : "Status",
      accessorKey: "isCancelled",
      cell: (v) => (
        <StatusBadge status={v.isCancelled ? "REVERSED" : "POSTED"} />
      ),
    },
    {
      header: lang === "gu" ? "ક્રિયા" : "Action",
      className: "text-right",
      cell: (v) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setSelectedVoucher(v)}
            className="text-xs text-[#0F172A] hover:text-[#123B35] font-semibold"
          >
            View Lines
          </button>
          {!v.isCancelled && (
            <button
              onClick={() => {
                setReversalTarget(v);
                setReversalReason("");
                setReversalError(null);
              }}
              className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
            >
              Reverse
            </button>
          )}
        </div>
      ),
    },
  ];

  if (!hasPermission("accounting", "view")) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[50vh] bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center mb-4 shadow-xs">
          <ShieldAlert className="w-7 h-7" strokeWidth={1.8} />
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">
          {lang === "gu" ? "પ્રવેશ પ્રતિબંધિત છે" : "Access Restricted"}
        </h2>
        <p className="text-sm text-slate-500 max-w-md mb-6">
          {lang === "gu"
            ? "તમારી પાસે આ મોડ્યુલ ઍક્સેસ કરવાની પરવાનગી નથી. કૃપા કરીને તમારા વ્યવસાય એડમિનિસ્ટ્રેટરનો સંપર્ક કરો."
            : "You do not have permission to access this module. Please contact your organization administrator."}
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          {lang === "gu" ? "ડેશબોર્ડ પર પાછા જાઓ" : "Return to Dashboard"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Purpose-led register header */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-subtle">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1677E8]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="typo-page-title text-[#182230] leading-tight">
                {lang === "gu" ? "નામા વાઉચર રજિસ્ટર" : "Voucher Register"}
              </h1>
              <p className="typo-page-subtitle mt-1 break-words font-normal leading-relaxed text-[#667085]">
                {lang === "gu"
                  ? "દરેક Sales, Purchase, Receipt, Payment અને Journal postingની double-entry audit trail."
                  : "Your double-entry audit trail for every Sales, Purchase, Receipt, Payment, and Journal posting."}
              </p>
            </div>
          </div>

          {hasPermission("accounting", "create") && (
            <Link
              href="/accounting/vouchers/new"
              className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1677E8] px-3.5 text-white shadow-xs transition-all hover:bg-[#1268D3] active:bg-[#0D5FC4] sm:w-auto"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span>{lang === "gu" ? "નવું વાઉચર લખો" : "Record New Voucher"}</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 border-t border-slate-100 bg-slate-50/50 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3 sm:border-b-0 sm:border-r">
            <CircleCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="text-xs text-slate-500">Posted entries</span>
            <strong className="ml-auto text-sm tabular-nums text-slate-900">{voucherSummary.posted}</strong>
          </div>
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3 sm:border-b-0 sm:border-r">
            <RotateCcw className="h-4 w-4 shrink-0 text-rose-500" />
            <span className="text-xs text-slate-500">Reversed entries</span>
            <strong className="ml-auto text-sm tabular-nums text-slate-900">{voucherSummary.reversed}</strong>
          </div>
          <div className="flex items-center gap-2.5 px-5 py-3">
            <span className="h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-blue-100 bg-[#1677E8]" />
            <span className="text-xs text-slate-500">Posted value</span>
            <strong className="ml-auto text-sm tabular-nums text-slate-900">₹{voucherSummary.totalValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-blue-100 bg-blue-50/40 px-4 py-3 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Use this register to:</span>
        <span>View debit and credit lines</span>
        <span className="hidden text-slate-300 sm:inline">•</span>
        <span>Verify posted entries</span>
        <span className="hidden text-slate-300 sm:inline">•</span>
        <span>Reverse an incorrect entry with an audit trail</span>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {/* Main DataTable with Type Filter */}
      <DataTable<Voucher>
        data={vouchers}
        columns={columns}
        keyExtractor={(v) => v.id}
        searchPlaceholder={
          lang === "gu"
            ? "વાઉચર નંબર, લખાણ થી શોધો..."
            : "Search by voucher number, narration..."
        }
        searchKeys={["voucherNumber", "narration", "voucherType"]}
        defaultPageSize={10}
        isLoading={isLoading}
        onRowClick={(v) => setSelectedVoucher(v)}
        emptyMessage={
          lang === "gu"
            ? "કોઈ વાઉચર નોંધાયેલ નથી"
            : "No vouchers recorded. Click 'Record New Voucher' to start."
        }
        exportFilename="vouchers_daybook"
        themeColor="saffron"
        toolbarChildren={
          <div className="flex items-center gap-2 min-w-[200px]">
            <CustomSelect
              size="md"
              value={typeFilter}
              onChange={(val: any) => setTypeFilter(val)}
              options={[
                { value: "ALL", label: lang === "gu" ? "તમામ વાઉચર (All Types)" : "All Voucher Types" },
                { value: "JOURNAL", label: lang === "gu" ? "જર્નલ (JOURNAL)" : "JOURNAL" },
                { value: "RECEIPT", label: lang === "gu" ? "આવક પહોંચ (RECEIPT)" : "RECEIPT" },
                { value: "PAYMENT", label: lang === "gu" ? "ચૂકવણી વાઉચર (PAYMENT)" : "PAYMENT" },
                { value: "CONTRA", label: lang === "gu" ? "બેંક-રોકડ ફેરબદલ (CONTRA)" : "CONTRA" },
                { value: "SALES", label: lang === "gu" ? "વેચાણ નોંધ (SALES)" : "SALES" },
              ]}
              triggerClassName="rounded-xl h-10 border-[#E5E7EB] bg-[#F8FAFC]"
            />
          </div>
        }
        mobileCardRender={(v) => (
          <div key={v.id} onClick={() => setSelectedVoucher(v)} className="space-y-2 cursor-pointer hover:bg-slate-50 transition-colors p-2 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="tabular-nums font-bold text-slate-900">
                {v.voucherNumber}
              </span>
              <StatusBadge status={v.isCancelled ? "REVERSED" : "POSTED"} />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{formatDate(v.voucherDate)}</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  (typeStyles[v.voucherType] || { text: "text-slate-700" }).text
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    (typeStyles[v.voucherType] || { dot: "bg-slate-400" }).dot
                  }`}
                />
                <span>{v.voucherType}</span>
              </span>
            </div>
            {v.narration && (
              <p className="text-xs text-slate-600 italic">{v.narration}</p>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-500">Total:</span>
              <span className="tabular-nums font-bold text-slate-900">
                ₹{Number(v.totalAmount).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedVoucher(v)}
                className="text-xs text-[#0F172A] font-semibold"
              >
                View Lines
              </button>
              {!v.isCancelled && (
                <button
                  onClick={() => {
                    setReversalTarget(v);
                    setReversalReason("");
                    setReversalError(null);
                  }}
                  className="text-xs text-rose-600 font-semibold"
                >
                  Reverse
                </button>
              )}
            </div>
          </div>
        )}
      />

      {/* Voucher Detail Modal */}
      {selectedVoucher && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedVoucher(null)}
          title={`Voucher: ${selectedVoucher.voucherNumber}`}
          titleGujarati={`નામા વાઉચર વિગતો (${selectedVoucher.voucherType})`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
              <div>
                <span className="font-semibold text-slate-700">Date: </span>
                <span className="tabular-nums text-slate-900">
                  {formatDate(selectedVoucher.voucherDate)}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Type: </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    (typeStyles[selectedVoucher.voucherType] || { text: "text-slate-700" }).text
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      (typeStyles[selectedVoucher.voucherType] || { dot: "bg-slate-400" }).dot
                    }`}
                  />
                  <span>{selectedVoucher.voucherType}</span>
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Total: </span>
                <span className="tabular-nums font-bold text-slate-900">
                  ₹{Number(selectedVoucher.totalAmount).toFixed(2)}
                </span>
              </div>
            </div>

            {selectedVoucher.narration && (
              <p className="text-xs text-slate-600 italic px-1">
                Narration: {selectedVoucher.narration}
              </p>
            )}

            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-3">Account</th>
                    <th className="py-2.5 px-3">Line Narration</th>
                    <th className="py-2.5 px-3 text-right">Debit (Dr ₹)</th>
                    <th className="py-2.5 px-3 text-right">Credit (Cr ₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(selectedVoucher.lines || (selectedVoucher as any).journalEntries || []).map((line: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-medium text-slate-800">
                        {line.account?.name || "Account"} (
                        {line.account?.code || "—"})
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {line.lineNarration || line.narration || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900">
                        {Number(line.debitAmount) > 0
                          ? `₹${Number(line.debitAmount).toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900">
                        {Number(line.creditAmount) > 0
                          ? `₹${Number(line.creditAmount).toFixed(2)}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setSelectedVoucher(null)}
                className="h-9 px-3 text-[13px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Reversal Confirmation Modal */}
      {reversalTarget && (
        <Modal
          isOpen={true}
          onClose={() => setReversalTarget(null)}
          title={`Reverse Voucher: ${reversalTarget.voucherNumber}`}
          titleGujarati="વાઉચર રદ / ઉલટાવવું (Reversal Entry)"
          maxWidth="md"
        >
          <form onSubmit={handleReverseVoucher} className="space-y-4">
            <p className="text-xs text-slate-600">
              This action will post an immutable contra reversal voucher that
              zeroes out the accounting balances of this transaction.
            </p>

            {reversalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 font-medium">
                {reversalError}
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
                Reason for Reversal *
              </label>
              <textarea
                required
                rows={3}
                value={reversalReason}
                onChange={(e) => setReversalReason(e.target.value)}
                placeholder="e.g. Incorrect ledger allocation or cancelled transaction"
                className="w-full text-[13px] p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReversalTarget(null)}
                className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isReversing}
                className="h-9 px-3.5 text-[13px] font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 rounded-lg shadow-sm"
              >
                {isReversing ? "Reversing..." : "Confirm Reversal"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
