"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../../context/auth-context";
import { apiClient, extractList } from "../../../../lib/api-client";
import { ArrowLeft, Plus, Trash2, Save, Check, AlertCircle } from "lucide-react";
import { CustomCombobox } from "@/components/ui/dropdown-system";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { DEFAULT_PAYMENT_MODE, getPaymentModeOptions } from "@/lib/payment-modes";

interface PartyOption {
  id: string;
  name: string;
  gstin?: string;
  stateCode?: string;
  type?: string;
}

interface ItemOption {
  id: string;
  name: string;
  hsnCode?: string;
  taxRate?: number;
  purchaseRate?: number;
  retailPrice?: number;
}

interface PurchaseItemRow {
  itemId: string;
  hsnCode: string;
  quantity: number | "";
  unitPrice: number | "";
  taxRate: number;
}

const INDIAN_STATES = [
  { code: "24", name: "Gujarat (24)" },
  { code: "27", name: "Maharashtra (27)" },
  { code: "29", name: "Karnataka (29)" },
  { code: "07", name: "Delhi (07)" },
  { code: "33", name: "Tamil Nadu (33)" },
  { code: "08", name: "Rajasthan (08)" },
  { code: "09", name: "Uttar Pradesh (09)" },
  { code: "19", name: "West Bengal (19)" },
  { code: "23", name: "Madhya Pradesh (23)" },
  { code: "36", name: "Telangana (36)" },
];

