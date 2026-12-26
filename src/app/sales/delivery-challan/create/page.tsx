"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../../context/auth-context";
import { apiClient, extractList } from "../../../../lib/api-client";
import { Modal } from "../../../../components/ui/modal";
import { AddItemsModal, CatalogItem } from "@/components/invoice/add-items-modal";
import { QuickSettingsModal, DEFAULT_QUICK_SETTINGS, QuickSettingsConfig } from "@/components/invoice/quick-settings-modal";
import { ShortcutsModal } from "@/components/invoice/shortcuts-modal";
import { SignatureModal } from "@/components/invoice/signature-modal";
import { useActiveInvoiceTheme } from "@/lib/use-active-invoice-theme";
import { DynamicThemedInvoice } from "@/components/invoice/dynamic-themed-invoice";
import { InvoiceLivePreviewModal } from "@/components/invoice/invoice-live-preview-modal";
import { DEFAULT_INVOICE_CUSTOMIZATION } from "@/lib/invoice-theme";
import { Edit3, Eye, Settings, X, Printer, AlertTriangle, Package, ArrowLeft } from "lucide-react";
import { INDIAN_STATES, resolvePartyStateCode, getStateDisplayName } from "@billing/shared-types";
import { CustomCombobox } from "@/components/ui/dropdown-system";
import { DEFAULT_EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import {
  DocumentHeaderCard,
  DocumentInfoStrip,
  DocumentItemsCard,
  DocumentNotesAndTermsCard,
  DocumentAdditionalInfoCard,
  AdditionalChargeRows,
  DocumentSummaryCard,
  DocumentBottomBar,
  PartySelectorCompact,
  CleanNumberInput,
} from "@/components/document-studio";

interface AdditionalChargeItem {
  id: string;
  name: string;
  amount: number;
  taxRate: number;
}

interface PartyOption {
  id: string;
  name: string;
  gstin?: string;
  stateCode: string;
  phone?: string;
  address?: string;
  type?: string;
  billingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
}

interface ItemOption {
  id: string;
  name: string;
  hsnCode: string;
  taxRate: number;
  retailPrice: number;
  stockQuantity?: number;
  primaryUom?: {
    id: string;
    symbol: string;
    name: string;
  };
}

interface ChallanItemRow {
  id: string;
  itemId: string;
  itemName: string;
  description?: string;
  hsnCode: string;
  quantity: number | "";
  unit: string;
  unitPrice: number | "";
  discountPercent: number | "";
  taxRate: number;
}

function numberToWordsINR(amount: number): string {
  const a = [
    "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ", "Ten ",
    "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ", "Seventeen ", "Eighteen ", "Nineteen ",
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function inWords(num: number): string {
    if ((num = num.toString().length > 9 ? parseFloat(num.toString().substring(0, 9)) : num) === 0) return "";
    const n = ("000000000" + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return "";
    let str = "";
    str += Number(n[1]) !== 0 ? (a[Number(n[1])] || b[Number(n[1][0])] + " " + a[Number(n[1][1])]) + "Crore " : "";
    str += Number(n[2]) !== 0 ? (a[Number(n[2])] || b[Number(n[2][0])] + " " + a[Number(n[2][1])]) + "Lakh " : "";
    str += Number(n[3]) !== 0 ? (a[Number(n[3])] || b[Number(n[3][0])] + " " + a[Number(n[3][1])]) + "Thousand " : "";
    str += Number(n[4]) !== 0 ? (a[Number(n[4])] || b[Number(n[4][0])] + " " + a[Number(n[4][1])]) + "Hundred " : "";
    str += Number(n[5]) !== 0 ? ((str !== "") ? "and " : "") + (a[Number(n[5])] || b[Number(n[5][0])] + " " + a[Number(n[5][1])]) : "";
    return str.trim();
  }

  const whole = Math.floor(Math.max(0, amount));
  const paise = Math.round((Math.max(0, amount) - whole) * 100);
  let res = whole === 0 ? "Zero Rupees" : inWords(whole) + " Rupees";
  if (paise > 0) {
    res += " and " + inWords(paise) + " Paise";
  }
  return res + " Only";
}

export default function CreateDeliveryChallanPage() {
  const params = useParams();
  const router = useRouter();
  const editChallanId = typeof params?.id === "string" ? params.id : undefined;
  const isEditMode = Boolean(editChallanId);
  const { lang, tenantContext, currentCompany } = useAuth();
  const { state: activeInvoiceTheme } = useActiveInvoiceTheme(currentCompany?.id);

  const [parties, setParties] = useState<PartyOption[]>([]);
  const [items, setItems] = useState<ItemOption[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // View Mode: Edit Mode vs Preview Mode (Matching Reference Header Switcher)
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  // Form Fields
  const [challanNumber, setChallanNumber] = useState("");
  const [challanType, setChallanType] = useState<
    "JOB_WORK" | "SUPPLY_ON_APPROVAL" | "BRANCH_TRANSFER" | "OTHER"
  >("JOB_WORK");
  const [challanStatus, setChallanStatus] = useState<string>("Draft");
  const [challanDate, setChallanDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [partyId, setPartyId] = useState("");
  const [placeOfSupply, setPlaceOfSupply] = useState("");
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [transporterName, setTransporterName] = useState("");
  const [eWayBillNumber, setEWayBillNumber] = useState("");

  // Items table rows
  const [rows, setRows] = useState<ChallanItemRow[]>([]);

  // Notes, Terms & Conditions
  const [showNotes, setShowNotes] = useState(false);
  const [activeNotesTab, setActiveNotesTab] = useState<"notes" | "terms">("notes");
  const [transportMode, setTransportMode] = useState("Road");
  const [dispatchDate, setDispatchDate] = useState("");
  const [salespersonName, setSalespersonName] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(
    `1. Goods once sold will not be taken back or exchanged\n2. All disputes are subject to ${currentCompany?.city || "AHMEDABAD"} jurisdiction only`
  );

  // Bank Account & Payment QR visibility
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [showPaymentQr, setShowPaymentQr] = useState(false);

  // Additional Charges & Overall Discount
  const [showAdditionalCharges, setShowAdditionalCharges] = useState(false);
  const [additionalCharges, setAdditionalCharges] = useState<AdditionalChargeItem[]>([]);

  const handleAddChargeRow = () => {
    setAdditionalCharges((prev) => [
      ...prev,
      {
        id: `charge-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: "",
        amount: 0,
        taxRate: 0,
      },
    ]);
    setShowAdditionalCharges(true);
  };

  const handleUpdateCharge = (
    id: string,
    field: keyof AdditionalChargeItem,
    val: any
  ) => {
    setAdditionalCharges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c))
    );
  };

  const handleRemoveCharge = (id: string) => {
    setAdditionalCharges((prev) => prev.filter((c) => c.id !== id));
  };

  const [showOverallDiscount, setShowOverallDiscount] = useState(false);
  const [overallDiscountAmount, setOverallDiscountAmount] = useState<number | "">("");

  // Auto Round Off & Payment Received
  const [autoRoundOff, setAutoRoundOff] = useState(true);
  const [roundOffType, setRoundOffType] = useState<"add" | "reduce">("add");
  const [paymentAmountReceived, setPaymentAmountReceived] = useState<number | "">("");

  // Modals state
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [isAddPartyModalOpen, setIsAddPartyModalOpen] = useState(false);
  const [partySearchQuery, setPartySearchQuery] = useState("");
  const [newPartyName, setNewPartyName] = useState("");
  const [newPartyPhone, setNewPartyPhone] = useState("");
  const [newPartyGstin, setNewPartyGstin] = useState("");
  const [newPartyState, setNewPartyState] = useState("24");
  const [isSavingParty, setIsSavingParty] = useState(false);
  const [partyError, setPartyError] = useState<string | null>(null);

  const [isAddItemsModalOpen, setIsAddItemsModalOpen] = useState(false);
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [quickSettingsTab, setQuickSettingsTab] = useState<"invoice" | "party" | "items">("invoice");
  const [quickSettings, setQuickSettings] = useState<QuickSettingsConfig>(DEFAULT_QUICK_SETTINGS);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  // Barcode Scanner Modal
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);
  const [barcodeQuery, setBarcodeQuery] = useState("");

  const fetchNextChallanNumber = useCallback(async () => {
    try {
      const nextRes: any = await apiClient
        .get("/sales/delivery-challan/next-number")
        .catch(() => apiClient.get("/sales/challans/next-number"))
        .catch(() => null);
      const nextNo = nextRes?.nextNumber || nextRes?.data?.nextNumber;
      if (nextNo) {
        setChallanNumber(String(nextNo));
      }
    } catch {
      // ignore
    }
  }, []);

  // Fetch Master Data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [ptRes, itRes, whRes]: any = await Promise.allSettled([
        apiClient.get("/masters/parties", { type: "CUSTOMER", limit: 500 }),
        apiClient.get("/masters/items", { limit: 500 }),
        apiClient.get("/masters/warehouses"),
      ]);

      const pList = (ptRes.status === "fulfilled" ? extractList<PartyOption>(ptRes.value) : []).filter(
        (p) => p.type === "CUSTOMER" || p.type === "BOTH" || (!p.type && (p as any).isCustomer),
      );
      const iList = itRes.status === "fulfilled" ? extractList<ItemOption>(itRes.value) : [];
      const wList = whRes.status === "fulfilled" ? extractList<any>(whRes.value) : [];

      setParties(pList);
      setItems(iList);
      setWarehouses(wList);

      if (wList.length > 0 && !editChallanId) {
        const def = wList.find((w) => w.isDefault) || wList[0];
        setSelectedWarehouseId(def.id);
      }

      if (editChallanId) {
        const existingRes: any = await apiClient.get(`/sales/delivery-challan/${editChallanId}`);
        const existing = existingRes?.data || existingRes;
        if (existing?.id) {
          if (existing.status === "CANCELLED") {
            setError("Cancelled delivery challan cannot be edited.");
          } else if (existing.status === "CONVERTED") {
            setError("Converted delivery challan cannot be edited. Please edit the linked Sales Invoice instead.");
          }
          setChallanStatus(existing.status || "Draft");
          setChallanNumber(existing.challanNumber || "");
          if (existing.challanType) setChallanType(existing.challanType);
          if (existing.challanDate) {
            setChallanDate(String(existing.challanDate).split("T")[0]);
          }
          if (existing.partyId || existing.party?.id) {
            setPartyId(existing.partyId || existing.party.id);
          }
          if (existing.warehouseId || existing.warehouse?.id) {
            setSelectedWarehouseId(existing.warehouseId || existing.warehouse.id);
          }
          if (existing.placeOfSupply) setPlaceOfSupply(existing.placeOfSupply);
          if (existing.eWayBillNumber) setEWayBillNumber(existing.eWayBillNumber);
          if (existing.notes) setNotes(existing.notes);

          const savedCharges = Array.isArray(existing.additionalCharges)
            ? existing.additionalCharges
            : [];
          if (savedCharges.length > 0) {
            setAdditionalCharges(
              savedCharges
                .filter((c: any) => Number(c?.amount) > 0)
                .map((c: any, idx: number) => ({
                  id: `edit-charge-${Date.now()}-${idx}`,
                  name: String(c?.name || "Additional Charge"),
                  amount: Number(c?.amount) || 0,
                  taxRate: Number(c?.taxRate) || 0,
                })),
            );
            setShowAdditionalCharges(true);
          } else {
            const itemsSum = (existing.items || []).reduce(
              (acc: number, it: any) => acc + Number(it?.totalAmount || 0),
              0,
            );
            const fallbackExtra =
              Number(existing.totalAmount || 0) -
              itemsSum -
              Number(existing.roundOff || 0);
            if (fallbackExtra > 0.01) {
              setAdditionalCharges([
                {
                  id: `edit-freight-${Date.now()}`,
                  name: "Freight",
                  amount: Math.round(fallbackExtra * 100) / 100,
                  taxRate: 0,
                },
              ]);
              setShowAdditionalCharges(true);
            }
          }

          if (Array.isArray(existing.items) && existing.items.length > 0) {
            setRows(
              existing.items.map((it: any, idx: number) => {
                const qty = Number(it.quantity) || 1;
                const unitPrice = Number(it.unitPrice) || 0;
                const gross = qty * unitPrice;
                const taxable = Number(it.taxableAmount ?? gross);
                const discPercent =
                  gross > 0 && gross > taxable
                    ? Math.round(((gross - taxable) / gross) * 10000) / 100
                    : 0;
                return {
                  id: it.id || `row-${Date.now()}-${idx}`,
                  itemId: it.itemId || it.item?.id || "",
                  itemName: it.item?.name || it.description || "",
                  description: it.description || it.item?.name || "",
                  hsnCode: it.hsnCode || it.item?.hsnCode || "1001",
                  quantity: qty,
                  unit: it.unit || it.item?.primaryUom?.symbol || "PCS",
                  unitPrice,
                  discountPercent: discPercent,
                  taxRate: Number(it.taxRate) || 0,
                };
              }),
            );
          }
        }
        return;
      }

      // Fetch next sequence for new challan
      await fetchNextChallanNumber();

      // Pre-fill if converting from a Quotation or Proforma Invoice
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const sourceId = params.get("fromQuotation") || params.get("fromProforma");
        if (sourceId) {
          try {
            const srcRes: any = await apiClient.get(`/sales/invoices/${sourceId}`);
            const src = srcRes?.data || srcRes;
            if (src?.id) {
              if (src.partyId || src.party?.id) setPartyId(src.partyId || src.party.id);
              if (src.placeOfSupply) setPlaceOfSupply(src.placeOfSupply);
              if (src.notes) setNotes(src.notes);
              if (src.termsAndConditions) setTerms(src.termsAndConditions);
              const srcCharges = Array.isArray(src.shippingAddress?.additionalCharges)
                ? src.shippingAddress.additionalCharges
                : [];
              if (srcCharges.length > 0) {
                setAdditionalCharges(
                  srcCharges
                    .filter((c: any) => Number(c?.amount) > 0)
                    .map((c: any, idx: number) => ({
                      id: `src-charge-${Date.now()}-${idx}`,
                      name: String(c?.name || "Additional Charge"),
                      amount: Number(c?.amount) || 0,
                      taxRate: Number(c?.taxRate) || 0,
                    })),
                );
              } else {
                const fAmt = Number(src.freightAmount ?? src.shippingAddress?.freightAmount ?? 0);
                if (fAmt > 0) {
                  setAdditionalCharges([
                    {
                      id: `src-freight-${Date.now()}`,
                      name: "Freight & Cartage",
                      amount: fAmt,
                      taxRate: 0,
                    },
                  ]);
                }
              }
              if (Array.isArray(src.items) && src.items.length > 0) {
                setRows(
                  src.items.map((it: any) => ({
                    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    itemId: it.itemId || it.item?.id || "",
                    itemName: it.name || it.item?.name || it.description || "",
                    hsnCode: it.hsnCode || it.item?.hsnCode || "1001",
                    quantity: Number(it.quantity) || 1,
                    unit: it.unit || it.item?.primaryUom?.symbol || "PCS",
                    unitPrice: Number(it.unitPrice) || 0,
                    discountPercent: Number(it.discountPercent) || 0,
                    taxRate: Number(it.taxRate) || 0,
                  })),
                );
              }
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load master data.");
    } finally {
      setIsLoading(false);
    }
  }, [editChallanId, fetchNextChallanNumber]);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchData();
    } else {
      setIsLoading(false);
    }
  }, [tenantContext.companyId, fetchData]);

  // Selected party object
  const selectedParty = useMemo(
    () => parties.find((p) => p.id === partyId),
    [parties, partyId]
  );

  const filteredParties = useMemo(() => {
    if (!partySearchQuery.trim()) return parties;
    const q = partySearchQuery.toLowerCase().trim();
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone && p.phone.includes(q)) ||
        (p.gstin && p.gstin.toLowerCase().includes(q))
    );
  }, [parties, partySearchQuery]);

  // Row Management
  const handleAddEmptyRow = () => {
    const newRow: ChallanItemRow = {
      id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      itemId: "",
      itemName: "",
      hsnCode: "",
      quantity: 1,
      unit: "PCS",
      unitPrice: "",
      discountPercent: 0,
      taxRate: 18,
    };
    setRows((prev) => [...prev, newRow]);
  };

  const handleCatalogItemsSelected = (
    selected: Array<{
      item: CatalogItem;
      quantity: number;
      unitPrice: number;
    }>
  ) => {
    const newRows: ChallanItemRow[] = selected.map((s) => ({
      id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      itemId: s.item.id,
      itemName: s.item.name,
      hsnCode: s.item.hsnCode || "1001",
      quantity: s.quantity || 1,
      unit: s.item.unit || "PCS",
      unitPrice: s.unitPrice || s.item.retailPrice || 0,
      discountPercent: 0,
      taxRate: s.item.taxRate ?? 18,
    }));
    setRows((prev) => [...prev, ...newRows]);
    setIsAddItemsModalOpen(false);
  };

  const handleUpdateRow = (id: string, field: keyof ChallanItemRow, val: any) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (field === "itemId") {
          const item = items.find((i) => i.id === val);
          return {
            ...r,
            itemId: val,
            itemName: item?.name || "",
            hsnCode: item?.hsnCode || "1001",
            unit: item?.primaryUom?.symbol || (item as any)?.unit || "PCS",
            unitPrice: item?.retailPrice || 0,
            taxRate: item?.taxRate ?? 18,
          };
        }
        return { ...r, [field]: val };
      })
    );
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // Barcode quick add
  const handleBarcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeQuery.trim()) return;
    const q = barcodeQuery.trim().toLowerCase();
    const matched = items.find(
      (i) => (i.hsnCode && i.hsnCode.toLowerCase() === q) || i.name.toLowerCase().includes(q)
    );
    if (matched) {
      setRows((prev) => [
        ...prev,
        {
          id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          itemId: matched.id,
          itemName: matched.name,
          hsnCode: matched.hsnCode || "1001",
          quantity: 1,
          unit: matched.primaryUom?.symbol || (matched as any).unit || "PCS",
          unitPrice: matched.retailPrice || 0,
          discountPercent: 0,
          taxRate: matched.taxRate ?? 18,
        },
      ]);
      setBarcodeQuery("");
      setIsBarcodeOpen(false);
    } else {
      setError(`Item with barcode/code "${barcodeQuery}" not found.`);
    }
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAddItemsModalOpen(false);
        setIsQuickSettingsOpen(false);
        setIsShortcutsOpen(false);
        setIsSignatureModalOpen(false);
        setIsAddPartyModalOpen(false);
        setIsBarcodeOpen(false);
        return;
      }
      if (e.key === "F2") {
        e.preventDefault();
        setIsAddItemsModalOpen(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSubmit(false);
        return;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Calculations
  const companyState = currentCompany?.stateCode || "24";
  const posState = placeOfSupply || (selectedParty ? resolvePartyStateCode(selectedParty, companyState) : companyState);
  const isInterState = posState !== companyState;

  let totalQuantity = 0;
  let totalGross = 0;
  let totalTaxable = 0;
  let totalDiscount = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  rows.forEach((r) => {
    const qty = Number(r.quantity) || 0;
    const rate = Number(r.unitPrice) || 0;
    const discPercent = Number(r.discountPercent) || 0;

    const gross = qty * rate;
    const lineDiscount = (gross * discPercent) / 100;
    const taxable = Math.max(0, gross - lineDiscount);
    const tax = (taxable * r.taxRate) / 100;

    totalQuantity += qty;
    totalGross += gross;
    totalDiscount += lineDiscount;
    totalTaxable += taxable;

    if (isInterState) {
      totalIgst += tax;
    } else {
      totalCgst += tax / 2;
      totalSgst += tax / 2;
    }
  });

  const totalTax = totalCgst + totalSgst + totalIgst;
  const addCharges = additionalCharges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const overallDisc = Number(overallDiscountAmount) || 0;
  const combinedDiscount = totalDiscount + overallDisc;

  const rawSubtotal = totalTaxable + totalTax + addCharges - overallDisc;
  const grandTotal = autoRoundOff ? Math.round(rawSubtotal) : rawSubtotal;
  const roundOffDifference = grandTotal - rawSubtotal;

  const amountReceived = Number(paymentAmountReceived) || 0;
  const balanceAmount = Math.max(0, grandTotal - amountReceived);

  const formatInr = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(val || 0);
  };

  // Submit Handler
  const handleSubmit = async (isSaveAndNew = false) => {
    if (isSubmitting) return;
    if (!selectedWarehouseId && warehouses.length > 0) {
      setSelectedWarehouseId(warehouses[0].id);
    }
    if (rows.length === 0 || !rows.some((r) => Number(r.quantity) > 0)) {
      setError("Please add at least one item with valid quantity.");
      return;
    }

    const parsedChallanDate = challanDate ? new Date(challanDate) : new Date();
    const isoChallanDate = isNaN(parsedChallanDate.getTime()) ? new Date().toISOString() : parsedChallanDate.toISOString();

    setIsSubmitting(true);
    setError(null);

    try {
      const serializedAdditionalCharges = additionalCharges
        .filter((c) => (Number(c.amount) || 0) > 0)
        .map((c) => ({
          name: c.name.trim() || "Additional Charge",
          amount: Number(c.amount) || 0,
          taxRate: Number(c.taxRate) || 0,
        }));

      const payload = {
        challanNumber: challanNumber.trim() || undefined,
        challanDate: isoChallanDate,
        challanType,
        partyId: partyId || undefined,
        warehouseId: selectedWarehouseId || warehouses[0]?.id,
        placeOfSupply:
          placeOfSupply ||
          (selectedParty ? resolvePartyStateCode(selectedParty, companyState) : companyState) ||
          "24",
        isTaxable: rows.some((r) => (Number(r.taxRate) || 0) > 0),
        vehicleNumber: vehicleNumber.trim() || undefined,
        transporterName: transporterName.trim() || undefined,
        eWayBillNumber: eWayBillNumber.trim() || undefined,
        transportMode: transportMode || undefined,
        dispatchDate: dispatchDate || undefined,
        salespersonName: salespersonName.trim() || undefined,
        additionalCharges: serializedAdditionalCharges,
        freightAmount: serializedAdditionalCharges.length === 0 ? 0 : undefined,
        roundOff: autoRoundOff ? Math.round(roundOffDifference * 100) / 100 : 0,
        notes: notes.trim() || undefined,
        terms: terms.trim() || undefined,
        items: rows.map((r) => ({
          itemId: r.itemId || items[0]?.id,
          description: r.itemName || r.description || "Goods Dispatch",
          hsnCode: r.hsnCode || "1001",
          quantity: Number(r.quantity) || 1,
          unitPrice: Number(r.unitPrice) || 0,
          discountPercent: Number(r.discountPercent) || 0,
          taxRate: r.taxRate,
        })),
      };

      if (isEditMode && editChallanId) {
        await apiClient.patch(`/sales/delivery-challan/${editChallanId}`, payload);
        router.push(`/sales/delivery-challan/${editChallanId}`);
        return;
      }

      await apiClient.post("/sales/challans", payload);

      if (isSaveAndNew) {
        await fetchNextChallanNumber();
        setRows([]);
        setPartyId("");
        setAdditionalCharges([]);
        setPaymentAmountReceived("");
      } else {
        router.push("/sales/delivery-challan");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to save delivery challan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Create Party
  const handleSaveParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartyName.trim()) {
      setPartyError("Party name is required.");
      return;
    }
    setIsSavingParty(true);
    setPartyError(null);
    try {
      const res: any = await apiClient.post("/masters/parties", {
        name: newPartyName.trim(),
        phone: newPartyPhone.trim() || undefined,
        gstin: newPartyGstin.toUpperCase().trim() || undefined,
        stateCode: newPartyState,
        type: "CUSTOMER",
      });
      const created = res?.data || res;
      setParties((prev) => [created, ...prev]);
      setPartyId(created.id);
      const st = resolvePartyStateCode(created, currentCompany?.stateCode);
      if (st) setPlaceOfSupply(st);
      setIsAddPartyModalOpen(false);
      setNewPartyName("");
      setNewPartyPhone("");
      setNewPartyGstin("");
    } catch (err: any) {
      setPartyError(err.message || "Failed to create party.");
    } finally {
      setIsSavingParty(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] pb-24 text-slate-800 font-sans">
      {/* 1. TOP HEADER (Exact myownBillBooklayout with Mode Switcher & Exit) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs px-3 sm:px-6 py-2.5">
        <div className="w-full flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Left: Exit & Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/sales/delivery-challan"
              className="flex items-center gap-1 sm:gap-1.5 h-9 px-3 border border-slate-300 hover:bg-slate-50 rounded-lg text-[13px] font-medium text-slate-700 shadow-2xs transition-colors shrink-0"
            >
              <span>←</span>
              <span>Exit</span>
            </Link>
            <h1 className="text-sm sm:text-[15px] font-semibold text-[#182230] tracking-tight truncate">
              {isEditMode ? "Edit Delivery Challan" : "Create Delivery Challan"}
            </h1>
          </div>

          {/* Center: Edit Mode / Preview Mode Switcher */}
          <div className="hidden md:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${viewMode === "edit"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${viewMode === "preview"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Mode</span>
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setQuickSettingsTab("invoice");
                setIsQuickSettingsOpen(true);
              }}
              className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
              title="Quick Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {!isEditMode && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit(true)}
                className="h-9 px-3 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-[13px] font-medium transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
              >
                Save & New
              </button>
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(false)}
              className="px-4 py-1.5 bg-[#1677E8] hover:bg-[#1268D3] active:bg-[#0D5FC4] text-white rounded-lg text-[13px] font-medium shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsShortcutsOpen(true)}
              className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
              title="Shortcuts"
            >
              ⌨️
            </button>
          </div>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="w-full mt-3 px-3 sm:px-6">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-semibold flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-rose-500 font-bold hover:underline">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN VOUCHER CANVAS (Exact myownBillBookStructure) */}
      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-28 sm:pb-32 space-y-4">
        {viewMode === "preview" ? (
          <div className="space-y-4 animate-fadeIn">
            {/* Preview Top Control Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setViewMode("edit")}
                  className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[13px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{lang === "gu" ? "એડિટ મોડ પર પાછા જાઓ" : "Back to Edit Mode"}</span>
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-[#182230] flex items-center gap-2">
                    <span>{lang === "gu" ? "ડિલિવરી ચલણ પ્રિવ્યૂ" : "Delivery Challan Preview"}</span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: activeInvoiceTheme.accentColor || "#0F172A" }}
                    >
                      {activeInvoiceTheme.uniqueThemeKey || activeInvoiceTheme.themeId}
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {lang === "gu" ? "સેટિંગ્સમાંથી પસંદ કરેલી થીમ મુજબ લાઇવ પ્રિવ્યૂ" : "Live preview rendered with your saved settings theme"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-[13px] font-medium shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{lang === "gu" ? "પ્રિન્ટ" : "Print Challan"}</span>
                </button>
              </div>
            </div>

            {/* Themed Document using DynamicThemedInvoice */}
            <div className="bg-slate-100/70 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto flex justify-center">
              <DynamicThemedInvoice
                invoice={{
                  category: "DELIVERY_CHALLAN",
                  invoiceNumber: challanNumber || "Auto-generated",
                  invoiceDate: challanDate,
                  paymentMode: "DELIVERY CHALLAN",
                  placeOfSupply: placeOfSupply
                    ? getStateDisplayName(placeOfSupply)
                    : selectedParty
                      ? getStateDisplayName(resolvePartyStateCode(selectedParty, companyState))
                      : currentCompany?.stateCode
                        ? getStateDisplayName(currentCompany.stateCode)
                        : "—",
                  taxableAmount: totalTaxable,
                  cgstAmount: totalCgst,
                  sgstAmount: totalSgst,
                  igstAmount: totalIgst,
                  additionalCharges: additionalCharges
                    .filter((c) => Number(c.amount) > 0)
                    .map((c, idx) => ({
                      id: c.id || `charge-${idx}`,
                      name: c.name.trim() || "Additional Charge",
                      amount: Number(c.amount),
                      taxRate: Number(c.taxRate) || 0,
                    })),
                  roundOff: autoRoundOff ? roundOffDifference : 0,
                  grandTotal: grandTotal,
                  paidAmount: amountReceived,
                  balanceAmount: balanceAmount,
                  notes: notes,
                  party: {
                    name: selectedParty?.name || "Cash / Direct Customer",
                    gstin: selectedParty?.gstin,
                    phone: selectedParty?.phone,
                    billingAddress: selectedParty?.billingAddress?.line1 || selectedParty?.address,
                  },
                  items: rows.map((r, idx) => {
                    const it = items.find((i) => i.id === r.itemId);
                    const qty = Number(r.quantity) || 0;
                    const rate = Number(r.unitPrice) || 0;
                    const gross = qty * rate;
                    const disc = Number(r.discountPercent) || 0;
                    const discVal = (gross * disc) / 100;
                    const taxable = Math.max(0, gross - discVal);
                    const taxRate = Number(r.taxRate) || 0;
                    const taxAmt = (taxable * taxRate) / 100;
                    const resolvedName = it?.name || r.itemName || r.description || "Product / Item";
                    return {
                      id: r.itemId || `row-${idx}`,
                      description: resolvedName,
                      hsnCode: r.hsnCode,
                      quantity: qty,
                      unit: r.unit || "PCS",
                      unitPrice: rate,
                      discountPercent: disc,
                      taxRate: taxRate,
                      taxableAmount: taxable,
                      cgstAmount: isInterState ? 0 : taxAmt / 2,
                      sgstAmount: isInterState ? 0 : taxAmt / 2,
                      igstAmount: isInterState ? taxAmt : 0,
                      totalAmount: taxable + taxAmt,
                      item: { name: resolvedName },
                    };
                  }),
                  eWayBillRecord: {
                    vehicleNo: vehicleNumber,
                    ewayBillNo: eWayBillNumber,
                    dispatchDate: dispatchDate,
                    transportMode: transportMode,
                  },
                }}
                settings={{
                  ...activeInvoiceTheme,
                  termsAndConditions: {
                    ...activeInvoiceTheme.termsAndConditions,
                    sales: terms || activeInvoiceTheme.termsAndConditions?.challan || activeInvoiceTheme.termsAndConditions?.sales,
                  },
                }}
                company={{
                  tradeName: currentCompany?.tradeName || currentCompany?.legalName || "My Company",
                  legalName: currentCompany?.legalName,
                  addressLine1: (currentCompany as any)?.address || currentCompany?.city || "Gujarat, India",
                  city: currentCompany?.city,
                  gstin: currentCompany?.gstin,
                  phone: (currentCompany as any)?.phone,
                  stateCode: currentCompany?.stateCode || "24",
                }}
                printableId="printable-delivery-challan"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Error Alert */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-rose-500 font-bold hover:underline">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* DOCUMENT HEADER CARD */}
            <DocumentHeaderCard
              title={lang === "gu" ? "ડિલિવરી ચલણ" : "Delivery Challan"}
              subtitle={
                isEditMode
                  ? lang === "gu"
                    ? "ડિલિવરી ચલણની વિગતો અપડેટ કરો"
                    : "Update your delivery challan details"
                  : lang === "gu"
                    ? "ડિલિવરી ચલણ બનાવો અને મેનેજ કરો"
                    : "Create and manage your delivery challan"
              }
              status={isEditMode ? challanStatus : "Draft"}
              onPreview={() => setViewMode("preview")}
              onPrint={() => window.print()}
              onSave={() => handleSubmit(false)}
              onSaveAsDraft={isEditMode ? undefined : () => handleSubmit(true)}
              isSaving={isSubmitting}
              saveButtonLabel={isEditMode ? "Update Challan" : "Save Challan"}
              moreMenuItems={[
                { label: "Quick Settings", onClick: () => { setQuickSettingsTab("invoice"); setIsQuickSettingsOpen(true); } },
                { label: "Keyboard Shortcuts", onClick: () => setIsShortcutsOpen(true) },
                { label: "Authorized Signature", onClick: () => setIsSignatureModalOpen(true) },
              ]}
            />

            {/* 5-COLUMN DOCUMENT INFO STRIP */}
            <DocumentInfoStrip
              fields={[
                {
                  id: "customer",
                  label: "Customer / Recipient",
                  required: true,
                  type: "custom",
                  customRender: (
                    <PartySelectorCompact
                      selectedParty={selectedParty}
                      searchTerm={partySearchQuery}
                      onSearchChange={setPartySearchQuery}
                      isOpen={isPartyDropdownOpen}
                      onOpenChange={setIsPartyDropdownOpen}
                      filteredParties={filteredParties}
                      onSelectParty={(id) => {
                        setPartyId(id);
                        const p = parties.find((party) => party.id === id);
                        if (p) {
                          const st = resolvePartyStateCode(p, currentCompany?.stateCode);
                          if (st) setPlaceOfSupply(st);
                        }
                        setIsPartyDropdownOpen(false);
                        setPartySearchQuery("");
                      }}
                      onClearParty={() => {
                        setPartyId("");
                        setPartySearchQuery("");
                        setPlaceOfSupply("");
                      }}
                      onAddNew={() => {
                        setIsPartyDropdownOpen(false);
                        setIsAddPartyModalOpen(true);
                      }}
                      placeholder="Search customer..."
                    />
                  ),
                },
                {
                  id: "challanNumber",
                  label: "Challan No.",
                  type: "text",
                  value: challanNumber || "Generating...",
                  readOnly: true,
                  placeholder: "Auto-generated",
                },
                {
                  id: "challanDate",
                  label: "Challan Date",
                  type: "date",
                  value: challanDate,
                  onChange: setChallanDate,
                },
                {
                  id: "placeOfSupply",
                  label: "Place of Supply",
                  type: "combobox",
                  value: placeOfSupply,
                  onChange: setPlaceOfSupply,
                  options: Object.entries(INDIAN_STATES).map(([code, st]) => ({
                    label: `${st.name} (${code})`,
                    value: code,
                  })),
                },
                {
                  id: "transporterName",
                  label: "Transporter Name",
                  type: "text",
                  value: transporterName,
                  onChange: setTransporterName,
                  placeholder: "e.g. V-Trans / Self",
                },
              ]}
            />

            {/* 1. FULL WIDTH ITEMS & SERVICES TABLE */}
            <DocumentItemsCard
              title="Items & Goods for Delivery"
              itemsCount={rows.length}
              totalQty={totalQuantity}
              itemsTotal={grandTotal}
              // onScanItem={() => setIsBarcodeOpen(true)}
              onImportItems={() => setIsAddItemsModalOpen(true)}
              onAddItem={() => setIsAddItemsModalOpen(true)}
              onAddBlankRow={() => {
                const newRow: ChallanItemRow = {
                  id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
                  itemId: items[0]?.id || "",
                  itemName: items[0]?.name || "",
                  hsnCode: items[0]?.hsnCode || "1001",
                  quantity: 1,
                  unit: "PCS",
                  unitPrice: items[0]?.retailPrice || 0,
                  discountPercent: 0,
                  taxRate: items[0]?.taxRate ?? 18,
                };
                setRows((prev) => [...prev, newRow]);
              }}
              addItemLabel="+ Add Item"
              emptyState={
                rows.length === 0 ? (
                  <div className="py-12 px-4 text-center text-slate-400">
                    <div className="max-w-xs mx-auto space-y-2">
                      <Package className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-bold text-slate-700">No goods added to challan yet</p>
                      <p className="text-[11px] text-slate-400">Add an item from catalog or enter details below</p>
                      <button
                        type="button"
                        onClick={() => setIsAddItemsModalOpen(true)}
                        className="h-9 px-3 bg-[#0F172A] text-white rounded-xl text-[13px] font-medium shadow-2xs cursor-pointer"
                      >
                        + Add From Catalog
                      </button>
                    </div>
                  </div>
                ) : undefined
              }
            >
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAFBF7] border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3.5 text-center w-12">#</th>
                    <th className="py-3 px-3.5 min-w-[280px]">Item / Description</th>
                    <th className="py-3 px-3 text-center w-28 min-w-[105px]">HSN/SAC</th>
                    <th className="py-3 px-3 text-right w-24 min-w-[95px]">Qty</th>
                    <th className="py-3 px-3 text-right w-36 min-w-[130px]">Rate (₹)</th>
                    <th className="py-3 px-3 text-right w-28 min-w-[105px]">Discount</th>
                    <th className="py-3 px-3 text-right w-28 min-w-[105px]">Tax (%)</th>
                    <th className="py-3 px-3 text-right w-36 min-w-[130px]">Amount (₹)</th>
                    <th className="py-3 px-3 text-center w-14">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.length > 0 &&
                    rows.map((row, idx) => {
                      const q = Number(row.quantity) || 0;
                      const rate = Number(row.unitPrice) || 0;
                      const disc = Number(row.discountPercent) || 0;
                      const gross = q * rate;
                      const net = gross - (gross * disc) / 100;
                      const lineTax = (net * row.taxRate) / 100;
                      const lineTotal = net + lineTax;

                      return (
                        <tr key={row.id || `row-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 text-center text-slate-400 tabular-nums text-[11px]">
                            {idx + 1}
                          </td>

                          <td className="py-3 px-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <CustomCombobox
                                  size="sm"
                                  value={row.itemId}
                                  onChange={(val: any) => handleUpdateRow(row.id, "itemId", val)}
                                  options={items.map((it) => ({
                                    value: it.id,
                                    label: `${it.name} (Stock: ${Number((it as any).currentStock ?? it.stockQuantity ?? 0)})`,
                                  }))}
                                  placeholder="Select Item..."
                                  triggerClassName="rounded-xl border-slate-200 bg-slate-50/80 hover:bg-white"
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <input
                              type="text"
                              value={row.hsnCode}
                              onChange={(e) => handleUpdateRow(row.id, "hsnCode", e.target.value)}
                              className="w-full text-[13px] py-1.5 px-2 text-center tabular-nums bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white h-10"
                              placeholder="1001"
                            />
                          </td>

                          <td className="py-3 px-3">
                            <CleanNumberInput
                              value={row.quantity}
                              onChange={(val) => handleUpdateRow(row.id, "quantity", val)}
                              placeholder="1"
                              className="w-full text-[13px] py-1.5 px-2 text-center tabular-nums font-normal bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-[#1677E8] focus:ring-1 focus:ring-[#1677E8] h-10 shadow-2xs"
                            />
                          </td>

                          <td className="py-3 px-3">
                            <CleanNumberInput
                              value={row.unitPrice}
                              onChange={(val) => handleUpdateRow(row.id, "unitPrice", val)}
                              placeholder="0.00"
                              className="w-full text-[13px] py-1.5 px-2 text-right tabular-nums font-normal bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white h-10"
                            />
                          </td>

                          <td className="py-3 px-3">
                            <CleanNumberInput
                              value={row.discountPercent}
                              onChange={(val) => handleUpdateRow(row.id, "discountPercent", val)}
                              placeholder="0"
                              suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                              className="w-full text-[13px] text-right tabular-nums bg-transparent focus:outline-none"
                              containerClassName="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 h-10"
                            />
                          </td>

                          <td className="py-3 px-3">
                            <CleanNumberInput
                              value={row.taxRate}
                              onChange={(val) => handleUpdateRow(row.id, "taxRate", val)}
                              placeholder="0"
                              suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                              className="w-full text-[13px] text-right tabular-nums font-normal bg-transparent focus:outline-none"
                              containerClassName="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 h-10"
                            />
                          </td>

                          <td className="py-3 px-3 text-right tabular-nums font-semibold text-slate-900 text-[13px]">
                            ₹ {lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>

                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(row.id)}
                                className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                title="Delete row"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </DocumentItemsCard>

            {/* 2. BOTTOM WORKSPACE: NOTES & ADDITIONAL INFO (7 cols) + SUMMARY (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column (7 cols): Notes, Terms & Additional Information */}
              <div className="lg:col-span-7 space-y-5">
                <DocumentNotesAndTermsCard
                  activeTab={activeNotesTab}
                  onTabChange={setActiveNotesTab}
                  notes={notes}
                  onNotesChange={setNotes}
                  terms={terms}
                  onTermsChange={setTerms}
                />

                <DocumentAdditionalInfoCard
                  transportMode={transportMode}
                  onTransportModeChange={setTransportMode}
                  vehicleNo={vehicleNumber}
                  onVehicleNoChange={setVehicleNumber}
                  ewayBillNo={eWayBillNumber}
                  onEwayBillNoChange={setEWayBillNumber}
                  dispatchDate={dispatchDate}
                  onDispatchDateChange={setDispatchDate}
                  showFreight={false}
                  salespersonName={salespersonName}
                  onSalespersonNameChange={setSalespersonName}
                  customFields={undefined}
                />

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-5 py-4">
                  <AdditionalChargeRows
                    charges={additionalCharges}
                    categories={DEFAULT_EXPENSE_CATEGORIES}
                    onAdd={handleAddChargeRow}
                    onUpdate={(id, patch) => {
                      if (patch.name !== undefined) handleUpdateCharge(id, "name", patch.name);
                      if (patch.amount !== undefined) handleUpdateCharge(id, "amount", patch.amount);
                    }}
                    onRemove={handleRemoveCharge}
                  />
                </div>
              </div>

              {/* Right Column (5 cols): Summary Card */}
              <div className="lg:col-span-5 space-y-5">
                <DocumentSummaryCard
                  title="Challan Valuation Summary"
                  subtotal={totalGross}
                  discount={combinedDiscount > 0 ? combinedDiscount : undefined}
                  preTaxRows={[
                    ...additionalCharges
                      .filter((charge) => Number(charge.amount) > 0)
                      .map((charge) => ({
                        label: charge.name.trim() || "Additional Charge",
                        value: Number(charge.amount),
                      })),
                    ...(combinedDiscount > 0 || addCharges > 0
                      ? [
                        {
                          label: "Taxable Amount",
                          value: Math.max(0, totalTaxable - overallDisc) + addCharges,
                          className: "font-semibold pt-1 border-t border-slate-100",
                        },
                      ]
                      : []),
                  ]}
                  cgst={!isInterState ? totalCgst : undefined}
                  sgst={!isInterState ? totalSgst : undefined}
                  igst={isInterState ? totalIgst : undefined}
                  customRows={[]}
                  roundOff={autoRoundOff ? roundOffDifference : undefined}
                  grandTotal={grandTotal}
                  amountInWords={numberToWordsINR(grandTotal)}
                />
              </div>
            </div>

            {/* STICKY BOTTOM ACTION BAR */}
            <DocumentBottomBar
              totalItems={rows.length}
              totalAmount={grandTotal}
              onSaveAsDraft={isEditMode ? undefined : () => handleSubmit(true)}
              onSave={() => handleSubmit(false)}
              isSaving={isSubmitting}
              saveButtonLabel={isEditMode ? "Update Challan" : "Save Challan"}
              backHref={
                isEditMode && editChallanId
                  ? `/sales/delivery-challan/${editChallanId}`
                  : "/sales/delivery-challan"
              }
            />
          </div>
        )}
      </main>

      {/* 3. MODALS */}

      {/* Add Party Modal */}
      <Modal
        isOpen={isAddPartyModalOpen}
        onClose={() => setIsAddPartyModalOpen(false)}
        title="Select or Add Party"
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          {partyError && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700">
              {partyError}
            </div>
          )}

          {/* Search Existing Parties */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Search Existing Parties</label>
            <input
              type="text"
              value={partySearchQuery}
              onChange={(e) => setPartySearchQuery(e.target.value)}
              placeholder="Search by party name, phone, or GSTIN..."
              className="w-full p-2 border border-slate-300 rounded-lg text-[13px] font-normal h-10"
            />
            {filteredParties.length > 0 && (
              <div className="mt-2 max-h-36 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                {filteredParties.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPartyId(p.id);
                      if (p.stateCode) setPlaceOfSupply(p.stateCode);
                      setIsAddPartyModalOpen(false);
                    }}
                    className="w-full text-left p-2 hover:bg-[#EFF6FF] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      {p.phone && <div className="text-[10px] text-slate-400">{p.phone}</div>}
                    </div>
                    {p.gstin && (
                      <span className="tabular-nums text-indigo-700 text-[10px] font-bold">
                        {p.gstin}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative border-t border-slate-200 my-2">
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-slate-400 text-[10px] uppercase font-bold">
              Or Add New Party
            </span>
          </div>

          {/* Add New Party Form */}
          <form onSubmit={handleSaveParty} className="space-y-2.5">
            <div>
              <label className="block font-medium text-slate-700 mb-0.5">Party Name *</label>
              <input
                type="text"
                required
                value={newPartyName}
                onChange={(e) => setNewPartyName(e.target.value)}
                placeholder="e.g. Acme Industries Ltd."
                className="w-full p-2 border border-slate-300 rounded-lg font-normal text-[13px] font-normal h-10"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-0.5">Phone Number</label>
                <input
                  type="tel"
                  value={newPartyPhone}
                  onChange={(e) => setNewPartyPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full p-2 border border-slate-300 rounded-lg text-[13px] font-normal h-10"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-0.5">GSTIN (Optional)</label>
                <input
                  type="text"
                  value={newPartyGstin}
                  onChange={(e) => setNewPartyGstin(e.target.value.toUpperCase())}
                  placeholder="24ABCDE1234F1Z5"
                  className="w-full p-2 border border-slate-300 rounded-lg tabular-nums text-[13px] font-normal h-10"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddPartyModalOpen(false)}
                className="h-9 px-3 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingParty}
                className="px-4 py-1.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-lg font-medium shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingParty ? "Saving..." : "Add & Select Party"}
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Add Items Modal */}
      <AddItemsModal
        isOpen={isAddItemsModalOpen}
        onClose={() => setIsAddItemsModalOpen(false)}
        onAddSelectedItems={handleCatalogItemsSelected}
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          hsnCode: i.hsnCode,
          category: (i as any).category?.name || (typeof (i as any).category === "string" ? (i as any).category : undefined),
          categoryId: (i as any).categoryId,
          retailPrice: i.retailPrice,
          taxRate: i.taxRate,
          purchasePrice: Number((i as any).purchaseRate ?? (i as any).purchasePrice ?? 0) || undefined,
          stockQuantity: Number((i as any).currentStock ?? i.stockQuantity ?? 0),
          unit: i.primaryUom?.symbol || (i as any).unit || "PCS",
        }))}
      />

      {/* Barcode Scanner Modal */}
      <Modal
        isOpen={isBarcodeOpen}
        onClose={() => setIsBarcodeOpen(false)}
        title="Scan Barcode / Search Code"
        maxWidth="sm"
      >
        <form onSubmit={handleBarcodeSearch} className="space-y-3 text-xs">
          <p className="text-slate-600">
            Scan barcode with your scanner or type HSN/Barcode to add item immediately.
          </p>
          <input
            type="text"
            autoFocus
            value={barcodeQuery}
            onChange={(e) => setBarcodeQuery(e.target.value)}
            placeholder="Scan or enter code..."
            className="w-full p-2.5 border border-slate-300 rounded-lg tabular-nums text-[13px] font-normal h-10"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsBarcodeOpen(false)}
              className="h-9 px-3 border border-slate-300 rounded-lg text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#0F172A] text-white rounded-lg font-medium"
            >
              Add Item
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Settings Modal */}
      <QuickSettingsModal
        isOpen={isQuickSettingsOpen}
        onClose={() => setIsQuickSettingsOpen(false)}
        settings={quickSettings}
        onSave={(newCfg) => setQuickSettings(newCfg)}
        initialTab={quickSettingsTab}
      />

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />

      {/* Signature Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        onSaveSignature={(sig: string) => setSignatureData(sig)}
        existingSignature={signatureData}
      />

      {/* Live Preview Modal (if modal view is requested) */}
      <InvoiceLivePreviewModal
        isOpen={false}
        onClose={() => setViewMode("edit")}
        customization={DEFAULT_INVOICE_CUSTOMIZATION}
        lang={lang}
        companyId={currentCompany?.id}
        settings={activeInvoiceTheme}
        invoiceData={{
          category: "DELIVERY_CHALLAN",
          invoiceNumber: challanNumber,
          invoiceDate: challanDate,
          paymentMode: "DELIVERY_CHALLAN",
          placeOfSupply: placeOfSupply
            ? getStateDisplayName(placeOfSupply)
            : selectedParty
              ? getStateDisplayName(resolvePartyStateCode(selectedParty, companyState))
              : currentCompany?.stateCode
                ? getStateDisplayName(currentCompany.stateCode)
                : "—",
          partyName: selectedParty?.name || "Cash / Direct Customer",
          partyGstin: selectedParty?.gstin,
          partyPhone: selectedParty?.phone,
          partyAddress: selectedParty?.address,
          companyName: currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook",
          companyGstin: currentCompany?.gstin || "24AAAAA0000A1Z5",
          companyState: currentCompany?.stateCode ? getStateDisplayName(currentCompany.stateCode) : "—",
          notes,
          termsAndConditions: terms,
          items: rows.map((r) => ({
            name: r.itemName || "Product / Item",
            hsnCode: r.hsnCode,
            quantity: Number(r.quantity) || 1,
            unitPrice: Number(r.unitPrice) || 0,
            discountPercent: Number(r.discountPercent) || 0,
            taxRate: r.taxRate,
          })),
          totalTaxable,
          totalCgst,
          totalSgst,
          totalIgst,
          roundOff: roundOffDifference,
          roundedGrandTotal: grandTotal,
          isTaxInclusive: false,
          isInterState,
        }}
      />
    </div>
  );
}
