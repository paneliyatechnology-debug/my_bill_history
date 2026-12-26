"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "../../../../../context/auth-context";
import { apiClient, extractList } from "../../../../../lib/api-client";
import { Keyboard, Settings, X, Search, Calendar } from "lucide-react";
import { CustomSelect } from "@/components/ui/dropdown-system";
import { formatDate } from "@/lib/date-utils";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { DEFAULT_PAYMENT_MODE, STANDARD_PAYMENT_MODES } from "@/lib/payment-modes";

interface PartyOption {
  id: string;
  name: string;
  phone?: string;
  type?: string;
  currentBalance?: number;
  balance?: number;
}

interface LedgerOption {
  id: string;
  name: string;
  isCashLedger?: boolean;
  isBankLedger?: boolean;
}

interface PendingPurchaseBill {
  id: string;
  vendorInvoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  grandTotal: number;
  balanceAmount: number;
  settle: string;
  discount: string;
  isSelected: boolean;
}

const PAYMENT_MODES = STANDARD_PAYMENT_MODES;

function formatInr(val: number | string): string {
  const num = Number(val) || 0;
  return (
    "₹ " +
    num.toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}

function formatPaymentDate(value?: string): string {
  return formatDate(value, "—");
}

export default function EditPaymentOutPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { lang, tenantContext } = useAuth();
  const voucherId = params?.id;

  // Reference data
  const [parties, setParties] = useState<PartyOption[]>([]);
  const [ledgers, setLedgers] = useState<LedgerOption[]>([]);

  // Form State
  const [partyId, setPartyId] = useState("");
  const [partyName, setPartyName] = useState("");
  const [partyBalance, setPartyBalance] = useState(0);

  const [paymentNumber, setPaymentNumber] = useState("1");
  const [voucherDate, setVoucherDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);
  const [paidFromAccountId, setPaidFromAccountId] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentOutDiscount, setPaymentOutDiscount] = useState("0");
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");

  // Invoices & Allocations
  const [bills, setBills] = useState<PendingPurchaseBill[]>([]);
  const [isLoadingBills, setIsLoadingBills] = useState(false);
  const [billSearchQuery, setBillSearchQuery] = useState("");

  // Status
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load existing voucher and reference data
  useEffect(() => {
    if (!voucherId || !tenantContext.companyId) return;

    async function loadInitial() {
      setIsLoadingInitial(true);
      try {
        const fetchAllLedgers = async () => {
          const all: LedgerOption[] = [];
          let page = 1;
          let totalPages = 1;
          do {
            const res: any = await apiClient
              .get<any>("/accounting/accounts", { limit: 1000, page, isActive: true })
              .catch(() => ({ data: [] }));
            all.push(...extractList<LedgerOption>(res));
            totalPages = Number(res?.totalPages || 1);
            page++;
          } while (page <= totalPages && page <= 20);
          return all;
        };

        const [existingVoucher, partiesRes, rawLedgers] = await Promise.all([
          apiClient.get<any>(`/purchases/payment-out/${voucherId}`),
          apiClient.get<any>("/masters/parties", { type: "SUPPLIER", limit: 1000 }),
          fetchAllLedgers(),
        ]);

        const partyList = extractList<PartyOption>(partiesRes);
        setParties(partyList);

        const cashBank = rawLedgers.filter(
          (l: any) =>
            l.isCashLedger ||
            l.isBankLedger ||
            l.group?.name?.toLowerCase().includes("bank") ||
            l.group?.name?.toLowerCase().includes("cash") ||
            l.name.toLowerCase().includes("cash") ||
            l.name.toLowerCase().includes("bank"),
        );
        setLedgers(cashBank.length > 0 ? cashBank : rawLedgers);

        if (existingVoucher) {
          setPartyId(existingVoucher.partyId || "");
          setPartyName(existingVoucher.partyName || "");
          setPaymentNumber(existingVoucher.paymentNumber || existingVoucher.voucherNumber || "1");
          if (existingVoucher.paymentDate || existingVoucher.voucherDate) {
            setVoucherDate(new Date(existingVoucher.paymentDate || existingVoucher.voucherDate).toISOString().slice(0, 10));
          }
          setPaymentMode(existingVoucher.paymentMode || "CASH");
          setAmountPaid(String(existingVoucher.amountPaid || ""));
          setPaymentOutDiscount(String(existingVoucher.discount || "0"));
          setReferenceNo(existingVoucher.referenceNo || "");
          setNotes(existingVoucher.narration || "");

          const partyObj = partyList.find((p) => p.id === existingVoucher.partyId);
          if (partyObj) {
            setPartyBalance(partyObj.currentBalance || partyObj.balance || 0);
          }

          // Load purchase invoices for this party and merge with existing allocations
          const purchasesRes = await apiClient.get<any>("/purchases/invoices", {
            partyId: existingVoucher.partyId,
            limit: 100,
          });
          const allBills = extractList<any>(purchasesRes);
          const existingAllocations = existingVoucher.allocations || [];
          const allocMap = new Map<string, { allocatedAmount: number; cashDiscount: number }>();
          for (const a of existingAllocations) {
            if (a.purchaseInvoiceId || a.purchaseInvoice?.id) {
              const pid = a.purchaseInvoiceId || a.purchaseInvoice?.id;
              allocMap.set(pid, {
                allocatedAmount: Number(a.allocatedAmount) || 0,
                cashDiscount: Number(a.cashDiscount) || 0,
              });
            }
          }

          const mergedBills: PendingPurchaseBill[] = allBills
            .map((b) => {
              const prev = allocMap.get(b.id);
              const grandTotal = Number(b.grandTotal) || 0;
              const paid = Number(b.paidAmount) || 0;
              // Add back previous allocation to pending balance
              const currentBal = b.balanceAmount !== undefined ? Number(b.balanceAmount) : Math.max(0, grandTotal - paid);
              const pendingBal = currentBal + (prev ? prev.allocatedAmount + prev.cashDiscount : 0);

              const isAllocated = !!prev && (prev.allocatedAmount > 0 || prev.cashDiscount > 0);
              return {
                id: b.id,
                vendorInvoiceNumber: b.vendorInvoiceNumber || b.invoiceNumber || "—",
                invoiceDate: b.invoiceDate,
                dueDate: b.dueDate || b.invoiceDate,
                grandTotal,
                balanceAmount: pendingBal,
                settle: prev && prev.allocatedAmount > 0 ? String(prev.allocatedAmount) : "",
                discount: prev && prev.cashDiscount > 0 ? String(prev.cashDiscount) : "",
                isSelected: isAllocated,
              };
            })
            .filter((b) => b.balanceAmount > 0.01 || b.isSelected);

          setBills(mergedBills);
        }
      } catch (err: any) {
        setErrorMessage(err.message || "Failed to load payment details.");
      } finally {
        setIsLoadingInitial(false);
      }
    }
    loadInitial();
  }, [voucherId, tenantContext.companyId]);

  // Handle Amount Paid change
  const handleAmountPaidChange = (newVal: string) => {
    setAmountPaid(newVal);
    const totalNumeric = parseFloat(newVal) || 0;
    if (totalNumeric <= 0) {
      setBills((prev) => prev.map((b) => ({ ...b, settle: "", isSelected: false })));
      return;
    }

    let remaining = totalNumeric;
    setBills((prev) =>
      prev.map((b) => {
        const disc = parseFloat(b.discount) || 0;
        const maxCanSettle = Math.max(0, b.balanceAmount - disc);
        if (remaining > 0 && maxCanSettle > 0) {
          const alloc = Math.min(remaining, maxCanSettle);
          remaining -= alloc;
          return {
            ...b,
            settle: alloc > 0 ? alloc.toFixed(2) : "",
            isSelected: alloc > 0,
          };
        }
        return {
          ...b,
          settle: "",
          isSelected: false,
        };
      }),
    );
  };

  // Toggle single bill selection
  const toggleBillSelect = (index: number) => {
    setBills((prev) => {
      const updated = [...prev];
      const target = { ...updated[index] };
      const currentlySelected = target.isSelected;

      if (!currentlySelected) {
        target.isSelected = true;
        const disc = parseFloat(target.discount) || 0;
        const pending = Math.max(0, target.balanceAmount - disc);
        target.settle = pending.toFixed(2);
      } else {
        target.isSelected = false;
        target.settle = "";
        target.discount = "";
      }
      updated[index] = target;

      const newTotal = updated.reduce((sum, b) => sum + (parseFloat(b.settle) || 0), 0);
      setAmountPaid(newTotal > 0 ? newTotal.toFixed(2) : "");
      return updated;
    });
  };

  // Toggle select all bills
  const toggleSelectAllBills = () => {
    const allSelected = bills.length > 0 && bills.every((b) => b.isSelected);
    setBills((prev) => {
      const updated = prev.map((b) => {
        if (!allSelected) {
          const disc = parseFloat(b.discount) || 0;
          const pending = Math.max(0, b.balanceAmount - disc);
          return { ...b, isSelected: true, settle: pending.toFixed(2) };
        }
        return { ...b, isSelected: false, settle: "", discount: "" };
      });
      const newTotal = updated.reduce((sum, b) => sum + (parseFloat(b.settle) || 0), 0);
      setAmountPaid(newTotal > 0 ? newTotal.toFixed(2) : "");
      return updated;
    });
  };

  const handlePaymentOutDiscountChange = (newVal: string) => {
    setPaymentOutDiscount(newVal);
    const totalDisc = parseFloat(newVal) || 0;

    setBills((prev) => {
      if (prev.length === 0) return prev;
      const hasSelected = prev.some((b) => b.isSelected);
      let remaining = totalDisc;
      const updated = prev.map((b) => {
        if (hasSelected && !b.isSelected) {
          return { ...b, discount: "" };
        }
        if (remaining <= 0) {
          return { ...b, discount: "" };
        }
        const currentSettle = parseFloat(b.settle) || 0;
        const maxDisc = b.balanceAmount;
        const allocDisc = Math.min(remaining, maxDisc);
        remaining -= allocDisc;
        const maxSettle = Math.max(0, b.balanceAmount - allocDisc);
        const adjustedSettle = currentSettle > maxSettle ? maxSettle : currentSettle;
        return {
          ...b,
          discount: allocDisc > 0 ? allocDisc.toFixed(2) : "",
          settle: adjustedSettle > 0 ? adjustedSettle.toFixed(2) : "",
          isSelected: adjustedSettle > 0 || allocDisc > 0,
        };
      });
      const newTotalPaid = updated.reduce((sum, b) => sum + (parseFloat(b.settle) || 0), 0);
      setAmountPaid(newTotalPaid > 0 ? newTotalPaid.toFixed(2) : "");
      return updated;
    });
  };

  const handleBillSettleChange = (index: number, val: string) => {
    setBills((prev) => {
      const updated = [...prev];
      const target = { ...updated[index] };
      target.settle = val;
      target.isSelected = (parseFloat(val) || 0) > 0 || (parseFloat(target.discount) || 0) > 0;
      updated[index] = target;

      const newTotal = updated.reduce((sum, b) => sum + (parseFloat(b.settle) || 0), 0);
      setAmountPaid(newTotal > 0 ? newTotal.toFixed(2) : "");
      return updated;
    });
  };

  const handleBillDiscountChange = (index: number, val: string) => {
    setBills((prev) => {
      const updated = [...prev];
      const target = { ...updated[index] };
      target.discount = val;
      const discNum = parseFloat(val) || 0;
      const maxCash = Math.max(0, target.balanceAmount - discNum);
      const currentCash = parseFloat(target.settle) || 0;
      if (currentCash > maxCash) {
        target.settle = maxCash > 0 ? maxCash.toFixed(2) : "";
      }
      updated[index] = target;

      const totalRowDiscounts = updated.reduce((sum, b) => sum + (parseFloat(b.discount) || 0), 0);
      setPaymentOutDiscount(totalRowDiscounts > 0 ? totalRowDiscounts.toFixed(2) : "0");

      const newTotal = updated.reduce((sum, b) => sum + (parseFloat(b.settle) || 0), 0);
      setAmountPaid(newTotal > 0 ? newTotal.toFixed(2) : "");
      return updated;
    });
  };

  const displayedBills = useMemo(() => {
    if (!billSearchQuery.trim()) return bills;
    const q = billSearchQuery.toLowerCase().trim();
    return bills.filter((b) => b.vendorInvoiceNumber.toLowerCase().includes(q));
  }, [bills, billSearchQuery]);

  const selectedInvoicesCount = useMemo(() => {
    return bills.filter((b) => b.isSelected).length;
  }, [bills]);

  const totalGrandTotal = useMemo(() => {
    return bills.reduce((sum, b) => sum + (b.isSelected ? b.grandTotal : 0), 0);
  }, [bills]);

  const totalDiscountSum = useMemo(() => {
    return bills.reduce((sum, b) => sum + (b.isSelected ? parseFloat(b.discount) || 0 : 0), 0);
  }, [bills]);

  const totalAmountPaidSum = useMemo(() => {
    return bills.reduce((sum, b) => sum + (b.isSelected ? parseFloat(b.settle) || 0 : 0), 0);
  }, [bills]);

  // Submit Handler
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage(null);

    const paidNum = parseFloat(amountPaid) || 0;
    const discNum = parseFloat(paymentOutDiscount) || 0;
    if (paidNum < 0 || discNum < 0 || (paidNum === 0 && discNum === 0)) {
      setErrorMessage("Please enter a valid non-negative amount paid or discount greater than 0.");
      return;
    }

    let totalBillSettled = 0;
    for (const b of bills) {
      const s = parseFloat(b.settle) || 0;
      const d = parseFloat(b.discount) || 0;
      if (s < 0 || d < 0) {
        setErrorMessage("Bill settlement and discount amounts cannot be negative.");
        return;
      }
      if (s + d - b.balanceAmount > 0.009) {
        setErrorMessage(`Settlement + discount for bill ${b.vendorInvoiceNumber} exceeds pending balance.`);
        return;
      }
      totalBillSettled += s;
    }
    if (totalBillSettled - paidNum > 0.009) {
      setErrorMessage("Total settled amount across bills cannot exceed amount paid.");
      return;
    }

    const allocationsPayload = bills
      .filter((b) => (parseFloat(b.settle) || 0) > 0 || (parseFloat(b.discount) || 0) > 0)
      .map((b) => ({
        purchaseInvoiceId: b.id,
        amount: parseFloat(b.settle) || 0,
        cashDiscount: parseFloat(b.discount) || 0,
      }));

    setIsSubmitting(true);
    try {
      await apiClient.put<any>(`/purchases/payment-out/${voucherId}`, {
        partyId,
        voucherDate,
        amount: paidNum,
        discount: discNum,
        paidFromAccountId: paidFromAccountId || undefined,
        paymentMode,
        paymentNumber: paymentNumber.trim() || undefined,
        referenceNo: referenceNo.trim() || undefined,
        narration: notes.trim() || undefined,
        allocations: allocationsPayload.length > 0 ? allocationsPayload : undefined,
      });

      router.push(`/purchases/payment-out/${voucherId}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to update payment out.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingInitial) {
    return (
      <div className="flex h-96 items-center justify-center font-sans bg-[#F4F5F7]">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span>Loading payment for editing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] font-sans pb-24">
      <form onSubmit={handleSubmit}>
        {/* 1. Top Header Bar: matches myownBillBookedit screenshot */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <Link
              href={`/purchases/payment-out/${voucherId}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 011.414 1.414L5.414 9H16a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
            </Link>
            <h1 className="text-[15px] font-semibold text-[#182230]">
              Record Payment Out #{paymentNumber}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              title="Keyboard shortcuts"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white h-9 px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => router.push(`/purchases/payment-out/${voucherId}`)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#0F172A] px-5 py-1.5 text-[13px] font-medium text-white shadow-xs hover:bg-[#1268D3] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-700 p-0.5" title="Dismiss">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="max-w-[1600px] mx-auto px-6 py-5 space-y-4">
          {/* 2. Top Card: Split Grid into Left & Right Panels matching screenshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Box: Party Name, Current Balance, Amount Paid, Discount */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  Party Name
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  {partyName}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Current Balance: ₹- {partyBalance.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[12px] font-medium text-slate-500 mb-1">
                    Amount Paid
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={amountPaid === "0" ? "" : amountPaid}
                    onChange={(e) => handleAmountPaidChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-normal text-slate-900 focus:border-[#1677E8] focus:outline-none h-10"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-500 mb-1 flex items-center gap-1">
                    <span>Payment Out Discount</span>
                    <span className="text-slate-400">ⓘ</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={paymentOutDiscount === "0" ? "" : paymentOutDiscount}
                    onChange={(e) => handlePaymentOutDiscountChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                  />
                </div>
              </div>
            </div>

            {/* Right Box: Payment Date, Mode, Number, Notes */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-500 mb-1">
                    Payment Date
                  </label>
                  <CustomDatePicker
                    value={voucherDate}
                    onChange={(val) => setVoucherDate(val)}
                    enforceFinancialYear
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-500 mb-1">
                    Payment Mode
                  </label>
                  <CustomSelect
                    value={paymentMode}
                    onChange={(val: any) => setPaymentMode(val)}
                    options={PAYMENT_MODES.map((m) => ({
                      value: m.value,
                      label: m.label,
                    }))}
                    triggerClassName="rounded-lg border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-500 mb-1">
                    Payment Out Number
                  </label>
                  <input
                    type="text"
                    value={paymentNumber}
                    onChange={(e) => setPaymentNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter Notes"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Lower Section: Settle invoices with this payment matching screenshot */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#182230]">
                Settle invoices with this payment
              </h2>

              <div className="flex items-center gap-2">
                {selectedInvoicesCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                    <span>{selectedInvoicesCount} Invoice Selected</span>
                    <button
                      type="button"
                      onClick={toggleSelectAllBills}
                      className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      title="Clear selection"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <div className="relative w-36">
                  <input
                    type="text"
                    value={billSearchQuery}
                    onChange={(e) => setBillSearchQuery(e.target.value)}
                    placeholder="Search invoice..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-1 pl-7 pr-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                  />
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-3 text-slate-400 pointer-events-none" />
                </div>

                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Select Date Range</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-left text-xs border-collapse">
                <thead className="bg-[#F8FAFC] border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={bills.length > 0 && bills.every((b) => b.isSelected)}
                        onChange={toggleSelectAllBills}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-teal-500"
                      />
                    </th>
                    <th className="px-4 py-2.5 whitespace-nowrap">Date ↕</th>
                    <th className="px-4 py-2.5 whitespace-nowrap">Due Date ↕</th>
                    <th className="px-4 py-2.5 whitespace-nowrap">Invoice #</th>
                    <th className="px-4 py-2.5 whitespace-nowrap">Invoice Amount</th>
                    <th className="px-4 py-2.5 text-right whitespace-nowrap">Discount</th>
                    <th className="px-4 py-2.5 text-right whitespace-nowrap">Amount Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {displayedBills.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                        No pending purchase bills found.
                      </td>
                    </tr>
                  ) : (
                    displayedBills.map((bill) => {
                      const realIdx = bills.findIndex((x) => x.id === bill.id);
                      return (
                        <tr
                          key={bill.id}
                          className={`hover:bg-slate-50/60 ${bill.isSelected ? "bg-teal-50/20" : ""}`}
                        >
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={bill.isSelected}
                              onChange={() => realIdx !== -1 && toggleBillSelect(realIdx)}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-[#1677E8]"
                            />
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {formatPaymentDate(bill.invoiceDate)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {bill.dueDate ? formatPaymentDate(bill.dueDate) : ""}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-900">
                            {bill.vendorInvoiceNumber}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-900">
                            <span>{formatInr(bill.grandTotal)}</span>
                            <span className="text-rose-500 text-[11px] ml-1.5 font-medium">
                              ({formatInr(bill.balanceAmount)} pending)
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <input
                              type="number"
                              step="any"
                              min="0"
                              value={bill.discount}
                              onChange={(e) => realIdx !== -1 && handleBillDiscountChange(realIdx, e.target.value)}
                              placeholder="Apply Discount"
                              className="w-24 rounded border border-slate-200 px-2 py-1 text-right text-[13px] focus:border-[#1677E8] focus:outline-none h-10"
                            />
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <input
                              type="number"
                              step="any"
                              min="0"
                              value={bill.settle}
                              onChange={(e) => realIdx !== -1 && handleBillSettleChange(realIdx, e.target.value)}
                              placeholder="0.00"
                              className="w-24 rounded border border-slate-200 px-2 py-1 text-right text-[13px] font-normal text-slate-900 focus:border-[#1677E8] focus:outline-none h-10"
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot className="bg-white border-t border-slate-200 font-semibold text-xs text-slate-800">
                  <tr>
                    <td colSpan={4} className="px-4 py-3">
                      Total
                    </td>
                    <td className="px-4 py-3">
                      {totalGrandTotal > 0 ? formatInr(totalGrandTotal) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatInr(totalDiscountSum)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatInr(totalAmountPaidSum)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
