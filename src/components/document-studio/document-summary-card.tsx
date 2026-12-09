"use client";

import React from "react";
import { Check, AlertCircle } from "lucide-react";
import { DocumentSummaryCardProps, DocumentPaymentCardProps } from "./types";
import { CustomSelect } from "@/components/ui/dropdown-system";
import { getPaymentModeOptions } from "@/lib/payment-modes";

export function DocumentSummaryCard({
  title = "Document Summary",
  subtotal,
  discount,
  cgst,
  sgst,
  igst,
  roundOff,
  grandTotal,
  amountInWords,
  preTaxRows = [],
  customRows = [],
}: DocumentSummaryCardProps) {
  const formatCur = (val: string | number | undefined) => {
    if (val === undefined || val === null || val === "") return "₹ 0.00";
    const num = typeof val === "number" ? val : parseFloat(val);
    if (isNaN(num)) return `₹ ${val}`;
    return `₹ ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header matching Reference Image */}
      <div className="p-4 sm:px-5 sm:py-3.5 border-b border-slate-200/80 bg-[#FAFBF7] flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#0F172A] flex items-center justify-center shadow-2xs">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="typo-form-section text-[#182230]">
          {title}
        </h3>
      </div>

      {/* Rows */}
      <div className="p-4 sm:p-5 space-y-2.5">
        {/* Items Subtotal */}
        <div className="flex items-center justify-between typo-label text-slate-600">
          <span>Items Subtotal</span>
          <span className="typo-table-amount text-slate-800">{formatCur(subtotal)}</span>
        </div>

        {/* Discount */}
        {discount !== undefined && discount !== null && Number(discount) !== 0 && (
          <div className="flex items-center justify-between typo-label text-slate-600">
            <span>Discount</span>
            <span className="typo-table-amount text-rose-600">
              - {formatCur(discount)}
            </span>
          </div>
        )}

        {/* Pre-Tax Rows (e.g. Freight & Taxable Amount in Tally format) */}
        {preTaxRows.map((row, idx) => (
          <div key={`pre-${idx}`} className={`flex items-center justify-between typo-label text-slate-600 ${row.className || ""}`}>
            <span>{row.label}</span>
            <span className={`typo-table-amount ${row.isDeduction ? "text-rose-600" : "text-slate-800"}`}>
              {row.isDeduction ? "- " : ""}{typeof row.value === "number" ? formatCur(row.value) : row.value}
            </span>
          </div>
        ))}

        {/* Taxes */}
        {cgst !== undefined && cgst !== null && Number(cgst) > 0 && (
          <div className="flex items-center justify-between typo-label text-slate-600">
            <span>CGST</span>
            <span className="typo-table-amount text-slate-800">{formatCur(cgst)}</span>
          </div>
        )}
        {sgst !== undefined && sgst !== null && Number(sgst) > 0 && (
          <div className="flex items-center justify-between typo-label text-slate-600">
            <span>SGST</span>
            <span className="typo-table-amount text-slate-800">{formatCur(sgst)}</span>
          </div>
        )}
        {igst !== undefined && igst !== null && Number(igst) > 0 && (
          <div className="flex items-center justify-between typo-label text-slate-600">
            <span>IGST</span>
            <span className="typo-table-amount text-slate-800">{formatCur(igst)}</span>
          </div>
        )}

        {/* Custom Rows */}
        {customRows.map((row, idx) => (
          <div key={idx} className={`flex items-center justify-between typo-label text-slate-600 ${row.className || ""}`}>
            <span>{row.label}</span>
            <span className={`typo-table-amount ${row.isDeduction ? "text-rose-600" : "text-slate-800"}`}>
              {row.isDeduction ? "- " : ""}{typeof row.value === "number" ? formatCur(row.value) : row.value}
            </span>
          </div>
        ))}

        {/* Round Off */}
        {roundOff !== undefined && roundOff !== null && (
          <div className="flex items-center justify-between typo-label text-slate-500 pt-1 border-t border-slate-100">
            <span>Round Off</span>
            <span className="typo-table-amount text-slate-700">
              {Number(roundOff) >= 0 ? `+ ${formatCur(roundOff)}` : `- ${formatCur(Math.abs(Number(roundOff)))}`}
            </span>
          </div>
        )}

        {/* Grand Total */}
        <div className="pt-2 border-t-2 border-slate-100 flex items-baseline justify-between">
          <span className="typo-section-heading text-[#1A2E2B]">Grand Total</span>
          <span className="typo-kpi text-[#0F172A]">
            {formatCur(grandTotal)}
          </span>
        </div>

        {/* Amount in words banner */}
        {amountInWords && (
          <div className="mt-3 p-2.5 bg-[#F8FAFC] border border-[#93C5FD]/40 rounded-xl text-center">
            <span className="typo-card-desc font-semibold text-[#0F172A] tracking-wide block capitalize">
              {amountInWords}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function DocumentPaymentCard({
  title = "Payment Details",
  amountLabel,
  isPurchase = false,
  isOrder = false,
  amountReceived,
  onAmountReceivedChange,
  paymentMode,
  onPaymentModeChange,
  paymentReferenceNo = "",
  onPaymentReferenceNoChange,
  chequeNumber = "",
  onChequeNumberChange,
  chequeDate = "",
  onChequeDateChange,
  bankName = "",
  onBankNameChange,
  bankAccounts = [],
  selectedBankAccountId = "",
  onSelectedBankAccountIdChange,
  upiId = "",
  onUpiIdChange,
  balanceDue,
  balanceLabel,
  onPaidInFull,
  paidInFullLabel = "Paid In Full",
  lang = "en",
}: DocumentPaymentCardProps) {
  const modeUpper = (paymentMode || "CASH").toUpperCase();
  const isCheque = modeUpper === "CHEQUE";
  const isUpi = modeUpper === "UPI" || modeUpper === "UPI_QR";
  const isBank = modeUpper === "BANK TRANSFER" || modeUpper === "BANK_TRANSFER";
  const formatCur = (val: string | number | undefined) => {
    if (val === undefined || val === null || val === "") return "₹ 0.00";
    const num = typeof val === "number" ? val : parseFloat(val);
    if (isNaN(num)) return `₹ ${val}`;
    return `₹ ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const isFullyPaid = Number(balanceDue) <= 0.01;

  // Centrally resolve the dynamic label based on whether it is a purchase or sale document
  const resolvedAmountLabel = amountLabel || (
    isPurchase
      ? (isOrder
          ? (lang === "gu" ? "અગાઉ ચૂકવેલ રકમ (Advance Paid)" : "Advance Paid")
          : (lang === "gu" ? "ચૂકવેલ રકમ (Amount Paid)" : "Amount Paid"))
      : (isOrder
          ? (lang === "gu" ? "અગાઉ મળેલ રકમ (Advance Received)" : "Advance Received")
          : (lang === "gu" ? "મળેલ રકમ (Amount Received)" : "Amount Received"))
  );

  const resolvedBalanceLabel = balanceLabel || (
    isPurchase
      ? (lang === "gu" ? "ચૂકવવાપાત્ર બાકી" : "Balance Due")
      : (lang === "gu" ? "મળવાપાત્ર બાકી" : "Balance Due")
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:px-5 sm:py-3.5 border-b border-slate-200/80 bg-[#FAFBF7] flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#0F172A] flex items-center justify-center shadow-2xs">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        </div>
        <h3 className="typo-form-section text-[#182230]">
          {title}
        </h3>
      </div>

      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Amount Input + Paid in Full button */}
        <div className="space-y-1.5">
          <label className="typo-label text-slate-700 block">{resolvedAmountLabel}</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">₹</span>
              <input
                type="number"
                min="0"
                step="any"
                value={amountReceived === 0 || amountReceived === "0" || amountReceived === "" ? "" : amountReceived}
                onChange={(e) => onAmountReceivedChange(e.target.value === "" ? "" : parseFloat(e.target.value))}
                placeholder="0.00"
                className="w-full pl-6 pr-2.5 py-1.5 bg-white border border-slate-200 rounded-xl typo-input text-slate-800 focus:outline-none focus:border-[#1677E8] shadow-2xs h-9"
              />
            </div>
            {onPaidInFull && (
              <button
                type="button"
                onClick={onPaidInFull}
                className="h-9 px-2.5 sm:px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl typo-btn-secondary shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <span>{paidInFullLabel}</span>
                <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Payment Mode Selector */}
        <div className="space-y-1.5">
          <label className="typo-label text-slate-700 block">Payment Mode</label>
          <CustomSelect
            size="sm"
            value={paymentMode}
            onChange={(val: any) => onPaymentModeChange(val)}
            options={getPaymentModeOptions({
              upiValue: "UPI_QR",
              bankLabel: "Bank Transfer / NEFT",
              includeCredit: true,
              creditLabel: "Credit / Due",
            })}
            triggerClassName="rounded-xl border-slate-200 bg-white"
          />
        </div>

        {/* Dynamic Bank Account Selector for Bank / UPI / Cheque */}
        {(isBank || isUpi || isCheque) &&
          bankAccounts.length > 0 &&
          onSelectedBankAccountIdChange && (
            <div className="space-y-1.5">
              <label className="typo-label text-slate-700 block">
                {isPurchase
                  ? lang === "gu"
                    ? "ચૂકવણી બેંક ખાતું"
                    : "Pay From Bank Account"
                  : lang === "gu"
                    ? "જમા બેંક ખાતું (Receive In Bank)"
                    : "Receive In Bank Account"}
              </label>
              <CustomSelect
                size="sm"
                value={selectedBankAccountId || bankAccounts[0]?.id || ""}
                onChange={(val: any) => onSelectedBankAccountIdChange(val)}
                options={bankAccounts.map((acc) => ({
                  value: acc.id,
                  label: acc.name,
                }))}
                triggerClassName="rounded-xl border-slate-200 bg-white"
              />
            </div>
          )}

        {/* Dynamic Payment Mode Details */}
        {isCheque && onChequeNumberChange && (
          <div className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="typo-label text-slate-600 block mb-1">Cheque No.</label>
                <input
                  type="text"
                  value={chequeNumber}
                  onChange={(e) => onChequeNumberChange(e.target.value)}
                  placeholder="e.g. 004512"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
                />
              </div>
              {onChequeDateChange && (
                <div>
                  <label className="typo-label text-slate-600 block mb-1">Cheque Date</label>
                  <input
                    type="date"
                    value={chequeDate}
                    onChange={(e) => onChequeDateChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
                  />
                </div>
              )}
            </div>
            {onBankNameChange && bankAccounts.length === 0 && (
              <div>
                <label className="typo-label text-slate-600 block mb-1">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => onBankNameChange(e.target.value)}
                  placeholder="e.g. HDFC Bank, Ahmedabad"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
                />
              </div>
            )}
          </div>
        )}

        {isUpi && onPaymentReferenceNoChange && (
          <div className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5">
            <div>
              <label className="typo-label text-slate-600 block mb-1">UPI Transaction / UTR Ref No.</label>
              <input
                type="text"
                value={paymentReferenceNo}
                onChange={(e) => onPaymentReferenceNoChange(e.target.value)}
                placeholder="e.g. 432198765432"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
              />
            </div>
            {onUpiIdChange && (
              <div>
                <label className="typo-label text-slate-600 block mb-1">UPI ID / App (Optional)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => onUpiIdChange(e.target.value)}
                  placeholder="e.g. shop@okicici / GPay"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
                />
              </div>
            )}
          </div>
        )}

        {isBank && onPaymentReferenceNoChange && (
          <div className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-2.5">
            <div>
              <label className="typo-label text-slate-600 block mb-1">UTR / NEFT / RTGS Ref No.</label>
              <input
                type="text"
                value={paymentReferenceNo}
                onChange={(e) => onPaymentReferenceNoChange(e.target.value)}
                placeholder="e.g. HDFCN2611280012"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
              />
            </div>
            {onBankNameChange && bankAccounts.length === 0 && (
              <div>
                <label className="typo-label text-slate-600 block mb-1">Bank Name / Account (Optional)</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => onBankNameChange(e.target.value)}
                  placeholder="e.g. SBI Current A/c"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#1677E8]"
                />
              </div>
            )}
          </div>
        )}

        {/* Balance Due Pill matching Reference Image */}
        <div className="pt-1">
          <div
            className={`p-2.5 rounded-xl border text-center typo-badge font-semibold flex items-center justify-center gap-2 ${
              isFullyPaid
                ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#1677E8]"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            {isFullyPaid ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            <span>{resolvedBalanceLabel}: {formatCur(balanceDue)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
