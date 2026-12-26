"use client";

import React, { useEffect, useMemo, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../../context/auth-context";
import { apiClient, extractList } from "../../../../lib/api-client";
import { Keyboard, Settings, X, FileText, Search, Calendar } from "lucide-react";
import { CustomSelect } from "@/components/ui/dropdown-system";
import { formatDate } from "@/lib/date-utils";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { ShortcutsModal } from "@/components/invoice/shortcuts-modal";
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

function CreatePaymentOutForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, tenantContext } = useAuth();

  const [paramPartyId, setParamPartyId] = useState<string>(
    () =>
      searchParams?.get("partyId") ||
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("partyId") || ""
        : ""),
  );
  const [paramBillId, setParamBillId] = useState<string>(
    () =>
      searchParams?.get("billId") ||
      searchParams?.get("invoiceId") ||
      searchParams?.get("id") ||
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("billId") ||
        new URLSearchParams(window.location.search).get("invoiceId") ||
        new URLSearchParams(window.location.search).get("id") ||
        ""
        : ""),
  );
  const [paramAmount, setParamAmount] = useState<string>(
    () =>
      searchParams?.get("amount") ||
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("amount") || ""
        : ""),
  );

  // Sync params from URL or searchParams
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlParty = searchParams?.get("partyId") || urlParams.get("partyId") || "";
      const urlBill =
        searchParams?.get("billId") ||
        searchParams?.get("invoiceId") ||
        searchParams?.get("id") ||
        urlParams.get("billId") ||
        urlParams.get("invoiceId") ||
        urlParams.get("id") ||
        "";
      const urlAmt = searchParams?.get("amount") || urlParams.get("amount") || "";
      if (urlParty) setParamPartyId(urlParty);
      if (urlBill) setParamBillId(urlBill);
      if (urlAmt) setParamAmount(urlAmt);
    }
  }, [searchParams]);

  // If billId is provided without partyId, resolve party & amount from purchase bill
  useEffect(() => {
    if (!paramPartyId && paramBillId) {
      apiClient
        .get<any>(`/purchases/invoices/${paramBillId}`)
        .catch(() => apiClient.get<any>(`/purchases/bills/${paramBillId}`))
        .then((res: any) => {
          const bill = res?.data || res;
          const resolvedParty = bill?.partyId || bill?.supplierId;
          if (resolvedParty) {
            setParamPartyId(resolvedParty);
            setPartyId(resolvedParty);
          }
          if (!paramAmount && (bill?.balanceAmount || bill?.grandTotal)) {
            const bal = Number(bill.balanceAmount) || Number(bill.grandTotal) || 0;
            if (bal > 0) setParamAmount(String(bal));
          }
        })
        .catch((err) => console.error("Could not auto-resolve bill party:", err));
    }
  }, [paramPartyId, paramBillId, paramAmount]);

  // Reference data
  const [parties, setParties] = useState<PartyOption[]>([]);
  const [ledgers, setLedgers] = useState<LedgerOption[]>([]);

  // Form State
  const [partyId, setPartyId] = useState<string>(() => paramPartyId);
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchQuery, setPartySearchQuery] = useState("");
  const partyDropdownRef = useRef<HTMLDivElement>(null);
  const partySearchInputRef = useRef<HTMLInputElement>(null);

  const [paymentNumber, setPaymentNumber] = useState("1");
  const [voucherDate, setVoucherDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);
  const [paidFromAccountId, setPaidFromAccountId] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentOutDiscount, setPaymentOutDiscount] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");
  const [chequeDate, setChequeDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [chequeBankName, setChequeBankName] = useState("");
  const [bankTransferType, setBankTransferType] = useState("NEFT");
  const [upiVpa, setUpiVpa] = useState("");
  const [notes, setNotes] = useState("");

  // Invoices & Allocations
  const [bills, setBills] = useState<PendingPurchaseBill[]>([]);
  const [isLoadingBills, setIsLoadingBills] = useState(false);
  const [billSearchQuery, setBillSearchQuery] = useState("");
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const dateRangeRef = useRef<HTMLDivElement>(null);
  const initialAutoSettledRef = useRef(false);

  // Sync paramPartyId if it changes
  useEffect(() => {
    if (paramPartyId && paramPartyId !== partyId) {
      setPartyId(paramPartyId);
    }
  }, [paramPartyId]);

  useEffect(() => {
    if (!isDateRangeOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dateRangeRef.current && !dateRangeRef.current.contains(e.target as Node)) {
        setIsDateRangeOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [isDateRangeOpen]);

  // Filter Cash vs Bank accounts based on selected Payment Mode
  const paidFromAccounts = useMemo(() => {
    const activeLedgers = ledgers.filter((l: any) => l.isActive !== false);
    if (paymentMode === "CASH") {
      const cash = activeLedgers.filter((l: any) => l.isCashLedger || /cash/i.test(l.name));
      return cash.length > 0 ? cash : activeLedgers;
    }
    const banks = activeLedgers.filter(
      (l: any) =>
        l.isBankLedger ||
        l.group?.name?.toLowerCase().includes("bank") ||
        (/bank|upi/i.test(l.name) && !l.isCashLedger),
    );
    return banks.length > 0 ? banks : activeLedgers;
  }, [ledgers, paymentMode]);

  useEffect(() => {
    if (paidFromAccounts.length === 0) return;
    if (!paidFromAccounts.some((acc) => acc.id === paidFromAccountId)) {
      setPaidFromAccountId(paidFromAccounts[0].id);
    }
  }, [paidFromAccounts, paidFromAccountId]);

  // Settings modal state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [settingsPrefix, setSettingsPrefix] = useState("PAY-");
  const [settingsSequence, setSettingsSequence] = useState("1");
  const [enablePrefix, setEnablePrefix] = useState(true);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load parties & ledgers
  useEffect(() => {
    if (!tenantContext.companyId) return;
    let cancelled = false;
    async function loadData() {
      try {
        const fetchAllLedgers = async () => {
          const all: LedgerOption[] = [];
          let page = 1;
          let totalPages = 1;
          do {
            const res: any = await apiClient
              .get<any>("/accounting/ledgers", { limit: 1000, page, view: "dropdown", isActive: true })
              .catch(() => apiClient.get<any>("/accounting/accounts", { limit: 1000, page, view: "dropdown", isActive: true }))
              .catch(() => ({ data: [] }));
            all.push(...extractList<LedgerOption>(res));
            totalPages = Number(res?.totalPages || 1);
            page++;
          } while (page <= totalPages && page <= 20);
          return all;
        };

        const [partiesRes, allRawLedgers, nextNumRes] = await Promise.all([
          apiClient.get<any>("/masters/parties", { type: "SUPPLIER", limit: 1000 }),
          fetchAllLedgers(),
          apiClient.get<any>("/purchases/payment-out", { limit: 1 }).catch(() => null),
        ]);
        if (cancelled) return;

        const partyList = extractList<PartyOption>(partiesRes);

        // If partyId was passed from URL and not present in supplier list,
        // fetch it directly by ID to ensure it is available for selection
        if (paramPartyId && !partyList.some((p) => p.id === paramPartyId)) {
          try {
            const directParty: any = await apiClient.get(`/masters/parties/${paramPartyId}`);
            const pObj = directParty?.data || directParty;
            if (pObj && pObj.id) {
              partyList.unshift({
                id: pObj.id,
                name: pObj.name,
                phone: pObj.phone,
                type: pObj.type,
                currentBalance: pObj.currentBalance ?? pObj.balance ?? 0,
                balance: pObj.currentBalance ?? pObj.balance ?? 0,
              });
            }
          } catch (pErr) {
            console.error("Failed to load party by id:", pErr);
          }
        }

        setParties(partyList);
        if (paramPartyId) {
          setPartyId(paramPartyId);
        }

        const rawLedgers = allRawLedgers.filter(
          (l: any) => l.isActive !== false,
        );
        const cashBank = rawLedgers.filter(
          (l: any) =>
            l.isCashLedger ||
            l.isBankLedger ||
            l.group?.name?.toLowerCase().includes("bank") ||
            l.group?.name?.toLowerCase().includes("cash") ||
            l.name.toLowerCase().includes("cash") ||
            l.name.toLowerCase().includes("bank") ||
            l.name.toLowerCase().includes("upi"),
        );
        setLedgers(cashBank.length > 0 ? cashBank : rawLedgers);
        if (cashBank.length > 0) {
          const cashAcc = cashBank.find((l) => l.isCashLedger || l.name.toLowerCase().includes("cash"));
          setPaidFromAccountId(cashAcc ? cashAcc.id : cashBank[0].id);
        }

        const nextSeq = nextNumRes?.nextNumber || "1";
        const savedSettings = localStorage.getItem("payment_out_quick_settings");
        if (savedSettings) {
          try {
            const parsed = JSON.parse(savedSettings);
            if (parsed.prefix !== undefined) setSettingsPrefix(parsed.prefix);
            if (parsed.sequence !== undefined) setSettingsSequence(parsed.sequence);
            if (parsed.enablePrefix !== undefined) setEnablePrefix(parsed.enablePrefix);

            const backendSeq = parseInt(String(nextSeq).replace(/\D+/g, ""), 10) || 1;
            const storedSeq = parseInt(String(parsed.sequence || "1"), 10) || 1;
            const effectiveSeq = Math.max(backendSeq, storedSeq);
            setSettingsSequence(String(effectiveSeq));

            if (parsed.enablePrefix && parsed.prefix) {
              setPaymentNumber(`${parsed.prefix}${effectiveSeq}`);
              return;
            }
            setPaymentNumber(String(effectiveSeq));
            return;
          } catch { }
        }
        setPaymentNumber(nextSeq);
      } catch (err: any) {
        console.error("Error loading reference data:", err);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [tenantContext.companyId, paramPartyId]);

  // Load pending purchase bills when party changes
  useEffect(() => {
    if (!partyId || !tenantContext.companyId) {
      setBills([]);
      return;
    }
    let cancelled = false;
    async function fetchPendingBills() {
      setIsLoadingBills(true);
      try {
        const res = await apiClient.get<any>("/purchases/invoices", {
          partyId,
          limit: 100,
        });
        if (cancelled) return;
        const allBills = extractList<any>(res);
        const pending = allBills
          .map((bill) => {
            const grandTotal = Number(bill.grandTotal) || 0;
            const paid = Number(bill.paidAmount) || 0;
            const bal =
              bill.balanceAmount !== undefined
                ? Number(bill.balanceAmount)
                : Math.max(0, grandTotal - paid);
            return {
              id: bill.id,
              vendorInvoiceNumber: bill.vendorInvoiceNumber || bill.invoiceNumber || "—",
              invoiceDate: bill.invoiceDate,
              dueDate: bill.dueDate || bill.invoiceDate,
              grandTotal,
              balanceAmount: bal,
              settle: "",
              discount: "",
              isSelected: false,
            };
          })
          .filter((b) => b.balanceAmount > 0.01 || b.id === paramBillId);

        // If paramBillId was supplied and not found in pending, fetch it directly
        if (
          paramBillId &&
          !initialAutoSettledRef.current &&
          !pending.some((b) => b.id === paramBillId || b.vendorInvoiceNumber === paramBillId)
        ) {
          try {
            const singleBill: any = await apiClient
              .get<any>(`/purchases/${paramBillId}`)
              .catch(() => apiClient.get<any>(`/purchases/invoices/${paramBillId}`));
            if (singleBill && singleBill.id) {
              const grandTotal = Number(singleBill.grandTotal) || 0;
              const paid = Number(singleBill.paidAmount) || 0;
              const bal =
                singleBill.balanceAmount !== undefined
                  ? Number(singleBill.balanceAmount)
                  : Math.max(0, grandTotal - paid);
              pending.unshift({
                id: singleBill.id,
                vendorInvoiceNumber: singleBill.vendorInvoiceNumber || singleBill.invoiceNumber || "—",
                invoiceDate: singleBill.invoiceDate,
                dueDate: singleBill.dueDate || singleBill.invoiceDate,
                grandTotal,
                balanceAmount: bal > 0 ? bal : grandTotal,
                settle: "",
                discount: "",
                isSelected: false,
              });
            }
          } catch (bErr) {
            console.error("Could not fetch bill by ID:", bErr);
          }
        }

        // Auto-select bill and allocate amount if redirected from dashboard
        if (!initialAutoSettledRef.current) {
          const paramAmt = parseFloat(paramAmount) || 0;
          const targetBill = paramBillId
            ? pending.find((b) => b.id === paramBillId || b.vendorInvoiceNumber === paramBillId)
            : null;

          if (targetBill) {
            const settleAmt =
              paramAmt > 0 ? Math.min(paramAmt, targetBill.balanceAmount) : targetBill.balanceAmount;
            targetBill.isSelected = true;
            targetBill.settle = settleAmt > 0 ? settleAmt.toFixed(2) : "";
            setAmountPaid(settleAmt > 0 ? settleAmt.toFixed(2) : "");
            initialAutoSettledRef.current = true;
          } else if (paramAmt > 0) {
            setAmountPaid(paramAmt.toFixed(2));
            let remaining = paramAmt;
            pending.forEach((b) => {
              const disc = parseFloat(b.discount) || 0;
              const maxCanSettle = Math.max(0, b.balanceAmount - disc);
              if (remaining > 0 && maxCanSettle > 0) {
                const alloc = Math.min(remaining, maxCanSettle);
                remaining -= alloc;
                b.settle = alloc > 0 ? alloc.toFixed(2) : "";
                b.isSelected = alloc > 0;
              }
            });
            initialAutoSettledRef.current = true;
          }
        } else {
          const currentPaid = parseFloat(amountPaid) || 0;
          if (currentPaid > 0) {
            let remaining = currentPaid;
            pending.forEach((b) => {
              const disc = parseFloat(b.discount) || 0;
              const maxCanSettle = Math.max(0, b.balanceAmount - disc);
              if (remaining > 0 && maxCanSettle > 0) {
                const alloc = Math.min(remaining, maxCanSettle);
                remaining -= alloc;
                b.settle = alloc > 0 ? alloc.toFixed(2) : "";
                b.isSelected = alloc > 0;
              }
            });
          }
        }

        setBills(pending);
      } catch (err) {
        console.error("Error loading pending bills:", err);
      } finally {
        if (!cancelled) setIsLoadingBills(false);
      }
    }
    fetchPendingBills();
    return () => {
      cancelled = true;
    };
  }, [partyId, paramBillId, paramAmount, tenantContext.companyId]);

  // Click outside listener for party dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (partyDropdownRef.current && !partyDropdownRef.current.contains(event.target as Node)) {
        setIsPartyDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedParty = useMemo(
    () => parties.find((p) => p.id === partyId),
    [parties, partyId],
  );

  const filteredParties = useMemo(() => {
    if (!partySearchQuery.trim()) return parties;
    const q = partySearchQuery.toLowerCase().trim();
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone && p.phone.includes(q)),
    );
  }, [parties, partySearchQuery]);

  // Handle Amount Paid auto-allocation
  const handleAmountPaidChange = (newVal: string) => {
    setAmountPaid(newVal);
    const totalNumeric = parseFloat(newVal) || 0;

    if (totalNumeric <= 0) {
      setBills((prev) =>
        prev.map((b) => ({ ...b, settle: "", isSelected: false })),
      );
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
    const q = billSearchQuery.toLowerCase().trim();
    const startTs = filterStartDate ? new Date(`${filterStartDate}T00:00:00`).getTime() : null;
    const endTs = filterEndDate ? new Date(`${filterEndDate}T23:59:59`).getTime() : null;

    return bills.filter((b) => {
      if (q && !b.vendorInvoiceNumber.toLowerCase().includes(q)) return false;
      if (startTs !== null || endTs !== null) {
        const bTime = new Date(b.invoiceDate).getTime();
        if (!Number.isNaN(bTime)) {
          if (startTs !== null && bTime < startTs) return false;
          if (endTs !== null && bTime > endTs) return false;
        }
      }
      return true;
    });
  }, [bills, billSearchQuery, filterStartDate, filterEndDate]);

  const applyDatePreset = (preset: "ALL" | "TODAY" | "LAST_7" | "LAST_30" | "THIS_MONTH") => {
    const now = new Date();
    const toYmd = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    if (preset === "ALL") {
      setFilterStartDate("");
      setFilterEndDate("");
    } else if (preset === "TODAY") {
      const t = toYmd(now);
      setFilterStartDate(t);
      setFilterEndDate(t);
    } else if (preset === "LAST_7") {
      const s = new Date(now);
      s.setDate(s.getDate() - 7);
      setFilterStartDate(toYmd(s));
      setFilterEndDate(toYmd(now));
    } else if (preset === "LAST_30") {
      const s = new Date(now);
      s.setDate(s.getDate() - 30);
      setFilterStartDate(toYmd(s));
      setFilterEndDate(toYmd(now));
    } else if (preset === "THIS_MONTH") {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      setFilterStartDate(toYmd(s));
      setFilterEndDate(toYmd(now));
    }
    setIsDateRangeOpen(false);
  };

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

    if (!partyId) {
      setErrorMessage(lang === "gu" ? "કૃપા કરીને વેપારી (Party) પસંદ કરો." : "Please select a supplier party.");
      return;
    }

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

    if (paymentMode === "CHEQUE" && !chequeNumber.trim()) {
      setErrorMessage("Please enter the Cheque Number.");
      return;
    }

    let computedReference = referenceNo.trim() || undefined;
    if (paymentMode === "CHEQUE") {
      computedReference = [
        `Cheque #${chequeNumber.trim()}`,
        chequeDate ? `Dated ${chequeDate}` : "",
        chequeBankName.trim() ? chequeBankName.trim() : "",
      ]
        .filter(Boolean)
        .join(" • ");
    } else if (paymentMode === "BANK_TRANSFER") {
      computedReference = [
        bankTransferType,
        referenceNo.trim() ? `Ref: ${referenceNo.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" • ");
    } else if (paymentMode === "UPI") {
      computedReference =
        [
          referenceNo.trim() ? `UPI Ref: ${referenceNo.trim()}` : "",
          upiVpa.trim() ? `VPA: ${upiVpa.trim()}` : "",
        ]
          .filter(Boolean)
          .join(" • ") || undefined;
    }

    setIsSubmitting(true);
    try {
      const idempotencyKey = `pay-out-${partyId}-${voucherDate}-${paidNum}-${allocationsPayload.length}-${Date.now()}`;
      const res = await apiClient.post<any>(
        "/purchases/payment-out",
        {
          partyId,
          voucherDate,
          amount: paidNum,
          discount: discNum,
          paidFromAccountId: paidFromAccountId || undefined,
          paymentMode,
          paymentNumber: paymentNumber.trim() || undefined,
          referenceNo: computedReference,
          narration: notes.trim() || undefined,
          allocations: allocationsPayload.length > 0 ? allocationsPayload : undefined,
        },
        undefined,
        idempotencyKey,
      );

      // Advance sequence in localStorage for next payment out
      try {
        const saved = localStorage.getItem("payment_out_quick_settings");
        if (saved) {
          const parsed = JSON.parse(saved);
          const usedNumber = res?.voucherNumber || res?.paymentNumber || paymentNumber;
          const match = String(usedNumber).match(/(\d+)$/);
          const usedSeq = match ? parseInt(match[1], 10) : (Number(parsed.sequence) || 1);
          localStorage.setItem("payment_out_quick_settings", JSON.stringify({
            ...parsed,
            sequence: usedSeq + 1,
          }));
        }
      } catch { }

      router.push(`/purchases/payment-out/${res.id}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to record payment out.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] font-sans pb-24">
      <form onSubmit={handleSubmit}>
        {/* 1. Top Header Bar: matches myownBillBooklayout */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <Link
              href="/purchases/payment-out"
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
              onClick={() => setIsShortcutsOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
              title="Keyboard shortcuts"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white h-9 px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => router.push("/purchases/payment-out")}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#0F172A] px-5 py-1.5 text-[13px] font-medium text-white shadow-xs hover:bg-[#1268D3] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-700 p-0.5">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="max-w-[1600px] mx-auto px-6 py-5 space-y-4">
          {/* 2. Top Split Cards matching myownBillBookscreenshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Box: Party Name, Balance, Amount Paid, Discount */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="relative" ref={partyDropdownRef}>
                <label className="block text-[12px] font-medium text-slate-500 mb-1">
                  Party Name
                </label>

                {selectedParty ? (
                  <div>
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900">
                      <span>{selectedParty.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPartyId("");
                          setBills([]);
                        }}
                        className="text-slate-400 hover:text-slate-600 p-0.5"
                        title="Clear party"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Current Balance: ₹- {(selectedParty.currentBalance || selectedParty.balance || 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                ) : partyId ? (
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900">
                    <span className="flex items-center gap-2 text-slate-500 font-medium">
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent" />
                      <span>Loading party...</span>
                    </span>
                  </div>
                ) : (
                  <div>
                    <div
                      onClick={() => {
                        setIsPartyDropdownOpen(true);
                        setTimeout(() => partySearchInputRef.current?.focus(), 50);
                      }}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-400 cursor-pointer hover:border-slate-300"
                    >
                      <span>Select Party</span>
                      <span className="text-[10px] text-slate-400">▼</span>
                    </div>

                    {isPartyDropdownOpen && (
                      <div className="absolute left-0 right-0 z-40 mt-1 rounded-xl border border-slate-200 bg-white shadow-xl">
                        <div className="p-2 border-b border-slate-100">
                          <input
                            ref={partySearchInputRef}
                            type="text"
                            value={partySearchQuery}
                            onChange={(e) => setPartySearchQuery(e.target.value)}
                            placeholder="Search supplier..."
                            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto p-1 text-xs">
                          {filteredParties.length === 0 ? (
                            <div className="px-3 py-4 text-center text-slate-400">
                              No suppliers found
                            </div>
                          ) : (
                            filteredParties.map((p) => (
                              <div
                                key={p.id}
                                onClick={() => {
                                  setPartyId(p.id);
                                  setIsPartyDropdownOpen(false);
                                  setPartySearchQuery("");
                                }}
                                className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-slate-50 cursor-pointer"
                              >
                                <div>
                                  <div className="font-semibold text-slate-900">{p.name}</div>
                                  {p.phone && <div className="text-[11px] text-slate-400">{p.phone}</div>}
                                </div>
                                <div className="text-right">
                                  <span className="text-[11px] font-medium text-amber-600">
                                    {formatInr(p.currentBalance || p.balance || 0)}
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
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
                    enforceFinancialYear
                    onChange={(val) => setVoucherDate(val)}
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

              {paymentMode === "CHEQUE" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-lg border border-blue-100 bg-blue-50/40 p-3 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Cheque Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={chequeNumber}
                      onChange={(e) => setChequeNumber(e.target.value)}
                      placeholder="e.g. 123456"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-9"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Cheque Date
                    </label>
                    <CustomDatePicker
                      value={chequeDate}
                      onChange={(val) => setChequeDate(val)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={chequeBankName}
                      onChange={(e) => setChequeBankName(e.target.value)}
                      placeholder="e.g. HDFC / SBI"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-9"
                    />
                  </div>
                  {paidFromAccounts.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Pay From Bank
                      </label>
                      <CustomSelect
                        value={paidFromAccountId}
                        onChange={(val: any) => setPaidFromAccountId(val)}
                        options={paidFromAccounts.map((acc) => ({
                          value: acc.id,
                          label: acc.name,
                        }))}
                        triggerClassName="rounded-lg border-slate-200 bg-white h-9"
                      />
                    </div>
                  )}
                </div>
              )}

              {paymentMode === "BANK_TRANSFER" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Transfer Mode
                    </label>
                    <CustomSelect
                      value={bankTransferType}
                      onChange={(val: any) => setBankTransferType(val)}
                      options={[
                        { value: "NEFT", label: "NEFT" },
                        { value: "RTGS", label: "RTGS" },
                        { value: "IMPS", label: "IMPS" },
                        { value: "OTHER", label: "Other Bank Transfer" },
                      ]}
                      triggerClassName="rounded-lg border-slate-200 bg-white h-9"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      UTR / Transaction Ref No.
                    </label>
                    <input
                      type="text"
                      value={referenceNo}
                      onChange={(e) => setReferenceNo(e.target.value)}
                      placeholder="e.g. UTR1234567890"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-9"
                    />
                  </div>
                  {paidFromAccounts.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Pay From Bank
                      </label>
                      <CustomSelect
                        value={paidFromAccountId}
                        onChange={(val: any) => setPaidFromAccountId(val)}
                        options={paidFromAccounts.map((acc) => ({
                          value: acc.id,
                          label: acc.name,
                        }))}
                        triggerClassName="rounded-lg border-slate-200 bg-white h-9"
                      />
                    </div>
                  )}
                </div>
              )}

              {paymentMode === "UPI" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-emerald-100 bg-emerald-50/40 p-3 animate-in fade-in duration-150">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      UPI Transaction / Ref ID
                    </label>
                    <input
                      type="text"
                      value={referenceNo}
                      onChange={(e) => setReferenceNo(e.target.value)}
                      placeholder="e.g. 432198765432"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-9"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Payee UPI ID (VPA)
                    </label>
                    <input
                      type="text"
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="e.g. vendor@okicici"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-9"
                    />
                  </div>
                  {paidFromAccounts.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Pay From Bank
                      </label>
                      <CustomSelect
                        value={paidFromAccountId}
                        onChange={(val: any) => setPaidFromAccountId(val)}
                        options={paidFromAccounts.map((acc) => ({
                          value: acc.id,
                          label: acc.name,
                        }))}
                        triggerClassName="rounded-lg border-slate-200 bg-white h-9"
                      />
                    </div>
                  )}
                </div>
              )}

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

          {/* 3. Lower Section: Settle invoices with this payment */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            {!partyId ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1677E8] mb-2">
                  <FileText className="w-6 h-6 stroke-[1.75]" />
                </div>
                <h3 className="text-[15px] font-semibold text-slate-800">No party selected!</h3>
                <p className="text-xs text-slate-500 mt-0.5 mb-3">
                  Select party to see pending invoices
                </p>
                <button
                  type="button"
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    setIsPartyDropdownOpen(true);
                    setTimeout(() => partySearchInputRef.current?.focus(), 50);
                  }}
                  className="rounded-lg bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1268D3] cursor-pointer"
                >
                  Select Party
                </button>
              </div>
            ) : (
              <>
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

                    <div className="relative" ref={dateRangeRef}>
                      <button
                        type="button"
                        onClick={() => setIsDateRangeOpen((prev) => !prev)}
                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 h-10 text-[13px] font-medium transition-colors cursor-pointer ${filterStartDate || filterEndDate
                            ? "border-[#1677E8] bg-blue-50 text-[#1677E8]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                      >
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {filterStartDate || filterEndDate
                            ? `${filterStartDate ? formatDate(filterStartDate) : "..."} - ${filterEndDate ? formatDate(filterEndDate) : "..."}`
                            : "Select Date Range"}
                        </span>
                        {(filterStartDate || filterEndDate) && (
                          <span
                            role="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFilterStartDate("");
                              setFilterEndDate("");
                            }}
                            className="ml-1 rounded-full p-0.5 hover:bg-blue-100"
                            title="Clear date filter"
                          >
                            <X className="w-3 h-3" />
                          </span>
                        )}
                      </button>

                      {isDateRangeOpen && (
                        <div className="absolute right-0 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl z-50 space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { key: "ALL", label: "All" },
                              { key: "TODAY", label: "Today" },
                              { key: "LAST_7", label: "Last 7d" },
                              { key: "LAST_30", label: "Last 30d" },
                              { key: "THIS_MONTH", label: "This Month" },
                            ].map((p) => (
                              <button
                                key={p.key}
                                type="button"
                                onClick={() => applyDatePreset(p.key as any)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-blue-50 hover:text-[#1677E8] text-slate-700 transition-colors cursor-pointer"
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                From Date
                              </label>
                              <CustomDatePicker
                                value={filterStartDate}
                                onChange={(val) => setFilterStartDate(val)}
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                To Date
                              </label>
                              <CustomDatePicker
                                value={filterEndDate}
                                onChange={(val) => setFilterEndDate(val)}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() => {
                                setFilterStartDate("");
                                setFilterEndDate("");
                                setIsDateRangeOpen(false);
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                            >
                              Clear
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsDateRangeOpen(false)}
                              className="px-3 py-1 text-xs font-semibold text-white bg-[#1677E8] hover:bg-[#1268D3] rounded-md cursor-pointer"
                            >
                              Apply
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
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
                                  value={bill.discount === "0" ? "" : bill.discount}
                                  onChange={(e) => realIdx !== -1 && handleBillDiscountChange(realIdx, e.target.value)}
                                  placeholder="0.00"
                                  className="w-24 rounded border border-slate-200 px-2 py-1 text-right text-[13px] focus:border-[#1677E8] focus:outline-none h-10"
                                />
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={bill.settle === "0" ? "" : bill.settle}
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
              </>
            )}
          </div>
        </div>
      </form>

      {/* Quick Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-2xs p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-[15px] font-semibold text-slate-900">Quick Payment Out Settings</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure prefix and automatic sequencing for vendor payments
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                title="Close settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800">
                    Payment Out Prefix & Sequence Number
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Automatically generate sequential voucher numbers
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enablePrefix}
                    onChange={(e) => setEnablePrefix(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
                </label>
              </div>

              {enablePrefix && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Prefix</label>
                    <input
                      type="text"
                      value={settingsPrefix}
                      onChange={(e) => setSettingsPrefix(e.target.value)}
                      placeholder="e.g. PAY-"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Sequence Number</label>
                    <input
                      type="text"
                      value={settingsSequence}
                      onChange={(e) => setSettingsSequence(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-[#1677E8] focus:outline-none h-10"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="rounded-lg border border-slate-200 h-9 px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem(
                    "payment_out_quick_settings",
                    JSON.stringify({
                      prefix: settingsPrefix,
                      sequence: settingsSequence,
                      enablePrefix,
                    }),
                  );
                  if (enablePrefix && settingsPrefix) {
                    setPaymentNumber(`${settingsPrefix}${settingsSequence}`);
                  }
                  setIsSettingsOpen(false);
                }}
                className="rounded-lg bg-indigo-600 h-9 px-3.5 text-[13px] font-medium text-white hover:bg-[#1268D3]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </div>
  );
}

export default function CreatePaymentOutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F5F7] p-8 text-center text-slate-500 text-sm">
          Loading payment out form...
        </div>
      }
    >
      <CreatePaymentOutForm />
    </Suspense>
  );
}
