"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Check, Copy, RotateCcw, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import {
  calculateGst,
  formatInrAmount,
  GST_RATE_OPTIONS,
  GstCalculationMode,
  GstTransactionType,
} from "@/lib/gst-calculator";

export function GstCalculatorClient() {
  const { lang } = useAuth();
  const gu = lang === "gu";

  const [amountInput, setAmountInput] = useState<string>("1000");
  const [quantityInput, setQuantityInput] = useState<string>("1");
  const [gstRate, setGstRate] = useState<number>(18);
  const [mode, setMode] = useState<GstCalculationMode>("EXCLUSIVE");
  const [transactionType, setTransactionType] =
    useState<GstTransactionType>("INTRA_STATE");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const parsedAmount = amountInput.trim() === "" ? 0 : Number(amountInput);
    const parsedQty = quantityInput.trim() === "" ? 1 : Number(quantityInput);
    return calculateGst({
      amount: parsedAmount,
      gstRate,
      mode,
      transactionType,
      quantity: parsedQty,
    });
  }, [amountInput, quantityInput, gstRate, mode, transactionType]);

  const handleReset = () => {
    setAmountInput("1000");
    setQuantityInput("1");
    setGstRate(18);
    setMode("EXCLUSIVE");
    setTransactionType("INTRA_STATE");
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!result.isValid || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    const summary = [
      `Mode: ${mode === "EXCLUSIVE" ? "GST Exclusive" : "GST Inclusive"}`,
      `Supply Type: ${transactionType === "INTRA_STATE" ? "Intra-State (CGST + SGST)" : "Inter-State (IGST)"}`,
      `Entered Amount: ${formatInrAmount(result.enteredAmount)}`,
      `Taxable Amount: ${formatInrAmount(result.taxableAmount)}`,
      `GST (${result.gstRate}%): ${formatInrAmount(result.gstAmount)}`,
      ...(transactionType === "INTRA_STATE"
        ? [
            `CGST (${result.gstRate / 2}%): ${formatInrAmount(result.cgstAmount)}`,
            `SGST (${result.gstRate / 2}%): ${formatInrAmount(result.sgstAmount)}`,
          ]
        : [`IGST (${result.gstRate}%): ${formatInrAmount(result.igstAmount)}`]),
      `Final Payable Amount: ${formatInrAmount(result.totalAmount)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section
      aria-label={gu ? "GST કેલ્ક્યુલેટર" : "Interactive GST Calculator"}
      className="bg-white rounded-2xl border border-[#E5EAF1] shadow-sm p-5 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E5EAF1]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] shrink-0">
            <Calculator className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              className="text-base sm:text-lg font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {gu ? "ઓનલાઈન GST કેલ્ક્યુલેટર" : "Online GST Calculator (India)"}
            </h2>
            <p className="text-xs text-[#667085]">
              {gu
                ? "GST વગર (Exclusive) અને GST સહિત (Inclusive) ગણતરી"
                : "Instant GST Exclusive & Inclusive breakdown for CGST, SGST & IGST"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] hover:bg-slate-100 text-xs font-medium text-[#172033] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{gu ? "રીસેટ" : "Reset"}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.isValid}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copied ? (gu ? "કોપી થયું" : "Copied") : (gu ? "પરિણામ કોપી કરો" : "Copy Result")}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pt-6">
        {/* Left: Calculator Inputs */}
        <div className="lg:col-span-6 space-y-5">
          {/* Calculation Mode */}
          <div>
            <span className="block text-xs font-semibold text-[#172033] uppercase tracking-wider mb-2">
              {gu ? "ગણતરીનો પ્રકાર" : "Calculation Type"}
            </span>
            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="GST Calculation Type">
              <button
                type="button"
                aria-pressed={mode === "EXCLUSIVE"}
                onClick={() => setMode("EXCLUSIVE")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "EXCLUSIVE"
                    ? "bg-[#EFF6FF] border-[#2563EB] text-[#172033] shadow-2xs"
                    : "bg-[#F7F9FC] border-[#E5EAF1] text-[#667085] hover:border-slate-300"
                }`}
              >
                <span className="block text-xs sm:text-sm font-semibold">
                  {gu ? "GST વગર (Exclusive)" : "GST Exclusive"}
                </span>
                <span className="block text-[11px] text-[#667085] mt-0.5">
                  {gu ? "મૂળ રકમમાં GST ઉમેરો" : "Add GST to base amount"}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={mode === "INCLUSIVE"}
                onClick={() => setMode("INCLUSIVE")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "INCLUSIVE"
                    ? "bg-[#EFF6FF] border-[#2563EB] text-[#172033] shadow-2xs"
                    : "bg-[#F7F9FC] border-[#E5EAF1] text-[#667085] hover:border-slate-300"
                }`}
              >
                <span className="block text-xs sm:text-sm font-semibold">
                  {gu ? "GST સહિત (Inclusive)" : "GST Inclusive"}
                </span>
                <span className="block text-[11px] text-[#667085] mt-0.5">
                  {gu ? "કુલ રકમમાંથી GST અલગ કરો" : "Extract GST from total"}
                </span>
              </button>
            </div>
          </div>

          {/* Amount & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="gst-amount-input"
                className="block text-xs font-semibold text-[#172033] uppercase tracking-wider mb-1.5"
              >
                {mode === "EXCLUSIVE"
                  ? gu
                    ? "મૂળ રકમ (₹) *"
                    : "Original Amount (₹) *"
                  : gu
                    ? "GST સહિત કુલ રકમ (₹) *"
                    : "Inclusive Total Amount (₹) *"}
              </label>
              <input
                id="gst-amount-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="e.g. 1000"
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold text-[#172033] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div>
              <label
                htmlFor="gst-quantity-input"
                className="block text-xs font-semibold text-[#172033] uppercase tracking-wider mb-1.5"
              >
                {gu ? "જથ્થો (વૈકલ્પિક)" : "Quantity (Opt.)"}
              </label>
              <input
                id="gst-quantity-input"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                value={quantityInput}
                onChange={(e) => setQuantityInput(e.target.value)}
                placeholder="1"
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm font-semibold text-[#172033] tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>
          </div>

          {/* GST Rate Selector */}
          <div>
            <span className="block text-xs font-semibold text-[#172033] uppercase tracking-wider mb-2">
              {gu ? "GST દર (%)" : "GST Rate (%)"}
            </span>
            <div className="grid grid-cols-5 gap-2" role="group" aria-label="GST Rate">
              {GST_RATE_OPTIONS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  aria-pressed={gstRate === rate}
                  onClick={() => setGstRate(rate)}
                  className={`h-10 rounded-xl border text-xs sm:text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                    gstRate === rate
                      ? "bg-[#172033] border-[#172033] text-white shadow-xs"
                      : "bg-[#F7F9FC] border-[#E5EAF1] text-[#172033] hover:border-[#2563EB]"
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#667085] mt-1.5">
              {gu
                ? "નોંધ: લાગુ પડતો GST દર વસ્તુ/સેવાના HSN/SAC કોડ અને સરકારી નિયમો પર આધાર રાખે છે."
                : "Note: The legally applicable GST rate depends on the specific HSN/SAC classification under GST rules."}
            </p>
          </div>

          {/* Transaction Type */}
          <div>
            <span className="block text-xs font-semibold text-[#172033] uppercase tracking-wider mb-2">
              {gu ? "વ્યવહારનો પ્રકાર (Place of Supply)" : "Transaction Type"}
            </span>
            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Transaction Type">
              <button
                type="button"
                aria-pressed={transactionType === "INTRA_STATE"}
                onClick={() => setTransactionType("INTRA_STATE")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  transactionType === "INTRA_STATE"
                    ? "bg-[#EFF6FF] border-[#2563EB] text-[#172033]"
                    : "bg-[#F7F9FC] border-[#E5EAF1] text-[#667085] hover:border-slate-300"
                }`}
              >
                <span className="block text-xs sm:text-sm font-semibold">
                  {gu ? "રાજ્યની અંદર (Intra-State)" : "Intra-State"}
                </span>
                <span className="block text-[11px] text-[#667085] mt-0.5">
                  CGST ({gstRate / 2}%) + SGST ({gstRate / 2}%)
                </span>
              </button>
              <button
                type="button"
                aria-pressed={transactionType === "INTER_STATE"}
                onClick={() => setTransactionType("INTER_STATE")}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  transactionType === "INTER_STATE"
                    ? "bg-[#EFF6FF] border-[#2563EB] text-[#172033]"
                    : "bg-[#F7F9FC] border-[#E5EAF1] text-[#667085] hover:border-slate-300"
                }`}
              >
                <span className="block text-xs sm:text-sm font-semibold">
                  {gu ? "રાજ્યની બહાર (Inter-State)" : "Inter-State"}
                </span>
                <span className="block text-[11px] text-[#667085] mt-0.5">
                  IGST ({gstRate}%)
                </span>
              </button>
            </div>
          </div>

          {!result.isValid && result.error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{result.error}</span>
            </div>
          )}
        </div>

        {/* Right: Readable Output Panel */}
        <div
          aria-live="polite"
          className="lg:col-span-6 bg-[#F7F9FC] rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 flex flex-col justify-between space-y-5"
        >
          <div className="space-y-3">
            <h3
              className="text-sm font-semibold text-[#172033] uppercase tracking-wider"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {gu ? "GST ગણતરીનું પરિણામ" : "GST Breakdown Summary"}
            </h3>

            <dl className="divide-y divide-[#E5EAF1] text-xs sm:text-sm">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  {gu ? "દાખલ કરેલ રકમ" : "Original / Entered Amount"}
                  {result.quantity !== 1 ? ` (× ${result.quantity})` : ""}
                </dt>
                <dd className="font-semibold text-[#172033] tabular-nums">
                  {formatInrAmount(result.enteredAmount)}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  {gu ? "કરપાત્ર રકમ (Taxable Value)" : "Taxable Amount"}
                </dt>
                <dd className="font-semibold text-[#172033] tabular-nums">
                  {formatInrAmount(result.taxableAmount)}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  {gu ? "કુલ GST" : "Total GST"} ({result.gstRate}%)
                </dt>
                <dd className="font-semibold text-[#2563EB] tabular-nums">
                  {formatInrAmount(result.gstAmount)}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  CGST ({transactionType === "INTRA_STATE" ? `${result.gstRate / 2}%` : "0%"})
                </dt>
                <dd className="font-medium text-[#172033] tabular-nums">
                  {formatInrAmount(result.cgstAmount)}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  SGST ({transactionType === "INTRA_STATE" ? `${result.gstRate / 2}%` : "0%"})
                </dt>
                <dd className="font-medium text-[#172033] tabular-nums">
                  {formatInrAmount(result.sgstAmount)}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#667085]">
                  IGST ({transactionType === "INTER_STATE" ? `${result.gstRate}%` : "0%"})
                </dt>
                <dd className="font-medium text-[#172033] tabular-nums">
                  {formatInrAmount(result.igstAmount)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl bg-white border border-[#BFDBFE] p-4 flex items-center justify-between gap-4 shadow-2xs">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                {gu ? "ચૂકવવાની કુલ રકમ" : "Final Amount Payable"}
              </span>
              <span className="block text-[11px] text-[#667085] mt-0.5">
                {mode === "EXCLUSIVE"
                  ? "Taxable + GST"
                  : "Inclusive of GST"}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#172033] tabular-nums">
              {formatInrAmount(result.totalAmount)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
