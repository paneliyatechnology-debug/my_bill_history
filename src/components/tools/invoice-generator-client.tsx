"use client";

import React, { useState, useMemo } from "react";
import { Plus, Trash2, Printer, RotateCcw } from "lucide-react";
import { trackSeoEvent } from "@/lib/analytics-events";

interface LineItem {
  id: string;
  name: string;
  hsn: string;
  qty: number;
  rate: number;
  gstRate: number;
}

export function InvoiceGeneratorClient({
  defaultGstMode = false,
}: {
  defaultGstMode?: boolean;
}) {
  const [gstEnabled, setGstEnabled] = useState(defaultGstMode);
  const [interState, setInterState] = useState(false);
  const [currency, setCurrency] = useState<"₹" | "$" | "£" | "AED ">("₹");
  const [invoiceNo, setInvoiceNo] = useState("INV/26-27/001");
  const [invoiceDate, setInvoiceDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [sellerName, setSellerName] = useState("Your Business Name");
  const [sellerGstin, setSellerGstin] = useState("24AABCU9603R1ZM");
  const [sellerAddress, setSellerAddress] = useState("Ahmedabad, Gujarat");
  const [buyerName, setBuyerName] = useState("Customer / Company Name");
  const [buyerGstin, setBuyerGstin] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("Mumbai, Maharashtra");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [items, setItems] = useState<LineItem[]>([
    {
      id: "1",
      name: "Product or Service Item",
      hsn: "8471",
      qty: 2,
      rate: 1500,
      gstRate: 18,
    },
  ]);

  const totals = useMemo(() => {
    let taxable = 0;
    let totalTax = 0;
    const computed = items.map((item) => {
      const lineTaxable = Math.max(0, item.qty) * Math.max(0, item.rate);
      const rate = gstEnabled ? Math.max(0, item.gstRate) : 0;
      const lineTax = (lineTaxable * rate) / 100;
      taxable += lineTaxable;
      totalTax += lineTax;
      return {
        ...item,
        lineTaxable,
        lineTax,
        lineTotal: lineTaxable + lineTax,
      };
    });
    const cgst = gstEnabled && !interState ? totalTax / 2 : 0;
    const sgst = gstEnabled && !interState ? totalTax / 2 : 0;
    const igst = gstEnabled && interState ? totalTax : 0;
    return {
      computed,
      taxable,
      totalTax,
      cgst,
      sgst,
      igst,
      grandTotal: taxable + totalTax,
    };
  }, [items, gstEnabled, interState]);

  const fmt = (val: number) =>
    `${currency}${val.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: "",
        hsn: "",
        qty: 1,
        rate: 0,
        gstRate: 18,
      },
    ]);
    trackSeoEvent("tool_usage", {
      tool: defaultGstMode ? "gst_invoice_generator" : "invoice_generator",
      action: "add_item",
    });
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const handlePrint = () => {
    trackSeoEvent("tool_usage", {
      tool: defaultGstMode ? "gst_invoice_generator" : "invoice_generator",
      action: "print_pdf",
    });
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleReset = () => {
    setItems([
      {
        id: "1",
        name: "Product or Service Item",
        hsn: "8471",
        qty: 2,
        rate: 1500,
        gstRate: 18,
      },
    ]);
    setNotes("Thank you for your business.");
  };

  return (
    <section
      aria-label="Free Online Invoice Generator Tool"
      className="bg-white rounded-2xl border border-[#E5EAF1] shadow-sm p-5 sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5EAF1] pb-4 print:hidden">
        <div>
          <h2
            className="text-xl font-bold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {gstEnabled ? "GST Tax Invoice Builder" : "Online Invoice Builder"}
          </h2>
          <p className="text-xs text-[#667085]">
            Fill in your business, customer, and item details below—no signup required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172033] bg-[#F7F9FC] border border-[#E5EAF1] px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={gstEnabled}
              onChange={(e) => setGstEnabled(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
            <span>Include GST</span>
          </label>
          {gstEnabled && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172033] bg-[#F7F9FC] border border-[#E5EAF1] px-3 py-2 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={interState}
                onChange={(e) => setInterState(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB]"
              />
              <span>Inter-State (IGST)</span>
            </label>
          )}
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as "₹" | "$" | "£" | "AED ")}
            className="text-xs font-medium text-[#172033] bg-[#F7F9FC] border border-[#E5EAF1] px-2.5 py-2 rounded-xl"
          >
            <option value="₹">INR (₹)</option>
            <option value="$">USD ($)</option>
            <option value="£">GBP (£)</option>
            <option value="AED ">AED</option>
          </select>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-[#172033] bg-white border border-[#E5EAF1] px-3 py-2 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 rounded-xl cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Party & Metadata Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2 p-4 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
            Seller Details
          </span>
          <input
            type="text"
            value={sellerName}
            onChange={(e) => setSellerName(e.target.value)}
            placeholder="Business Name"
            className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-sm text-[#172033]"
          />
          {gstEnabled && (
            <input
              type="text"
              value={sellerGstin}
              onChange={(e) => setSellerGstin(e.target.value.toUpperCase())}
              placeholder="Seller GSTIN"
              className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs font-mono text-[#172033]"
            />
          )}
          <input
            type="text"
            value={sellerAddress}
            onChange={(e) => setSellerAddress(e.target.value)}
            placeholder="City, State"
            className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs text-[#667085]"
          />
        </div>

        <div className="space-y-2 p-4 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
            Bill To (Customer)
          </span>
          <input
            type="text"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Customer Name"
            className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-sm text-[#172033]"
          />
          {gstEnabled && (
            <input
              type="text"
              value={buyerGstin}
              onChange={(e) => setBuyerGstin(e.target.value.toUpperCase())}
              placeholder="Buyer GSTIN (Optional for B2C)"
              className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs font-mono text-[#172033]"
            />
          )}
          <input
            type="text"
            value={buyerAddress}
            onChange={(e) => setBuyerAddress(e.target.value)}
            placeholder="Customer Address / State"
            className="w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs text-[#667085]"
          />
        </div>

        <div className="space-y-2 p-4 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
            Invoice Info
          </span>
          <label className="block text-xs text-[#667085]">
            Invoice No.
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-sm font-mono text-[#172033]"
            />
          </label>
          <label className="block text-xs text-[#667085]">
            Invoice Date
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5EAF1] bg-white px-3 py-1.5 text-xs text-[#172033]"
            />
          </label>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5EAF1]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#F7F9FC] text-[#667085] border-b border-[#E5EAF1]">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Item / Description</th>
              {gstEnabled && <th className="py-2.5 px-3 font-semibold w-24">HSN/SAC</th>}
              <th className="py-2.5 px-3 font-semibold w-20">Qty</th>
              <th className="py-2.5 px-3 font-semibold w-28">Rate</th>
              {gstEnabled && <th className="py-2.5 px-3 font-semibold w-24">GST %</th>}
              <th className="py-2.5 px-3 font-semibold text-right w-32">Amount</th>
              <th className="py-2.5 px-2 w-10 print:hidden" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF1]">
            {totals.computed.map((item) => (
              <tr key={item.id}>
                <td className="p-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    placeholder="Item name"
                    className="w-full rounded-lg border border-[#E5EAF1] px-2.5 py-1.5 text-xs sm:text-sm text-[#172033]"
                  />
                </td>
                {gstEnabled && (
                  <td className="p-2">
                    <input
                      type="text"
                      value={item.hsn}
                      onChange={(e) => updateItem(item.id, { hsn: e.target.value })}
                      placeholder="HSN"
                      className="w-full rounded-lg border border-[#E5EAF1] px-2 py-1.5 text-xs font-mono text-[#172033]"
                    />
                  </td>
                )}
                <td className="p-2">
                  <input
                    type="number"
                    min={0}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E5EAF1] px-2 py-1.5 text-xs sm:text-sm text-[#172033]"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[#E5EAF1] px-2 py-1.5 text-xs sm:text-sm text-[#172033]"
                  />
                </td>
                {gstEnabled && (
                  <td className="p-2">
                    <select
                      value={item.gstRate}
                      onChange={(e) => updateItem(item.id, { gstRate: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#E5EAF1] bg-white px-2 py-1.5 text-xs text-[#172033]"
                    >
                      {[0, 5, 12, 18, 28].map((r) => (
                        <option key={r} value={r}>
                          {r}%
                        </option>
                      ))}
                    </select>
                  </td>
                )}
                <td className="p-2 text-right font-semibold text-[#172033] tabular-nums">
                  {fmt(item.lineTotal)}
                </td>
                <td className="p-2 text-center print:hidden">
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
        <div className="w-full md:w-1/2 space-y-3">
          <button
            type="button"
            onClick={addItem}
            className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-blue-100 border border-[#BFDBFE] px-3.5 py-2 rounded-xl cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Line Item</span>
          </button>
          <div>
            <label className="block text-xs font-medium text-[#667085] mb-1">
              Notes / Terms
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-xs text-[#172033]"
            />
          </div>
        </div>

        <div className="w-full md:w-72 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between text-[#667085]">
            <span>Taxable Subtotal</span>
            <span className="font-medium text-[#172033] tabular-nums">
              {fmt(totals.taxable)}
            </span>
          </div>
          {gstEnabled && !interState && (
            <>
              <div className="flex justify-between text-[#667085]">
                <span>CGST</span>
                <span className="tabular-nums">{fmt(totals.cgst)}</span>
              </div>
              <div className="flex justify-between text-[#667085]">
                <span>SGST</span>
                <span className="tabular-nums">{fmt(totals.sgst)}</span>
              </div>
            </>
          )}
          {gstEnabled && interState && (
            <div className="flex justify-between text-[#667085]">
              <span>IGST</span>
              <span className="tabular-nums">{fmt(totals.igst)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-[#E5EAF1] font-bold text-base text-[#172033]">
            <span>Grand Total</span>
            <span className="text-[#2563EB] tabular-nums">{fmt(totals.grandTotal)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