export default function EditPurchaseInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { lang, currentCompany } = useAuth();

  const [parties, setParties] = useState<PartyOption[]>([]);
  const [items, setItems] = useState<ItemOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [partyId, setPartyId] = useState("");
  const [vendorInvoiceNumber, setVendorInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [placeOfSupply, setPlaceOfSupply] = useState(currentCompany?.stateCode || "24");
  const [notes, setNotes] = useState("");
  const [existingPaidAmount, setExistingPaidAmount] = useState(0);

  const [freightAmount, setFreightAmount] = useState<number | "">("");
  const [freightTaxRate, setFreightTaxRate] = useState<number>(0);
  const [vehicleNo, setVehicleNo] = useState("");
  const [transportMode, setTransportMode] = useState("");
  const [newPaymentAmount, setNewPaymentAmount] = useState<number | "">("");
  const [newPaymentMode, setNewPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);

  const [rows, setRows] = useState<PurchaseItemRow[]>([]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [invRes, partiesRes, itemsRes] = await Promise.all([
          apiClient.get<any>(`/purchases/invoices/${id}`),
          apiClient.get<any>("/masters/parties?limit=500"),
          apiClient.get<any>("/masters/items?limit=500&view=summary"),
        ]);
        if (!active) return;

        const allParties = extractList<PartyOption>(partiesRes);
        setParties(allParties);
        setItems(extractList<ItemOption>(itemsRes));

        setPartyId(invRes.partyId || invRes.party?.id || "");
        setVendorInvoiceNumber(invRes.vendorInvoiceNumber || "");
        setInvoiceDate(
          invRes.invoiceDate
            ? new Date(invRes.invoiceDate).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0]
        );
        setDueDate(
          invRes.dueDate
            ? new Date(invRes.dueDate).toISOString().split("T")[0]
            : ""
        );
        setPlaceOfSupply(invRes.placeOfSupply || currentCompany?.stateCode || "24");
        setNotes(invRes.notes || "");
        setExistingPaidAmount(Number(invRes.paidAmount || 0));

        const shipAddr: any = invRes.shippingAddress || {};
        const loadedFreight = Number(
          invRes.freightAmount ?? shipAddr.freightAmount ?? shipAddr.freight ?? 0
        );
        setFreightAmount(loadedFreight > 0 ? loadedFreight : "");
        setFreightTaxRate(Number(invRes.freightTaxRate ?? shipAddr.freightTaxRate ?? 0));
        setVehicleNo(shipAddr.vehicleNo || invRes.vehicleNumber || "");
        setTransportMode(shipAddr.transportMode || "");

        const loadedRows: PurchaseItemRow[] = (invRes.items || []).map((line: any) => ({
          itemId: line.itemId || line.item?.id || "",
          hsnCode: line.hsnCode || line.item?.hsnCode || "",
          quantity: Number(line.quantity || 1),
          unitPrice: Number(line.unitPrice ?? line.rate ?? 0),
          taxRate: Number(line.taxRate ?? line.item?.taxRate ?? 0),
        }));
        setRows(
          loadedRows.length > 0
            ? loadedRows
            : [{ itemId: "", hsnCode: "", quantity: 1, unitPrice: 0, taxRate: 18 }]
        );
      } catch (err: any) {
        if (active) {
          setError(err?.message || "Failed to load purchase invoice details.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, currentCompany?.stateCode]);

  const companyState = currentCompany?.stateCode || "24";
  const isInterState = companyState !== placeOfSupply;

  const { totalTaxable, totalCgst, totalSgst, totalIgst, freightVal, freightTax, grandTotal, roundOff } =
    useMemo(() => {
      let taxable = 0;
      let cgst = 0;
      let sgst = 0;
      let igst = 0;

      for (const r of rows) {
        const qty = Number(r.quantity) || 0;
        const rate = Number(r.unitPrice) || 0;
        const taxR = Number(r.taxRate) || 0;
        const lineTaxable = Number((qty * rate).toFixed(2));
        taxable += lineTaxable;

        if (taxR > 0) {
          if (isInterState) {
            igst += Number(((lineTaxable * taxR) / 100).toFixed(2));
          } else {
            const half = Number(((lineTaxable * taxR) / 200).toFixed(2));
            cgst += half;
            sgst += half;
          }
        }
      }

      const fVal = Number(freightAmount) || 0;
      let fTax = 0;
      if (fVal > 0 && freightTaxRate > 0) {
        fTax = Number(((fVal * freightTaxRate) / 100).toFixed(2));
        if (isInterState) {
          igst += fTax;
        } else {
          const halfF = Number((fTax / 2).toFixed(2));
          cgst += halfF;
          sgst += Number((fTax - halfF).toFixed(2));
        }
      }

      const rawTotal = taxable + cgst + sgst + igst + fVal;
      const gTotal = Math.round(rawTotal);
      const rOff = Number((gTotal - rawTotal).toFixed(2));

      return {
        totalTaxable: taxable,
        totalCgst: cgst,
        totalSgst: sgst,
        totalIgst: igst,
        freightVal: fVal,
        freightTax: fTax,
        grandTotal: gTotal,
        roundOff: rOff,
      };
    }, [rows, isInterState, freightAmount, freightTaxRate]);

  const pendingBalance = Math.max(0, grandTotal - existingPaidAmount);
  const newPayVal = Math.max(0, Number(newPaymentAmount) || 0);
  const remainingAfterNewPay = Math.max(0, pendingBalance - newPayVal);

  const dueDays = useMemo(() => {
    if (!invoiceDate || !dueDate) return 0;
    const start = new Date(`${invoiceDate}T00:00:00`);
    const end = new Date(`${dueDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
    return Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }, [invoiceDate, dueDate]);

  const handleDueDaysChange = (daysVal: string) => {
    const days = Math.max(0, parseInt(daysVal || "0", 10) || 0);
    if (!invoiceDate) return;
    const base = new Date(`${invoiceDate}T00:00:00`);
    if (Number.isNaN(base.getTime())) return;
    base.setDate(base.getDate() + days);
    const yyyy = base.getFullYear();
    const mm = String(base.getMonth() + 1).padStart(2, "0");
    const dd = String(base.getDate()).padStart(2, "0");
    setDueDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleRowChange = (index: number, field: keyof PurchaseItemRow, value: any) => {
    setRows((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        if (field === "itemId") {
          const matched = items.find((it) => it.id === value);
          return {
            ...row,
            itemId: value,
            hsnCode: matched?.hsnCode || row.hsnCode || "",
            unitPrice:
              matched?.purchaseRate !== undefined
                ? Number(matched.purchaseRate)
                : matched?.retailPrice !== undefined
                  ? Number(matched.retailPrice)
                  : row.unitPrice,
            taxRate: matched?.taxRate !== undefined ? Number(matched.taxRate) : row.taxRate,
          };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { itemId: "", hsnCode: "", quantity: 1, unitPrice: 0, taxRate: 18 },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!partyId) {
      setError(lang === "gu" ? "કૃપા કરીને સપ્લાયર પસંદ કરો." : "Please select a supplier.");
      return;
    }
    if (!vendorInvoiceNumber.trim()) {
      setError(lang === "gu" ? "વેન્ડર બિલ નંબર જરૂરી છે." : "Vendor invoice number is required.");
      return;
    }
    if (rows.some((r) => !r.itemId || Number(r.quantity) <= 0)) {
      setError(
        lang === "gu"
          ? "તમામ આઇટમ્સમાં આઇટમ અને 0 થી વધુ જથ્થો હોવો જોઈએ."
          : "All rows must have an item selected and quantity > 0."
      );
      return;
    }
    if (newPayVal > pendingBalance + 0.01) {
      setError(
        lang === "gu"
          ? `નવી ચુકવણી રકમ (₹${newPayVal.toFixed(2)}) બાકી રકમ (₹${pendingBalance.toFixed(2)}) થી વધુ ન હોઈ શકે.`
          : `New payment amount (₹${newPayVal.toFixed(2)}) cannot exceed remaining balance (₹${pendingBalance.toFixed(2)}).`
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        partyId,
        vendorInvoiceNumber: vendorInvoiceNumber.trim(),
        invoiceDate: new Date(invoiceDate).toISOString(),
        dueDate: dueDate
          ? new Date(dueDate.includes("T") ? dueDate : `${dueDate}T00:00:00.000Z`).toISOString()
          : undefined,
        placeOfSupply,
        notes: notes.trim() || undefined,
        freightAmount: freightVal > 0 ? freightVal : 0,
        freightTaxRate: freightVal > 0 ? freightTaxRate : 0,
        vehicleNumber: vehicleNo.trim() || undefined,
        transportMode: transportMode.trim() || undefined,
        shippingAddress: {
          freight: freightVal,
          freightAmount: freightVal,
          freightTaxRate,
          ...(vehicleNo.trim() ? { vehicleNo: vehicleNo.trim() } : {}),
          ...(transportMode.trim() ? { transportMode: transportMode.trim() } : {}),
        },
        items: rows.map((r) => ({
          itemId: r.itemId,
          hsnCode: r.hsnCode || "1001",
          quantity: Number(r.quantity),
          unitPrice: Number(r.unitPrice) || 0,
          taxRate: Number(r.taxRate) || 0,
        })),
      };

      await apiClient.put(`/purchases/invoices/${id}`, payload);
      if (newPayVal > 0) {
        await apiClient.post(`/purchases/invoices/${id}/payments`, {
          amount: newPayVal,
          paymentMode: newPaymentMode,
          paymentDate: new Date().toISOString(),
          notes: "Payment recorded while editing purchase bill",
        });
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("refresh-notifications"));
      }
      router.push(`/purchases/invoices/${id}`);
    } catch (err: any) {
      setError(err?.message || "Failed to update purchase invoice.");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500 space-y-3">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold">
          {lang === "gu" ? "ખરીદી બિલ લોડ થઈ રહ્યું છે..." : "Loading purchase bill details..."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/purchases/invoices/${id}`}
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {lang === "gu" ? "ખરીદી બિલ સુધારો" : "Edit Purchase Bill"}
            </h1>
            <p className="text-xs text-slate-500">
              {vendorInvoiceNumber ? `Bill #${vendorInvoiceNumber}` : "Update supplier bill & items"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/purchases/invoices/${id}`}
            className="h-9 px-3.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-[13px] font-medium rounded-xl inline-flex items-center transition-colors"
          >
            {lang === "gu" ? "રદ કરો" : "Cancel"}
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-9 px-4 bg-[#1677E8] hover:bg-[#1268D3] text-white text-[13px] font-semibold rounded-xl shadow-xs flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSubmitting
                ? lang === "gu"
                  ? "સાચવી રહ્યું છે..."
                  : "Saving..."
                : lang === "gu"
                  ? "ફેરફારો સાચવો"
                  : "Save Changes"}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bill Header Details */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "સપ્લાયર / પાર્ટી *" : "Supplier / Party *"}
          </label>
          <CustomCombobox
            value={partyId}
            onChange={(val) => {
              setPartyId(val);
              const matched = parties.find((p) => p.id === val);
              if (matched?.stateCode) {
                setPlaceOfSupply(matched.stateCode);
              }
            }}
            options={parties.map((p) => ({
              value: p.id,
              label: p.name,
              subLabel: p.gstin ? `GSTIN: ${p.gstin}` : undefined,
            }))}
            placeholder="Select supplier..."
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "વેન્ડર બિલ નંબર *" : "Vendor Bill No. *"}
          </label>
          <input
            type="text"
            value={vendorInvoiceNumber}
            onChange={(e) => setVendorInvoiceNumber(e.target.value)}
            required
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-[#1677E8] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
          </label>
          <select
            value={placeOfSupply}
            onChange={(e) => setPlaceOfSupply(e.target.value)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-[#1677E8] focus:outline-none"
          >
            {INDIAN_STATES.map((st) => (
              <option key={st.code} value={st.code}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "બિલ તારીખ" : "Bill Date"}
          </label>
          <CustomDatePicker value={invoiceDate} onChange={setInvoiceDate} enforceFinancialYear />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "ચુકવણી તારીખ" : "Due Date"}
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <CustomDatePicker value={dueDate} onChange={setDueDate} enforceFinancialYear />
            </div>
            <div className="flex items-center gap-1 h-10 px-2.5 bg-blue-50 border border-blue-200 rounded-xl shrink-0">
              <input
                type="number"
                min="0"
                value={dueDays}
                onChange={(e) => handleDueDaysChange(e.target.value)}
                className="w-10 text-right bg-transparent text-xs font-bold text-blue-700 focus:outline-none tabular-nums"
                title="Payment terms in days"
              />
              <span className="text-[11px] font-semibold text-blue-700">Days</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "ફ્રેઇટ (₹)" : "Freight (₹)"}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={freightAmount}
            onChange={(e) =>
              setFreightAmount(e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))
            }
            placeholder="0.00"
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-[#1677E8] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            {lang === "gu" ? "વાહન નંબર" : "Vehicle No."}
          </label>
          <input
            type="text"
            value={vehicleNo}
            onChange={(e) => setVehicleNo(e.target.value)}
            placeholder="e.g. GJ-01-AB-1234"
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-[#1677E8] focus:outline-none"
          />
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            {lang === "gu" ? "આઇટમ્સ" : "Bill Items"}
          </h2>
          <button
            type="button"
            onClick={handleAddRow}
            className="h-8 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === "gu" ? "આઇટમ ઉમેરો" : "Add Row"}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 min-w-[240px]">Item</th>
                <th className="py-2.5 px-3 w-28">HSN</th>
                <th className="py-2.5 px-3 w-24 text-right">Qty</th>
                <th className="py-2.5 px-3 w-32 text-right">Rate (₹)</th>
                <th className="py-2.5 px-3 w-24 text-right">Tax %</th>
                <th className="py-2.5 px-3 w-32 text-right">Amount (₹)</th>
                <th className="py-2.5 px-3 w-12 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, idx) => {
                const lineTaxable = (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0);
                const lineTotal = lineTaxable * (1 + (Number(r.taxRate) || 0) / 100);
                return (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2 px-3">
                      <CustomCombobox
                        value={r.itemId}
                        onChange={(val) => handleRowChange(idx, "itemId", val)}
                        options={items.map((it) => ({
                          value: it.id,
                          label: it.name,
                          subLabel: it.hsnCode ? `HSN: ${it.hsnCode}` : undefined,
                        }))}
                        placeholder="Select item..."
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={r.hsnCode}
                        onChange={(e) => handleRowChange(idx, "hsnCode", e.target.value)}
                        className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-lg text-xs focus:border-[#1677E8] focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        value={r.quantity}
                        onChange={(e) =>
                          handleRowChange(
                            idx,
                            "quantity",
                            e.target.value === "" ? "" : Number(e.target.value)
                          )
                        }
                        className="w-full h-9 px-2.5 text-right bg-white border border-slate-200 rounded-lg text-xs tabular-nums focus:border-[#1677E8] focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={r.unitPrice}
                        onChange={(e) =>
                          handleRowChange(
                            idx,
                            "unitPrice",
                            e.target.value === "" ? "" : Number(e.target.value)
                          )
                        }
                        className="w-full h-9 px-2.5 text-right bg-white border border-slate-200 rounded-lg text-xs tabular-nums focus:border-[#1677E8] focus:outline-none"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <select
                        value={r.taxRate}
                        onChange={(e) => handleRowChange(idx, "taxRate", Number(e.target.value))}
                        className="w-full h-9 px-2 bg-white border border-slate-200 rounded-lg text-xs text-right focus:border-[#1677E8] focus:outline-none"
                      >
                        {[0, 5, 12, 18, 28].map((rate) => (
                          <option key={rate} value={rate}>
                            {rate}%
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-slate-900 tabular-nums">
                      ₹{lineTotal.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(idx)}
                        disabled={rows.length <= 1}
                        className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                        title="Remove Row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes & Summary */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start justify-between gap-6">
        <div className="w-full md:max-w-md space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              {lang === "gu" ? "નોંધ" : "Notes"}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional purchase notes..."
              className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:border-[#1677E8] focus:outline-none"
            />
          </div>
          {existingPaidAmount > 0 && (
            <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-800 text-xs">
              <span className="font-bold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Already Paid Amount:</span>
              </span>{" "}
              ₹{existingPaidAmount.toFixed(2)}
            </div>
          )}
          {pendingBalance > 0.01 && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  {lang === "gu" ? "નવી ચુકવણી ઉમેરો" : "Add New Payment"}
                </span>
                <button
                  type="button"
                  onClick={() => setNewPaymentAmount(Number(pendingBalance.toFixed(2)))}
                  className="text-[11px] font-semibold text-[#1677E8] hover:underline cursor-pointer"
                >
                  Pay Remaining (₹{pendingBalance.toFixed(2)})
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    max={pendingBalance}
                    step="any"
                    value={newPaymentAmount}
                    onChange={(e) =>
                      setNewPaymentAmount(
                        e.target.value === "" ? "" : Math.max(0, Number(e.target.value))
                      )
                    }
                    placeholder="0.00"
                    className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-900 tabular-nums focus:border-[#1677E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Payment Mode</label>
                  <select
                    value={newPaymentMode}
                    onChange={(e) => setNewPaymentMode(e.target.value)}
                    className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:border-[#1677E8] focus:outline-none"
                  >
                    {getPaymentModeOptions({ upiValue: "UPI_QR", includeCard: true }).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="w-full md:w-80 space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
          <div className="flex justify-between text-slate-700">
            <span>Taxable Value:</span>
            <span className="tabular-nums font-semibold text-slate-900">
              ₹{totalTaxable.toFixed(2)}
            </span>
          </div>
          {!isInterState ? (
            <>
              <div className="flex justify-between text-slate-700">
                <span>CGST:</span>
                <span className="tabular-nums text-slate-900">₹{totalCgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>SGST:</span>
                <span className="tabular-nums text-slate-900">₹{totalSgst.toFixed(2)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-slate-700">
              <span>IGST:</span>
              <span className="tabular-nums text-slate-900">₹{totalIgst.toFixed(2)}</span>
            </div>
          )}
          {freightVal > 0 && (
            <div className="flex justify-between text-slate-700">
              <span>Freight{freightTax > 0 ? " (+Tax)" : ""}:</span>
              <span className="tabular-nums text-slate-900">₹{freightVal.toFixed(2)}</span>
            </div>
          )}
          {roundOff !== 0 && (
            <div className="flex justify-between text-slate-700">
              <span>Round-off:</span>
              <span className="tabular-nums text-slate-900">₹{roundOff.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-200 text-sm">
            <span>Grand Total:</span>
            <span className="tabular-nums text-primary text-base">₹{grandTotal.toFixed(2)}</span>
          </div>
          {existingPaidAmount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold pt-1">
              <span>Less: Already Paid:</span>
              <span className="tabular-nums">-₹{existingPaidAmount.toFixed(2)}</span>
            </div>
          )}
          {newPayVal > 0 && (
            <div className="flex justify-between text-blue-700 font-semibold">
              <span>Less: New Payment:</span>
              <span className="tabular-nums">-₹{newPayVal.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-amber-900 pt-1 border-t border-slate-200">
            <span>Balance Payable:</span>
            <span className="tabular-nums">₹{remainingAfterNewPay.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </form>
  );
}
