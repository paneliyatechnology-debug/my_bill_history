"use client";

import React, { useState, useMemo } from "react";
import { trackSeoEvent } from "@/lib/analytics-events";

export function ProfitCalculatorClient() {
  const [costPrice, setCostPrice] = useState(500);
  const [sellingPrice, setSellingPrice] = useState(750);
  const [expenses, setExpenses] = useState(50);
  const [quantity, setQuantity] = useState(10);

  const result = useMemo(() => {
    const c = Math.max(0, Number(costPrice) || 0);
    const s = Math.max(0, Number(sellingPrice) || 0);
    const e = Math.max(0, Number(expenses) || 0);
    const q = Math.max(1, Number(quantity) || 1);

    const grossProfitPerUnit = s - c;
    const netProfitPerUnit = s - c - e;
    const grossMarginPct = s > 0 ? (grossProfitPerUnit / s) * 100 : 0;
    const netMarginPct = s > 0 ? (netProfitPerUnit / s) * 100 : 0;
    const markupPct = c > 0 ? (grossProfitPerUnit / c) * 100 : 0;

    return {
      grossProfitPerUnit,
      netProfitPerUnit,
      totalRevenue: s * q,
      totalCost: (c + e) * q,
      totalNetProfit: netProfitPerUnit * q,
      grossMarginPct,
      netMarginPct,
      markupPct,
    };
  }, [costPrice, sellingPrice, expenses, quantity]);

  const fmt = (n: number) =>
    `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <section
      aria-label="Profit Margin & Markup Calculator"
      className="bg-white rounded-2xl border border-[#E5EAF1] shadow-sm p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-6 space-y-4">
        <h2
          className="text-xl font-bold text-[#172033]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Enter Product & Cost Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-[#667085]">
            Cost Price per Unit (₹)
            <input
              type="number"
              min={0}
              value={costPrice}
              onChange={(e) => {
                setCostPrice(Number(e.target.value));
                trackSeoEvent("tool_usage", { tool: "profit_calculator" });
              }}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2.5 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Selling Price per Unit (₹)
            <input
              type="number"
              min={0}
              value={sellingPrice}
              onChange={(e) => setSellingPrice(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2.5 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Other Expenses / Unit (₹)
            <input
              type="number"
              min={0}
              value={expenses}
              onChange={(e) => setExpenses(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2.5 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Units Sold
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2.5 text-sm text-[#172033]"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1] p-5 sm:p-6 space-y-4">
        <h3
          className="text-base font-semibold text-[#172033]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Profitability Breakdown
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-3.5">
            <div className="text-xs text-[#667085]">Gross Margin</div>
            <div className="text-xl font-bold text-[#2563EB] tabular-nums">
              {result.grossMarginPct.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-3.5">
            <div className="text-xs text-[#667085]">Markup %</div>
            <div className="text-xl font-bold text-[#172033] tabular-nums">
              {result.markupPct.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-3.5">
            <div className="text-xs text-[#667085]">Net Profit / Unit</div>
            <div
              className={`text-lg font-bold tabular-nums ${
                result.netProfitPerUnit >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {fmt(result.netProfitPerUnit)}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-3.5">
            <div className="text-xs text-[#667085]">Net Margin</div>
            <div className="text-lg font-bold text-[#172033] tabular-nums">
              {result.netMarginPct.toFixed(2)}%
            </div>
          </div>
        </div>
        <div className="pt-2 border-t border-[#E5EAF1] space-y-1.5 text-xs sm:text-sm">
          <div className="flex justify-between text-[#667085]">
            <span>Total Revenue ({quantity} units)</span>
            <span className="font-semibold text-[#172033] tabular-nums">
              {fmt(result.totalRevenue)}
            </span>
          </div>
          <div className="flex justify-between text-[#667085]">
            <span>Total Cost & Expenses</span>
            <span className="font-semibold text-[#172033] tabular-nums">
              {fmt(result.totalCost)}
            </span>
          </div>
          <div className="flex justify-between font-bold text-[#172033]">
            <span>Total Net Profit</span>
            <span
              className={`tabular-nums ${
                result.totalNetProfit >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {fmt(result.totalNetProfit)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
