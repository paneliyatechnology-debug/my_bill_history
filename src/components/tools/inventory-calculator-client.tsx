"use client";

import React, { useState, useMemo } from "react";
import { trackSeoEvent } from "@/lib/analytics-events";

export function InventoryCalculatorClient() {
  const [annualDemand, setAnnualDemand] = useState(2400);
  const [orderingCost, setOrderingCost] = useState(350);
  const [holdingCost, setHoldingCost] = useState(25);
  const [avgDailySales, setAvgDailySales] = useState(8);
  const [maxDailySales, setMaxDailySales] = useState(14);
  const [leadTimeDays, setLeadTimeDays] = useState(5);
  const [maxLeadTimeDays, setMaxLeadTimeDays] = useState(7);

  const metrics = useMemo(() => {
    const D = Math.max(0, Number(annualDemand) || 0);
    const S = Math.max(0, Number(orderingCost) || 0);
    const H = Math.max(0.01, Number(holdingCost) || 0.01);
    const eoq = Math.round(Math.sqrt((2 * D * S) / H));
    const safetyStock = Math.max(
      0,
      Math.round(maxDailySales * maxLeadTimeDays - avgDailySales * leadTimeDays),
    );
    const reorderPoint = Math.round(avgDailySales * leadTimeDays + safetyStock);
    const ordersPerYear = eoq > 0 ? D / eoq : 0;

    return { eoq, safetyStock, reorderPoint, ordersPerYear };
  }, [
    annualDemand,
    orderingCost,
    holdingCost,
    avgDailySales,
    maxDailySales,
    leadTimeDays,
    maxLeadTimeDays,
  ]);

  return (
    <section
      aria-label="Inventory EOQ and Reorder Point Calculator"
      className="bg-white rounded-2xl border border-[#E5EAF1] shadow-sm p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-6 space-y-4">
        <h2
          className="text-xl font-bold text-[#172033]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Stock & Demand Parameters
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-[#667085]">
            Annual Demand (Units)
            <input
              type="number"
              min={0}
              value={annualDemand}
              onChange={(e) => {
                setAnnualDemand(Number(e.target.value));
                trackSeoEvent("tool_usage", { tool: "inventory_calculator" });
              }}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Ordering Cost / PO (₹)
            <input
              type="number"
              min={0}
              value={orderingCost}
              onChange={(e) => setOrderingCost(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Annual Holding Cost / Unit (₹)
            <input
              type="number"
              min={1}
              value={holdingCost}
              onChange={(e) => setHoldingCost(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Avg. Daily Sales (Units)
            <input
              type="number"
              min={0}
              value={avgDailySales}
              onChange={(e) => setAvgDailySales(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Max Daily Sales (Units)
            <input
              type="number"
              min={0}
              value={maxDailySales}
              onChange={(e) => setMaxDailySales(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#E5EAF1] px-3.5 py-2 text-sm text-[#172033]"
            />
          </label>
          <label className="block text-xs font-medium text-[#667085]">
            Avg / Max Lead Time (Days)
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                aria-label="Average Lead Time Days"
                className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033]"
              />
              <input
                type="number"
                min={0}
                value={maxLeadTimeDays}
                onChange={(e) => setMaxLeadTimeDays(Number(e.target.value))}
                aria-label="Maximum Lead Time Days"
                className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033]"
              />
            </div>
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1] p-5 sm:p-6 space-y-4">
        <h3
          className="text-base font-semibold text-[#172033]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Recommended Stock Levels
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-4">
            <div className="text-xs text-[#667085]">Economic Order Qty (EOQ)</div>
            <div className="text-2xl font-bold text-[#2563EB] tabular-nums">
              {metrics.eoq} units
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-4">
            <div className="text-xs text-[#667085]">Reorder Point (ROP)</div>
            <div className="text-2xl font-bold text-emerald-600 tabular-nums">
              {metrics.reorderPoint} units
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-4">
            <div className="text-xs text-[#667085]">Safety Stock</div>
            <div className="text-xl font-bold text-[#172033] tabular-nums">
              {metrics.safetyStock} units
            </div>
          </div>
          <div className="rounded-xl bg-white border border-[#E5EAF1] p-4">
            <div className="text-xs text-[#667085]">Orders / Year</div>
            <div className="text-xl font-bold text-[#172033] tabular-nums">
              {metrics.ordersPerYear.toFixed(1)}
            </div>
          </div>
        </div>
        <p className="text-xs text-[#667085] leading-relaxed">
          Place a purchase order of <strong>{metrics.eoq} units</strong> whenever available stock
          reaches <strong>{metrics.reorderPoint} units</strong> to prevent stockouts while minimizing
          holding costs.
        </p>
      </div>
    </section>
  );
}
