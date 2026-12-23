"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../../context/auth-context";
import { apiClient, extractList } from "../../../../lib/api-client";
import { useActiveInvoiceTheme } from "@/lib/use-active-invoice-theme";
import { useServerDropdown } from "@/lib/use-server-dropdown";
import { isEditableEventTarget } from "@/lib/keyboard-utils";
import { DEFAULT_PAYMENT_MODE } from "@/lib/payment-modes";
import {
  DEFAULT_INVOICE_COPY_TYPE,
  INVOICE_COPY_OPTIONS,
  InvoiceCopyType,
} from "@/lib/invoice-copy-types";
import { DynamicThemedInvoice } from "@/components/invoice/dynamic-themed-invoice";
import { InvoiceLivePreviewModal } from "@/components/invoice/invoice-live-preview-modal";
import { ConfettiCanvas } from "@/components/invoice/confetti-canvas";
import { AddItemsModal, CatalogItem } from "@/components/invoice/add-items-modal";
import { ItemStepModal, ItemFormData } from "@/app/masters/items/components/item-step-modal";
import {
  QuickSettingsModal,
  DEFAULT_QUICK_SETTINGS,
  QuickSettingsConfig,
} from "@/components/invoice/quick-settings-modal";
import { ShortcutsModal } from "@/components/invoice/shortcuts-modal";
import { SignatureModal } from "@/components/invoice/signature-modal";
import {
  InvoiceCustomization,
  loadInvoiceCustomization,
  DEFAULT_INVOICE_CUSTOMIZATION,
  getActiveThemePreset,
} from "@/lib/invoice-theme";
import { getPartyItemDiscount, getPartyItemPrice } from "../../../../lib/party-item-pricing";
import { INDIAN_STATES, resolvePartyStateCode, getStateDisplayName } from "@/shared-types";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";
import { computeDueDateFromCreditDays, formatDueDaysBadge } from "@/lib/date-utils";
import { DEFAULT_EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import {
  DocumentHeaderCard,
  DocumentInfoStrip,
  DocumentItemsCard,
  DocumentNotesAndTermsCard,
  DocumentAdditionalInfoCard,
  AdditionalChargeRows,
  validateAdditionalInfo,
  DocumentSummaryCard,
  DocumentPaymentCard,
  DocumentBottomBar,
  PartySelectorCompact,
  CleanNumberInput,
} from "@/components/document-studio";
import {
  Zap,
  X,
  ClipboardList,
  Clock,
  Search,
  AlertTriangle,
  FileText,
  Check,
  Sparkles,
  Info,
  Printer,
  Package,
  User,
  MapPin,
  CreditCard,
  Phone,
  Building2,
  Tag,
  Camera,
} from "lucide-react";

interface PartyOption {
  id: string;
  name: string;
  gstin?: string;
  stateCode: string;
  phone?: string;
  address?: string;
  outstandingBalance?: number;
  type?: string;
  creditDays?: number;
  creditLimit?: number;
}

interface ItemOption {
  id: string;
  name: string;
  hsnCode: string;
  taxRate: number;
  retailPrice: number;
  stockQuantity?: number;
}

interface InvoiceItemRow {
  rowId?: string;
  itemId: string;
  hsnCode: string;
  quantity: number | "";
  unit?: string;
  unitPrice: number | "";
  discountPercent: number | "";
  taxRate: number;
  isManualRate?: boolean;
}

interface AdditionalChargeItem {
  id: string;
  name: string;
  amount: number | "";
  taxRate: number;
}

interface SplitPaymentRow {
  mode: string;
  amount: number | "";
  reference?: string;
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

  const whole = Math.floor(amount);
  const paise = Math.round((amount - whole) * 100);
  let res = whole === 0 ? "Zero Rupees" : inWords(whole) + " Rupees";
  if (paise > 0) {
    res += " and " + inWords(paise) + " Paise";
  }
  return res + " Only";
}

function formatIsoDate(dateStr?: string): string | undefined {
  if (!dateStr || !dateStr.trim()) return undefined;
  const trimmed = dateStr.trim();
  const d = trimmed.includes("T") ? new Date(trimmed) : new Date(`${trimmed}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function NewInvoicePage() {
  const router = useRouter();
  const { lang, tenantContext, currentCompany } = useAuth();
  const { state: activeInvoiceTheme } = useActiveInvoiceTheme(currentCompany?.id);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const invoiceSubmissionRef = useRef({ locked: false, idempotencyKey: null as string | null });

  const partiesDropdown = useServerDropdown<PartyOption>({
    endpoint: "/masters/parties",
    baseParams: { type: "CUSTOMER", view: "dropdown" },
    limit: 20,
    enabled: Boolean(tenantContext.companyId),
  });
  const itemsDropdown = useServerDropdown<ItemOption>({
    endpoint: "/masters/items",
    baseParams: { view: "summary" },
    limit: 20,
    enabled: Boolean(tenantContext.companyId),
  });
  const parties = partiesDropdown.items;
  const setParties = partiesDropdown.setItems;
  const items = itemsDropdown.items;
  const setItems = itemsDropdown.setItems;
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // View Mode: Edit Mode vs Preview Mode (Exact myownBillBookHeader Switcher)
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  // Left AI Panel State (Drawer)
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [scanProgressText, setScanProgressText] = useState("");
  const [scanSuccessBanner, setScanSuccessBanner] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [units, setUnits] = useState<any[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [warehouses, setWarehouses] = useState<Array<{ id: string; name: string; isDefault?: boolean }>>([]);
  const [isConfettiActive, setIsConfettiActive] = useState(false);
  const [scanDurationSeconds, setScanDurationSeconds] = useState<string>("0.0");
  const [scannedSummaryTime, setScannedSummaryTime] = useState<string | null>(null);
  const [isAddItemsModalOpen, setIsAddItemsModalOpen] = useState(false);
  const [isCreateItemModalOpen, setIsCreateItemModalOpen] = useState(false);
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [quickSettings, setQuickSettings] = useState<QuickSettingsConfig>(DEFAULT_QUICK_SETTINGS);
  const [quickSettingsTab, setQuickSettingsTab] = useState<"invoice" | "party" | "items">("invoice");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dynamic fields configured via Quick Settings
  const [poNumber, setPoNumber] = useState("");
  const [poDate, setPoDate] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [ewayBillNumber, setEwayBillNumber] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  const [contactPersonPhone, setContactPersonPhone] = useState("");
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});

  const [isPartyNewlyScanned, setIsPartyNewlyScanned] = useState(false);
  const [newlyScannedItemIndices, setNewlyScannedItemIndices] = useState<number[]>([]);
  const todayDateStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Form Fields matching MyBillBook
  const [category, setCategory] = useState<
    "TAX_INVOICE" | "PROFORMA_INVOICE" | "BILL_OF_SUPPLY" | "DELIVERY_CHALLAN" | "SALES_ORDER"
  >("TAX_INVOICE");
  const [salespersonName, setSalespersonName] = useState("");
  const [tcsSection, setTcsSection] = useState("");
  const [partyId, setPartyId] = useState("");
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchTerm, setPartySearchTerm] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  // Keep the generated sequence until the user intentionally changes it.
  // A category refresh must never overwrite a manually entered invoice no.
  const invoiceNumberManuallyEditedRef = useRef(false);
  const autoGeneratedInvoiceNumberRef = useRef("");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const isInvoiceDateChanged = invoiceDate !== todayDateStr;
  const [repeatInvoice, setRepeatInvoice] = useState(false);

  // Due Date & Payment Terms
  const [showDueDate, setShowDueDate] = useState(false);
  const [paymentTermsDays, setPaymentTermsDays] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [dueDateManuallyEdited, setDueDateManuallyEdited] = useState(false);

  const [placeOfSupply, setPlaceOfSupply] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [isTaxInclusive, setIsTaxInclusive] = useState(false);

  // Bottom Add-ons
  const [showNotes, setShowNotes] = useState(false);
  const [activeNotesTab, setActiveNotesTab] = useState<"notes" | "terms">("notes");
  const [transportMode, setTransportMode] = useState("Road");
  const [vehicleNo, setVehicleNo] = useState("");
  const [ewayBillNo, setEwayBillNo] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");
  const [notes, setNotes] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState(
    "1. Goods once sold will not be taken back or exchanged\n2. All disputes are subject to [ENTER_YOUR_CITY_NAME] jurisdiction only"
  );
  const [showBankAccount, setShowBankAccount] = useState(false);
  const [showPaymentQr, setShowPaymentQr] = useState(false);

  // Additional Charges matching myownBillBookexact inline row
  const [additionalCharges, setAdditionalCharges] = useState<AdditionalChargeItem[]>([]);
  const [showAdditionalCharges, setShowAdditionalCharges] = useState(false);

  // Overall Discount matching myownBillBookexact inline row
  const [showOverallDiscount, setShowOverallDiscount] = useState(false);
  const [discountTiming, setDiscountTiming] = useState<"AFTER_TAX" | "BEFORE_TAX">("AFTER_TAX");
  const [overallDiscountPercent, setOverallDiscountPercent] = useState<number | "">("");
  const [overallDiscountAmount, setOverallDiscountAmount] = useState<number | "">("");

  const [autoRoundOff, setAutoRoundOff] = useState(true);

  // Payments
  const [paymentMode, setPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);
  const [copyType, setCopyType] = useState<InvoiceCopyType>(DEFAULT_INVOICE_COPY_TYPE);
  const [amountReceived, setAmountReceived] = useState<number | "">("");
  const [isFullyPaid, setIsFullyPaid] = useState(false);
  const [paymentReferenceNo, setPaymentReferenceNo] = useState("");
  const [chequeNumber, setChequeNumber] = useState("");
  const [chequeDate, setChequeDate] = useState("");
  const [paymentBankName, setPaymentBankName] = useState("");
  const [bankAccounts, setBankAccounts] = useState<Array<{ id: string; name: string; currentBalance?: number }>>([]);
  const [depositToAccountId, setDepositToAccountId] = useState("");
  const [upiId, setUpiId] = useState("");

  // Split Payment Modal State
  const [isSplitPaymentOpen, setIsSplitPaymentOpen] = useState(false);
  const [splitRows, setSplitRows] = useState<SplitPaymentRow[]>([
    { mode: "BANK_TRANSFER", amount: 0 },
    { mode: "CASH", amount: 0 },
    { mode: "UPI_QR", amount: 0 },
  ]);

  // Barcode scanner modal simulation
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Create Party Modal State
  const [isCreatePartyModalOpen, setIsCreatePartyModalOpen] = useState(false);
  const [partyModalTab, setPartyModalTab] = useState<
    "basic" | "address" | "credit" | "contact" | "bank" | "custom"
  >("basic");
  const [partyFormData, setPartyFormData] = useState({
    type: "CUSTOMER" as "CUSTOMER" | "SUPPLIER",
    category: "",
    name: "",
    phone: "",
    gstin: "",
    panNumber: "",
    email: "",
    openingBalance: 0,
    balanceType: "TO_COLLECT" as "TO_COLLECT" | "TO_PAY",
    billingLine1: "",
    billingCity: "Ahmedabad",
    billingState: "Gujarat",
    billingPincode: "380001",
    creditLimit: 0,
    creditDays: 30,
    contactPersonName: "",
    contactPersonPhone: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
  });
  const [isCreatingParty, setIsCreatingParty] = useState(false);

  // Theme & Customization State
  const [customization, setCustomization] = useState<InvoiceCustomization>(
    DEFAULT_INVOICE_CUSTOMIZATION
  );
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  useEffect(() => {
    setCustomization(loadInvoiceCustomization());
  }, []);

  function incrementSequenceNumber(seq: string): string {
    if (!seq) return "0001";
    const num = parseInt(seq, 10);
    if (isNaN(num)) return seq;
    const next = num + 1;
    const len = seq.length;
    return String(next).padStart(len, "0");
  }

  // Load Quick Settings from localStorage dynamically on mount
  useEffect(() => {
    const companyKey = tenantContext?.companyId || "default";
    const storageKey = `billing_quick_settings_${companyKey}`;
    try {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          const merged: QuickSettingsConfig = { ...DEFAULT_QUICK_SETTINGS, ...parsed };
          setQuickSettings(merged);

          if (typeof merged.enableDueDate === "boolean") {
            setShowDueDate(merged.enableDueDate);
          }
          if (typeof merged.isTaxInclusive === "boolean") {
            setIsTaxInclusive(merged.isTaxInclusive);
          }
        }
      }
    } catch (e) {
      console.error("Error loading quick settings:", e);
    }
  }, [tenantContext?.companyId]);

  // Toast auto-dismiss effect
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleSaveQuickSettings = (newSettings: QuickSettingsConfig) => {
    setQuickSettings(newSettings);
    const companyKey = tenantContext?.companyId || "default";
    const storageKey = `billing_quick_settings_${companyKey}`;
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(storageKey, JSON.stringify(newSettings));
      }
    } catch (e) {
      console.error("Error saving quick settings to localStorage:", e);
    }

    // Apply Due Date toggle
    setShowDueDate(newSettings.enableDueDate);

    // Apply Tax Inclusive toggle
    setIsTaxInclusive(newSettings.isTaxInclusive);

    setToastMessage("Settings saved and applied successfully!");
  };

  const [rows, setRows] = useState<InvoiceItemRow[]>([]);
  const [scannedBillsCount, setScannedBillsCount] = useState<number>(0);
  const remainingScans = Math.max(0, 50 - scannedBillsCount);
  const timeSavedMinutes = Math.round(scannedBillsCount * 5);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [warehousesRes, nextNumRes, ledgersRes]: any = await Promise.all([
        apiClient.get("/masters/warehouses").catch(() => []),
        apiClient.get(`/invoices/next-number?category=${category}`).catch(() => null),
        apiClient
          .get("/accounting/ledgers", { nature: "ASSET", limit: 100, view: "dropdown", isActive: true })
          .catch(() => apiClient.get("/accounting/accounts", { limit: 100, view: "dropdown", isActive: true }))
          .catch(() => ({ data: [] })),
      ]);
      const whList = extractList<any>(warehousesRes);
      setWarehouses(whList);
      const defWh = whList.find((w: any) => w.isDefault) || whList[0];
      if (defWh?.id) {
        setWarehouseId((prev) => prev || defWh.id);
      }
      if (nextNumRes?.nextNumber) {
        setInvoiceNumber(nextNumRes.nextNumber);
      }

      const rawLedgers = extractList<any>(ledgersRes).filter(
        (l: any) => l.isActive !== false,
      );
      const banks = rawLedgers.filter(
        (l: any) =>
          l.isBankLedger ||
          l.group?.name?.toLowerCase().includes("bank") ||
          (/bank|upi/i.test(l.name || "") && !l.isCashLedger),
      );
      setBankAccounts(banks);
      if (banks.length > 0) {
        setDepositToAccountId((prev) => prev || banks[0].id);
        setPaymentBankName((prev) => prev || banks[0].name);
      }

      // Keep form BLANK by default (Exact myownBillBookstandard - do not auto-select party or items)
      // Check if duplicating an existing invoice from dashboard
      if (typeof window !== "undefined") {
        const cloneRaw = localStorage.getItem("billing_clone_invoice");
        if (cloneRaw) {
          try {
            const cloneData = JSON.parse(cloneRaw);
            localStorage.removeItem("billing_clone_invoice");
            if (cloneData.partyId || cloneData.party?.id) {
              setPartyId(cloneData.partyId || cloneData.party?.id);
            }
            if (cloneData.party || cloneData.placeOfSupply) {
              setPlaceOfSupply(cloneData.placeOfSupply || resolvePartyStateCode(cloneData.party));
            }
            if (Array.isArray(cloneData.items) && cloneData.items.length > 0) {
              const clonedRows: InvoiceItemRow[] = cloneData.items.map((it: any, i: number) => ({
                rowId: `row-${Date.now()}-${i}`,
                itemId: it.itemId || it.item?.id || "",
                quantity: Number(it.quantity) || 1,
                unit: it.unit || it.item?.primaryUom?.symbol || it.item?.baseUnit || "PCS",
                unitPrice: Number(it.unitPrice ?? it.rate ?? 0),
                discountPercent: Number(it.discountPercent) || 0,
                taxRate: Number(it.taxRate ?? it.gstRate ?? 0),
                hsnCode: it.hsnCode || it.item?.hsnCode || "1001",
              }));
              setRows(clonedRows);
            }
            if (cloneData.notes) {
              setNotes(cloneData.notes);
              setShowNotes(true);
            }
            if (cloneData.termsAndConditions) {
              setTermsAndConditions(cloneData.termsAndConditions);
            }
            if (cloneData.poNumber) setPoNumber(cloneData.poNumber);
            if (cloneData.poDate) setPoDate(cloneData.poDate.split("T")[0]);
            if (cloneData.vehicleNumber) setVehicleNumber(cloneData.vehicleNumber);
            if (cloneData.ewayBillNumber) setEwayBillNumber(cloneData.ewayBillNumber);
            if (cloneData.shippingAddress) {
              if (typeof cloneData.shippingAddress === "string") {
                setShippingAddress(cloneData.shippingAddress);
              } else if (typeof cloneData.shippingAddress === "object") {
                if (cloneData.shippingAddress.address) setShippingAddress(String(cloneData.shippingAddress.address));
                if (cloneData.shippingAddress.vehicleNo) setVehicleNo(String(cloneData.shippingAddress.vehicleNo));
                if (cloneData.shippingAddress.transportMode) setTransportMode(String(cloneData.shippingAddress.transportMode));
                if (cloneData.shippingAddress.salespersonName) setSalespersonName(String(cloneData.shippingAddress.salespersonName));
              }
            }
            setToastMessage("Cloned document loaded. You can modify and save.");
          } catch (e) {
            console.error("Failed to parse cloned invoice:", e);
          }
        }
      }

      // Read cached AI scan count without firing an eager network call on page load
      if (typeof window !== "undefined" && tenantContext.companyId) {
        const saved = localStorage.getItem(`billing_ai_scans_count_${tenantContext.companyId}`);
        if (saved) setScannedBillsCount(Number(saved) || 0);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load customers and catalog.");
    } finally {
      setIsLoading(false);
    }
  }, [tenantContext.companyId]);

  // Lazy-load units and categories only when item modals are opened
  useEffect(() => {
    if (!isCreateItemModalOpen && !isAddItemsModalOpen) return;
    if (units.length === 0) {
      apiClient
        .get("/masters/units")
        .then((res) => setUnits(extractList<any>(res)))
        .catch(() => { });
    }
    if (categories.length === 0) {
      apiClient
        .get("/masters/categories")
        .then((res) => setCategories(extractList<any>(res)))
        .catch(() => { });
    }
  }, [isCreateItemModalOpen, isAddItemsModalOpen, units.length, categories.length]);

  // Lazy-load AI scan count only when AI scan panel is opened
  useEffect(() => {
    if (!showAiPanel) return;
    apiClient
      .get("/purchases/scans", { limit: 100 })
      .then((scansRes: any) => {
        const totalScans = scansRes?.total ?? scansRes?.data?.length;
        if (typeof totalScans === "number") {
          setScannedBillsCount(totalScans);
          if (typeof window !== "undefined" && tenantContext.companyId) {
            localStorage.setItem(`billing_ai_scans_count_${tenantContext.companyId}`, String(totalScans));
          }
        }
      })
      .catch(() => { });
  }, [showAiPanel, tenantContext.companyId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    if (
      catParam === "SALES_ORDER" ||
      catParam === "PROFORMA_INVOICE" ||
      catParam === "BILL_OF_SUPPLY" ||
      catParam === "DELIVERY_CHALLAN" ||
      catParam === "TAX_INVOICE"
    ) {
      setCategory(catParam);
    }
    const fromQ = params.get("fromQuotation");
    if (fromQ) {
      apiClient
        .get<any>(`/sales/invoices/${fromQ}`)
        .then((q) => {
          if (!q) return;
          if (q.partyId || q.party?.id) setPartyId(q.partyId || q.party?.id);
          if (q.placeOfSupply || q.party) setPlaceOfSupply(q.placeOfSupply || resolvePartyStateCode(q.party));
          if (Array.isArray(q.items) && q.items.length > 0) {
            setRows(
              q.items.map((it: any) => ({
                itemId: it.itemId || it.item?.id || "",
                quantity: Number(it.quantity) || 1,
                unit: it.unit || it.item?.baseUnit || "PCS",
                unitPrice: Number(it.unitPrice) || 0,
                discountPercent: Number(it.discountPercent) || 0,
                taxRate: Number(it.taxRate) || 0,
                hsnCode: it.hsnCode || it.item?.hsnCode || "1001",
              })),
            );
          }
          if (q.notes) {
            setNotes(q.notes);
            setShowNotes(true);
          }
          if (q.termsAndConditions) setTermsAndConditions(q.termsAndConditions);
          if (q.shippingAddress?.salespersonName) setSalespersonName(q.shippingAddress.salespersonName);
        })
        .catch(() => { });
    }
  }, []);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchData();
    }
  }, [tenantContext.companyId, fetchData]);

  // Synchronize next sequential invoice number whenever category changes
  useEffect(() => {
    if (tenantContext?.companyId) {
      apiClient
        .get<{ nextNumber: string }>(`/invoices/next-number?category=${category}`)
        .then((res) => {
          if (res?.nextNumber) {
            autoGeneratedInvoiceNumberRef.current = res.nextNumber;
            if (!invoiceNumberManuallyEditedRef.current) {
              setInvoiceNumber(res.nextNumber);
            }
          }
        })
        .catch(() => { });
    }
  }, [category, tenantContext?.companyId]);

  const selectedParty = parties.find((p) => p.id === partyId);

  const filteredParties = useMemo(() => {
    if (!partySearchTerm) return parties;
    const q = partySearchTerm.toLowerCase();
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone && p.phone.toLowerCase().includes(q)) ||
        (p.gstin && p.gstin.toLowerCase().includes(q))
    );
  }, [parties, partySearchTerm]);

  const handlePartyChange = (id: string) => {
    setPartyId(id);
    setIsPartyDropdownOpen(false);
    setPartySearchTerm("");
    setDueDateManuallyEdited(false);
    const selected = parties.find((p) => p.id === id);
    if (selected) {
      const st = resolvePartyStateCode(selected, currentCompany?.stateCode);
      if (st) setPlaceOfSupply(st);
      if (selected.creditDays && selected.creditDays > 0) {
        setPaymentTermsDays(selected.creditDays);
        const computed = computeDueDateFromCreditDays(invoiceDate, selected.creditDays);
        if (computed) setDueDate(computed);
      } else if (selected.creditDays === undefined) {
        setDueDate("");
        apiClient
          .get(`/masters/parties/${id}`)
          .then((res: any) => {
            const detail = res?.data || res;
            const days = Number(detail?.creditDays || 0);
            if (days > 0) {
              setPaymentTermsDays(days);
              const computed = computeDueDateFromCreditDays(invoiceDate, days);
              if (computed) setDueDate(computed);
            }
          })
          .catch(() => { });
      } else {
        setPaymentTermsDays(0);
        setDueDate("");
      }
    }

    // Automatically recalculate item prices & party discounts in existing rows only if not manually overridden
    setRows((prevRows) =>
      prevRows.map((r) => {
        if (!r.itemId || r.isManualRate) return r;
        const it = items.find((i) => i.id === r.itemId);
        const partyDisc = getPartyItemDiscount(id, r.itemId, selected?.name, it?.name);
        if (partyDisc !== null) {
          return {
            ...r,
            unitPrice: it ? it.retailPrice : r.unitPrice,
            discountPercent: partyDisc,
          };
        }
        const partyPrice = getPartyItemPrice(id, r.itemId, selected?.name, it?.name);
        if (partyPrice !== null) {
          return { ...r, unitPrice: partyPrice };
        } else if (it && (Number(r.unitPrice) || 0) === 0) {
          return { ...r, unitPrice: it.retailPrice };
        }
        return r;
      })
    );
  };

  const isItemOutOfStock = (item: any) => {
    if (!item) return false;
    const isService = String(item.type || "PRODUCT").toUpperCase() === "SERVICE";
    if (isService) return false;
    const availStock = Number(item.currentStock ?? item.stockQuantity ?? 0);
    return availStock <= 0;
  };

  const handleItemSelect = (idx: number, itId: string) => {
    const item = items.find((i) => i.id === itId);
    if (!item) return;

    if (isItemOutOfStock(item)) {
      const msg = `"${item.name}" is out of stock (Stock: 0) and cannot be selected.`;
      setError(msg);
      setToastMessage(msg);
      return;
    }

    const partyDisc = partyId
      ? getPartyItemDiscount(partyId, item.id, selectedParty?.name, item.name)
      : null;
    const partyPrice = partyId && partyDisc === null
      ? getPartyItemPrice(partyId, item.id, selectedParty?.name, item.name)
      : null;
    const effectiveUnitPrice = partyPrice !== null ? partyPrice : item.retailPrice;
    const effectiveDiscount = partyDisc !== null ? partyDisc : (Number((item as any).discountPercent) || 0);

    const isService = String((item as any).type || "PRODUCT").toUpperCase() === "SERVICE";
    const updated = [...rows];
    updated[idx] = {
      ...updated[idx],
      itemId: item.id,
      hsnCode: item.hsnCode || (isService ? "998314" : "1001"),
      unitPrice: effectiveUnitPrice,
      discountPercent: effectiveDiscount,
      taxRate: item.taxRate,
      isManualRate: false,
    };
    setRows(updated);
  };

  const handleRowChange = (
    idx: number,
    field: keyof InvoiceItemRow,
    val: any
  ) => {
    const updated = [...rows];
    updated[idx] = {
      ...updated[idx],
      [field]: val,
      ...(field === "unitPrice" ? { isManualRate: true } : {}),
    };
    setRows(updated);
  };

  const handleAddRow = (specificItemId?: string) => {
    const firstInStock = items.find((it) => !isItemOutOfStock(it));
    const firstItem = specificItemId ? items.find((it) => it.id === specificItemId) : firstInStock;
    if (firstItem && isItemOutOfStock(firstItem)) {
      const msg = `"${firstItem.name}" is out of stock (Stock: 0) and cannot be added.`;
      setError(msg);
      setToastMessage(msg);
      return;
    }
    const partyPrice =
      partyId && firstItem?.id
        ? getPartyItemPrice(partyId, firstItem.id, selectedParty?.name, firstItem.name)
        : null;
    const effectiveUnitPrice = partyPrice !== null ? partyPrice : (firstItem?.retailPrice || 100);

    setRows((prev) => [
      ...prev,
      {
        rowId: `row-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        itemId: firstItem?.id || "",
        hsnCode: firstItem?.hsnCode || "1001",
        quantity: 1,
        unit: "PCS",
        unitPrice: effectiveUnitPrice,
        discountPercent: 0,
        taxRate: firstItem?.taxRate ?? quickSettings.defaultTaxRate ?? 5,
      },
    ]);
  };

  const handleAddBlankRow = () => {
    const firstInStock = items.find((it) => !isItemOutOfStock(it));
    setRows((prev) => [
      ...prev,
      {
        rowId: `row-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        itemId: firstInStock?.id || "",
        hsnCode: firstInStock?.hsnCode || "1001",
        quantity: 1,
        unit: "PCS",
        unitPrice: 0,
        discountPercent: 0,
        taxRate: quickSettings.defaultTaxRate ?? 5,
      },
    ]);
  };

  const handleRemoveRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  // Additional Charges Handlers
  const handleAddChargeRow = () => {
    setAdditionalCharges((prev) => [
      ...prev,
      {
        id: String(Date.now()),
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

  // Statutory GST tax calculations
  const companyState = currentCompany?.stateCode || "24";
  const posState = placeOfSupply || (selectedParty ? resolvePartyStateCode(selectedParty, companyState) : companyState);
  const isInterState = posState !== companyState;

  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;
  let totalQty = 0;
  let totalDiscountAmt = 0;

  rows.forEach((r) => {
    const qty = Number(r.quantity) || 0;
    const rate = Number(r.unitPrice) || 0;
    const disc = Number(r.discountPercent) || 0;
    totalQty += qty;

    const gross = qty * rate;
    const discAmt = (gross * disc) / 100;
    totalDiscountAmt += discAmt;
    const grossAfterDisc = gross - discAmt;

    let taxable = grossAfterDisc;
    let taxAmount = 0;
    if (isTaxInclusive) {
      taxable = grossAfterDisc / (1 + r.taxRate / 100);
      taxAmount = grossAfterDisc - taxable;
    } else {
      taxable = grossAfterDisc;
      taxAmount = (taxable * r.taxRate) / 100;
    }

    totalTaxable += taxable;

    if (isInterState) {
      totalIgst += taxAmount;
    } else {
      totalCgst += taxAmount / 2;
      totalSgst += taxAmount / 2;
    }
  });

  // Calculate Additional Charges + Taxes
  let totalAdditionalCharges = 0;
  let additionalChargesTax = 0;
  additionalCharges.forEach((c) => {
    const amt = Number(c.amount) || 0;
    totalAdditionalCharges += amt;
    if (c.taxRate > 0) {
      const chargeTax = (amt * c.taxRate) / 100;
      additionalChargesTax += chargeTax;
      if (isInterState) {
        totalIgst += chargeTax;
      } else {
        totalCgst += chargeTax / 2;
        totalSgst += chargeTax / 2;
      }
    }
  });

  const totalTax = totalCgst + totalSgst + totalIgst;
  const itemsSubtotal = totalTaxable + totalTax;

  // Calculate Overall Discount
  const discValue = Number(overallDiscountAmount) || 0;

  const netBeforeRound =
    itemsSubtotal +
    totalAdditionalCharges -
    discValue;

  const roundedGrandTotal = autoRoundOff
    ? Math.round(netBeforeRound)
    : Number(netBeforeRound.toFixed(2));
  const roundOff = autoRoundOff ? roundedGrandTotal - netBeforeRound : 0;

  const effectiveReceived = isFullyPaid
    ? roundedGrandTotal
    : Number(amountReceived || 0);
  const balanceAmount = Math.max(0, roundedGrandTotal - effectiveReceived);

  const formatInr = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  const normalizeDateStr = (raw?: string | null): string => {
    if (!raw) return new Date().toISOString().split("T")[0];
    const clean = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
    const dmy = clean.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})$/);
    if (dmy) {
      return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    }
    const ymd = clean.match(/^(\d{4})[\/\.-](\d{1,2})[\/\.-](\d{1,2})$/);
    if (ymd) {
      return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`;
    }
    const d = new Date(clean);
    if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
    return new Date().toISOString().split("T")[0];
  };

  const resolveOrCreateCustomer = async (
    target: { name?: string | null; gstin?: string | null; phone?: string | null; address?: string | null; stateCode?: string | null }
  ): Promise<PartyOption | null> => {
    const rawName = (target.name || "").trim();
    const rawGstin = (target.gstin || "").trim().toUpperCase();
    const rawPhone = (target.phone || "").trim().replace(/\D/g, "");

    // 1. Match in local state parties
    let matched = parties.find(
      (p) =>
        (rawGstin && p.gstin && p.gstin.trim().toUpperCase() === rawGstin) ||
        (rawPhone && rawPhone.length >= 10 && p.phone && p.phone.replace(/\D/g, "").endsWith(rawPhone.slice(-10))) ||
        (rawName && p.name.trim().toLowerCase() === rawName.toLowerCase()) ||
        (rawName && rawName.length > 4 && p.name.toLowerCase().includes(rawName.toLowerCase()))
    );
    if (matched) return matched;

    // 2. Query backend parties
    try {
      const searchRes: any = await apiClient.get("/masters/parties", {
        type: "CUSTOMER",
        search: rawGstin || rawName || rawPhone,
        limit: 5,
      });
      const searchList = extractList<PartyOption>(searchRes);
      matched = searchList.find(
        (p) =>
          (rawGstin && p.gstin && p.gstin.trim().toUpperCase() === rawGstin) ||
          (rawPhone && rawPhone.length >= 10 && p.phone && p.phone.replace(/\D/g, "").endsWith(rawPhone.slice(-10))) ||
          (rawName && p.name.trim().toLowerCase() === rawName.toLowerCase())
      );
      if (matched) {
        setParties((prev) => (prev.some((p) => p.id === matched!.id) ? prev : [matched!, ...prev]));
        return matched;
      }
    } catch (err) {
      console.warn("Party search warning:", err);
    }

    // 3. Auto-create customer if name provided
    if (rawName && rawName.length > 1) {
      try {
        const stateCode = target.stateCode || (rawGstin ? rawGstin.slice(0, 2) : "24");
        const res: any = await apiClient.post("/masters/parties", {
          type: "CUSTOMER",
          name: rawName,
          phone: rawPhone || undefined,
          gstin: rawGstin || undefined,
          stateCode,
          billingAddress: {
            line1: (target.address || "").trim(),
            city: "Ahmedabad",
            pincode: "380001",
          },
        });
        if (res?.id) {
          const newParty: PartyOption = {
            id: res.id,
            name: res.name || rawName,
            phone: res.phone || rawPhone,
            gstin: res.gstin || rawGstin,
            stateCode: res.stateCode || stateCode,
            address: target.address || "",
            type: "CUSTOMER",
          };
          setParties((prev) => [newParty, ...prev]);
          return newParty;
        }
      } catch (err: any) {
        console.warn("Auto-create customer note:", err);
      }
    }
    return null;
  };

  const resolveOrCreateItem = async (
    nameOrDesc?: string,
    hsn?: string,
    rate?: number,
    taxRate?: number,
    unitSymbol?: string
  ): Promise<ItemOption | null> => {
    const cleanName = (nameOrDesc || "").trim();
    if (!cleanName) return null;
    const lower = cleanName.toLowerCase();

    // 1. Check local state items
    let match = items.find(
      (i) =>
        i.name.toLowerCase() === lower ||
        (cleanName.length > 3 && i.name.toLowerCase().includes(lower)) ||
        (i.name.length > 3 && lower.includes(i.name.toLowerCase()))
    );
    if (match) return match;

    // 2. Query backend items
    try {
      const searchRes: any = await apiClient.get("/masters/items", { search: cleanName, limit: 5 });
      const searchList = extractList<ItemOption>(searchRes);
      match = searchList.find(
        (i) =>
          i.name.toLowerCase() === lower ||
          i.name.toLowerCase().includes(lower) ||
          lower.includes(i.name.toLowerCase())
      );
      if (match) {
        setItems((prev) => (prev.some((it) => it.id === match!.id) ? prev : [match!, ...prev]));
        return match;
      }
    } catch (err) {
      console.warn("Item search warning:", err);
    }

    // 3. Auto-create item in catalog
    try {
      let primaryUomId = units[0]?.id;
      if (!primaryUomId) {
        const uomRes: any = await apiClient.get("/masters/units").catch(() => []);
        const uomList = extractList<any>(uomRes);
        if (uomList.length > 0) {
          setUnits(uomList);
          primaryUomId = uomList[0].id;
        } else {
          const newUom: any = await apiClient.post("/masters/units", {
            name: "Pieces",
            symbol: "PCS",
            uqcCode: "PCS",
            decimalPlaces: 0,
          }).catch(() => null);
          if (newUom?.id) {
            setUnits([newUom]);
            primaryUomId = newUom.id;
          }
        }
      }

      const isService =
        (hsn && hsn.startsWith("99")) ||
        lower.includes("service") ||
        lower.includes("charge");

      const created: any = await apiClient.post("/masters/items", {
        type: isService ? "SERVICE" : "PRODUCT",
        name: cleanName,
        hsnCode: hsn?.trim() || (isService ? "9983" : "1001"),
        primaryUomId: primaryUomId || undefined,
        taxRate: Number(taxRate) || 0,
        purchaseRate: Number(rate) || 0,
        retailPrice: Number(rate) || 0,
      });

      if (created?.id) {
        const newItemOpt: ItemOption = {
          id: created.id,
          name: created.name,
          hsnCode: created.hsnCode,
          taxRate: created.taxRate,
          retailPrice: created.retailPrice,
          stockQuantity: created.stockQuantity ?? 0,
        };
        setItems((prev) => [newItemOpt, ...prev]);
        return newItemOpt;
      }
    } catch (createErr) {
      console.error("Auto-create item failed:", createErr);
    }
    return null;
  };

  const executeAiScan = async (fileToScan?: File) => {
    const file = fileToScan || uploadedFile;
    if (!file) return;

    setIsAiProcessing(true);
    setScanError(null);
    setScanSuccessBanner(null);
    setScanDurationSeconds("0.0");
    const scanStartTime = performance.now();

    const progressSteps = [
      lang === "gu" ? "દસ્તાવેજ વાંચી રહ્યું છે..." : "Reading document stream...",
      lang === "gu" ? "AI જેમિની વિઝન સ્કેન કરી રહ્યું છે..." : "AI Gemini Vision is analyzing invoice...",
      lang === "gu" ? "ગ્રાહક અને GSTIN શોધી રહ્યું છે..." : "Detecting Customer, GSTIN & Invoice #...",
      lang === "gu" ? "આઇટમ્સ, HSN અને ટેક્સ રેટ સ્કેન થાય છે..." : "Parsing items, HSN & tax rates...",
      lang === "gu" ? "ફોર્મમાં વિગતો ભરાઈ રહી છે..." : "Autofilling sales invoice form...",
    ];

    let stepTimer = 0;
    setScanProgressText(progressSteps[0]);
    const interval = setInterval(() => {
      stepTimer++;
      setScanProgressText(progressSteps[stepTimer % progressSteps.length]);
    }, 1200);

    const timerInterval = setInterval(() => {
      const elapsed = (performance.now() - scanStartTime) / 1000;
      setScanDurationSeconds(elapsed.toFixed(1));
    }, 100);

    try {
      const formData = new FormData();
      formData.append("file", file, file.name);

      const response: any = await apiClient.post(
        "/purchases/scans/upload?async=true",
        formData,
        undefined,
        undefined,
        { timeoutMs: 60000 }
      );

      let finalRecord = response;
      if (response?.status === "PROCESSING" || response?.status === "PENDING") {
        const pollStart = performance.now();
        while (finalRecord.status === "PROCESSING" || finalRecord.status === "PENDING") {
          if (performance.now() - pollStart > 90000) break;
          await new Promise((r) => setTimeout(r, 1200));
          try {
            finalRecord = await apiClient.get(`/purchases/scans/${response.id}`);
          } catch {
            break;
          }
        }
      }

      const ed = finalRecord?.extractedData;
      if (ed) {
        const inv = ed.invoice || {};
        const buyer = ed.buyer || {};
        const sup = ed.supplier || {};
        const itemsList = ed.items || [];
        const rawOcr = finalRecord?.rawOcrText || "";

        // 1. Invoice Number
        let detectedInvNo = inv.invoiceNumber || ed.invoiceNumber;
        if (!detectedInvNo || /^(?:screenshot|img_|file_)/i.test(detectedInvNo.trim())) {
          const payMatch = rawOcr.match(/pay_[A-Za-z0-9]+/i) ||
            rawOcr.match(/(?:Payment\s*Id|Payment\s*ID|Order\s*Id|Order\s*ID|Txn\s*Id|Transaction\s*Id|Ref\s*No|Reference\s*No)[\s:]+([A-Za-z0-9_-]+)/i);
          if (payMatch) {
            detectedInvNo = payMatch[1] || payMatch[0];
          } else {
            detectedInvNo = file.name.replace(/\.[^/.]+$/, "").substring(0, 16);
          }
        }
        if (detectedInvNo) {
          invoiceNumberManuallyEditedRef.current = true;
          setInvoiceNumber(detectedInvNo);
        }

        // 2. Invoice Date & Due Date
        if (inv.invoiceDate || ed.invoiceDate) {
          setInvoiceDate(normalizeDateStr(inv.invoiceDate || ed.invoiceDate));
        }
        if (inv.dueDate || ed.dueDate) {
          setDueDate(normalizeDateStr(inv.dueDate || ed.dueDate));
          setShowDueDate(true);
        }

        // 3. Customer / Party Matching ("Bill To")
        const targetParty = (buyer.name || buyer.gstin) ? buyer : sup;
        const resolvedParty = await resolveOrCreateCustomer(targetParty);
        if (resolvedParty) {
          setPartyId(resolvedParty.id);
          if (resolvedParty.stateCode) {
            setPlaceOfSupply(resolvedParty.stateCode);
          }
        } else if (targetParty.stateCode) {
          setPlaceOfSupply(targetParty.stateCode);
        }

        // 4. Line Items Mapping
        if (itemsList.length > 0) {
          const mappedRows: InvoiceItemRow[] = [];
          for (const it of itemsList) {
            const desc = it.description || it.itemName || "Item";
            const hsn = it.hsnCode || "1001";
            const unitPrice = Number(it.unitPrice) || Number(it.rate) || 0;
            const taxRate = Number(it.taxRate ?? it.gstRate ?? 5);
            const qty = Number(it.quantity) || 1;
            const disc = Number(it.discountPercent ?? it.discountAmount ?? 0);

            const resolvedItem = await resolveOrCreateItem(desc, hsn, unitPrice, taxRate, it.unit);

            let chosenId = resolvedItem?.id;
            const chosenHsn = resolvedItem?.hsnCode || hsn;
            const chosenRate = unitPrice > 0 ? unitPrice : (resolvedItem?.retailPrice || 100);
            const chosenTax = resolvedItem?.taxRate !== undefined ? resolvedItem.taxRate : taxRate;

            if (!chosenId) {
              const fallbackItem: ItemOption = {
                id: `scanned_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                name: desc,
                hsnCode: chosenHsn,
                retailPrice: chosenRate,
                taxRate: chosenTax,
              };
              setItems((prev) => [fallbackItem, ...prev]);
              chosenId = fallbackItem.id;
            }

            mappedRows.push({
              itemId: chosenId,
              hsnCode: chosenHsn,
              quantity: qty,
              unitPrice: chosenRate,
              discountPercent: disc,
              taxRate: chosenTax,
            });
          }
          if (mappedRows.length > 0) {
            setRows(mappedRows);
            setNewlyScannedItemIndices(mappedRows.map((_, i) => i));
          }
        } else if (ed.financials?.grandTotal) {
          const gTot = Number(ed.financials.grandTotal);
          const resolvedItem = await resolveOrCreateItem("Commercial Sale / Item", "9983", gTot, 0, "PCS");
          setRows([
            {
              itemId: resolvedItem?.id || items[0]?.id || "",
              hsnCode: "9983",
              quantity: 1,
              unitPrice: gTot,
              discountPercent: 0,
              taxRate: 0,
            },
          ]);
          setNewlyScannedItemIndices([0]);
        }

        // 5. Auto Round Off
        if (ed.financials?.roundOff !== undefined && ed.financials?.roundOff !== null) {
          setAutoRoundOff(true);
        }

        const partyDisplayName = resolvedParty?.name || targetParty.name || "";
        const count = itemsList.length > 0 ? itemsList.length : 1;
        const finalSecs = ((performance.now() - scanStartTime) / 1000).toFixed(1);
        setScannedSummaryTime(finalSecs);
        setIsConfettiActive(true);
        setIsPartyNewlyScanned(true);

        // Dynamically increment scanned bills counter
        setScannedBillsCount((prev) => {
          const next = prev + 1;
          if (typeof window !== "undefined" && tenantContext.companyId) {
            localStorage.setItem(`billing_ai_scans_count_${tenantContext.companyId}`, String(next));
          }
          return next;
        });

        setScanSuccessBanner(
          lang === "gu"
            ? `સ્કેન સફળ (${finalSecs}s માં)! બિલ વિગતો ફોર્મમાં ભરાઈ ગઈ: ${partyDisplayName ? partyDisplayName + ", " : ""}બિલ #${detectedInvNo || ""}, ${count} આઇટમ્સ`
            : `Scanned in ${finalSecs}s! Form autofilled: ${partyDisplayName ? partyDisplayName + ", " : ""}Invoice #${detectedInvNo || ""}, ${count} item(s) extracted.`
        );
      } else {
        throw new Error(
          finalRecord?.errorMessage ||
          "AI could not extract structured fields from this document. Please verify the document is legible."
        );
      }
    } catch (err: any) {
      console.error("AI Scan failed:", err);
      setScanError(
        lang === "gu"
          ? `સ્કેન નિષ્ફળ: ${err.message || "દસ્તાવેજ વાંચવામાં ભૂલ આવી"}`
          : `Scan failed: ${err.message || "Failed to parse document"}`
      );
    } finally {
      clearInterval(interval);
      clearInterval(timerInterval);
      setIsAiProcessing(false);
      setScanProgressText("");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      executeAiScan(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadedFile(file);
      executeAiScan(file);
    }
  };

  // Create New Party submission handler
  const handleSaveNewParty = async (andNew: boolean = false) => {
    if (!partyFormData.name.trim()) {
      alert("Party name is required.");
      return;
    }
    setIsCreatingParty(true);
    try {
      const payload = {
        type: partyFormData.type,
        name: partyFormData.name.trim(),
        phone: partyFormData.phone.trim() || undefined,
        email: partyFormData.email.trim() || undefined,
        gstin: partyFormData.gstin.trim() || undefined,
        stateCode: partyFormData.gstin.trim().slice(0, 2) || "24",
        creditLimit: Number(partyFormData.creditLimit) || 0,
        creditDays: Number(partyFormData.creditDays) || 30,
        openingBalance: Number(partyFormData.openingBalance) || 0,
        // A customer amount to collect is a debit balance; an amount to pay is credit.
        openingType: partyFormData.balanceType === "TO_COLLECT" ? "DR" : "CR",
        billingAddress: {
          line1: partyFormData.billingLine1.trim(),
          city: partyFormData.billingCity.trim(),
          pincode: partyFormData.billingPincode.trim(),
        },
      };

      let newPartyObj: PartyOption;
      try {
        const res: any = await apiClient.post("/masters/parties", payload);
        newPartyObj = {
          id: res.id || String(Date.now()),
          name: res.name || partyFormData.name,
          phone: res.phone || partyFormData.phone,
          gstin: res.gstin || partyFormData.gstin,
          stateCode: payload.stateCode,
          address: `${partyFormData.billingLine1}, ${partyFormData.billingCity}`,
          outstandingBalance: partyFormData.openingBalance,
          type: partyFormData.type,
        };
      } catch {
        // Local fallback if API fails
        newPartyObj = {
          id: String(Date.now()),
          name: partyFormData.name,
          phone: partyFormData.phone,
          gstin: partyFormData.gstin,
          stateCode: payload.stateCode,
          address: `${partyFormData.billingLine1}, ${partyFormData.billingCity}`,
          outstandingBalance: partyFormData.openingBalance,
          type: partyFormData.type,
        };
      }

      setParties((prev) => [newPartyObj, ...prev]);
      setPartyId(newPartyObj.id);
      setPlaceOfSupply(newPartyObj.stateCode);
      setDueDateManuallyEdited(false);
      const createdCreditDays = Number((newPartyObj as any).creditDays ?? partyFormData.creditDays) || 0;
      if (createdCreditDays > 0) {
        setPaymentTermsDays(createdCreditDays);
        const computed = computeDueDateFromCreditDays(invoiceDate, createdCreditDays);
        if (computed) setDueDate(computed);
      }

      if (andNew) {
        setPartyFormData({
          type: "CUSTOMER",
          category: "",
          name: "",
          phone: "",
          gstin: "",
          panNumber: "",
          email: "",
          openingBalance: 0,
          balanceType: "TO_COLLECT",
          billingLine1: "",
          billingCity: "Ahmedabad",
          billingState: "Gujarat",
          billingPincode: "380001",
          creditLimit: 0,
          creditDays: 30,
          contactPersonName: "",
          contactPersonPhone: "",
          bankName: "",
          accountNumber: "",
          ifscCode: "",
        });
      } else {
        setIsCreatePartyModalOpen(false);
      }
    } finally {
      setIsCreatingParty(false);
    }
  };

  const handleSubmit = async (isDraft: boolean, isSaveAndNew: boolean = false) => {
    if (isSubmitting || invoiceSubmissionRef.current.locked) return;
    setError(null);

    // 1. Validate Customer / Party Selection
    if (!partyId) {
      const msg = "Please select a Customer / Party for this invoice.";
      setError(msg);
      setToastMessage("Customer / Party is required.");
      setIsPartyDropdownOpen(true);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    // 2. Validate Items Array
    if (!rows || rows.length === 0) {
      const msg = "Please add at least one line item to the invoice before saving.";
      setError(msg);
      setToastMessage("At least one line item is required.");
      setIsAddItemsModalOpen(true);
      return;
    }

    // 3. Ensure each row has an itemId, valid quantity, and available stock
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.itemId) {
        const msg = `Item at row #${i + 1} is empty. Please select an in-stock item.`;
        setError(msg);
        setToastMessage(msg);
        return;
      }
      const matchedItem = items.find((it) => it.id === r.itemId);
      if (matchedItem && isItemOutOfStock(matchedItem)) {
        const msg = `"${matchedItem.name}" at row #${i + 1} has 0 stock. Please remove or replace it before creating the invoice.`;
        setError(msg);
        setToastMessage(msg);
        return;
      }
      if (matchedItem && String((matchedItem as any).type || "PRODUCT").toUpperCase() !== "SERVICE") {
        const availStock = Number((matchedItem as any).currentStock ?? matchedItem.stockQuantity ?? 0);
        if (Number(r.quantity) > availStock) {
          const msg = `Insufficient stock for "${matchedItem.name}" at row #${i + 1} (Available: ${availStock}, Requested: ${r.quantity}).`;
          setError(msg);
          setToastMessage(msg);
          return;
        }
      }
      if (!r.quantity || Number(r.quantity) <= 0) {
        const msg = `Quantity for row #${i + 1} must be greater than zero.`;
        setError(msg);
        setToastMessage(msg);
        return;
      }
    }

    // 4. Validate Additional Information (Vehicle No. and E-Way Bill No.)
    const addInfoErrors = validateAdditionalInfo({
      transportMode,
      vehicleNo: vehicleNo || vehicleNumber,
      ewayBillNo: ewayBillNo || ewayBillNumber,
    });
    const firstAddInfoError =
      addInfoErrors.vehicleNo || addInfoErrors.ewayBillNo;
    if (firstAddInfoError) {
      setError(firstAddInfoError);
      setToastMessage(firstAddInfoError);
      return;
    }

    // State updates are asynchronous. Lock synchronously so a rapid double-click or
    // a keyboard shortcut cannot start a second invoice creation request.
    invoiceSubmissionRef.current.locked = true;
    setIsSubmitting(true);

    try {
      // Determine payment parameters
      const resolvedPaymentMode = isFullyPaid
        ? (paymentMode as any)
        : "UNPAID_CREDIT";
      const draftReceivedAmount = isDraft
        ? Math.min(roundedGrandTotal, Math.max(0, Number(effectiveReceived) || 0))
        : 0;

      const serializedAdditionalCharges = additionalCharges
        .filter((c) => Number(c.amount) > 0)
        .map((c) => ({
          name: c.name?.trim() || "Additional Charge",
          amount: Number(c.amount),
          taxRate: Number(c.taxRate) || 0,
        }));

      const trimmedInvoiceNumber = invoiceNumber.trim();
      const isManualInvoiceNumber =
        Boolean(trimmedInvoiceNumber) &&
        (invoiceNumberManuallyEditedRef.current ||
          (Boolean(autoGeneratedInvoiceNumberRef.current) &&
            trimmedInvoiceNumber !== autoGeneratedInvoiceNumberRef.current));

      const invoicePayload: any = {
        category,
        partyId,
        invoiceNumber: trimmedInvoiceNumber,
        isManualInvoiceNumber,
        invoiceDate: formatIsoDate(invoiceDate) || new Date().toISOString(),
        dueDate: formatIsoDate(dueDate),
        paymentMode: isDraft
          ? draftReceivedAmount > 0
            ? (paymentMode as any)
            : "UNPAID_CREDIT"
          : resolvedPaymentMode,
        isDraft: isDraft ? true : undefined,
        status: isDraft ? "DRAFT" : undefined,
        placeOfSupply: placeOfSupply || (selectedParty ? resolvePartyStateCode(selectedParty, companyState) : companyState) || "24",
        warehouseId: warehouseId || undefined,
        notes: notes.trim() || undefined,
        termsAndConditions: termsAndConditions.trim() || undefined,
        isTaxInclusive,
        additionalCharges: serializedAdditionalCharges,
        discountType: "AFTER_TAX",
        discountAmount: discValue > 0 ? discValue : undefined,
        overallDiscount: discValue,
        items: rows.map((r) => ({
          itemId: r.itemId || items[0]?.id,
          hsnCode: r.hsnCode || "1001",
          quantity: Number(r.quantity) || 1,
          unitPrice: Number(r.unitPrice) || 0,
          discountPercent: Number(r.discountPercent) || 0,
          taxRate: r.taxRate,
          isTaxInclusive,
        })),
        receivedAmount: isDraft
          ? draftReceivedAmount
          : isFullyPaid && !(paymentMode !== "CASH" && depositToAccountId)
            ? roundedGrandTotal
            : 0,
        poNumber: quickSettings.enablePoDetails ? poNumber || undefined : undefined,
        poDate: quickSettings.enablePoDetails && poDate ? new Date(poDate).toISOString() : undefined,
        vehicleNumber: (vehicleNo || vehicleNumber).trim() || undefined,
        ewayBillNumber: (ewayBillNo || ewayBillNumber).trim() || undefined,
        shippingAddress: {
          // Kept with the document metadata as well, because older API versions
          // return shippingAddress consistently even when they omit top-level charges.
          ...(serializedAdditionalCharges.length > 0 ? { additionalCharges: serializedAdditionalCharges } : {}),
          ...((quickSettings.showShippingAddress && shippingAddress) ? { address: shippingAddress } : {}),
          ...(vehicleNo || vehicleNumber ? { vehicleNo: (vehicleNo || vehicleNumber).trim() } : {}),
          ...((ewayBillNo || ewayBillNumber).trim() ? { ewayBillNo: (ewayBillNo || ewayBillNumber).trim() } : {}),
          ...(dispatchDate ? { dispatchDate } : {}),
          ...(transportMode ? { transportMode } : {}),
          ...(salespersonName.trim() ? { salespersonName: salespersonName.trim() } : {}),
          ...(paymentReferenceNo.trim() ? { paymentReferenceNo: paymentReferenceNo.trim() } : {}),
          ...(chequeNumber.trim() ? { chequeNumber: chequeNumber.trim() } : {}),
          ...(chequeDate ? { chequeDate } : {}),
          ...(paymentBankName.trim() ? { bankName: paymentBankName.trim() } : {}),
          ...(upiId.trim() ? { upiId: upiId.trim() } : {}),
          ...(tcsSection
            ? {
              tcsSection,
              tcsRate: tcsSection === "206C_1H" ? 0.1 : 1,
              tcsAmount: Math.round((roundedGrandTotal * (tcsSection === "206C_1H" ? 0.1 : 1)) / 100 * 100) / 100,
            }
            : {}),
        },
      };

      const submitIdempotencyKey =
        invoiceSubmissionRef.current.idempotencyKey ||
        `sales-inv-${invoiceNumber || "pending"}-${Date.now()}-${rows.length}-${roundedGrandTotal}`;
      invoiceSubmissionRef.current.idempotencyKey = submitIdempotencyKey;
      const res: any = await apiClient.post(
        `/sales/invoices${isDraft ? "?isDraft=true" : ""}`,
        invoicePayload,
        undefined,
        submitIdempotencyKey,
      );

      // If payment was recorded (full with selected bank account, or partial), post it against the created invoice
      const shouldPostPayment =
        !isDraft &&
        effectiveReceived > 0 &&
        res?.id &&
        (!isFullyPaid || (paymentMode !== "CASH" && Boolean(depositToAccountId)));

      if (shouldPostPayment) {
        try {
          await apiClient.post(`/sales/invoices/${res.id}/payments`, {
            amount: effectiveReceived,
            paymentMode,
            depositToAccountId:
              paymentMode !== "CASH" ? depositToAccountId || undefined : undefined,
            referenceNo: chequeNumber.trim() || paymentReferenceNo.trim() || undefined,
            paymentDate: new Date(invoiceDate).toISOString(),
            notes: [
              "Initial payment recorded at invoice creation",
              paymentBankName.trim() ? `Bank: ${paymentBankName.trim()}` : "",
              chequeDate ? `Cheque Date: ${chequeDate}` : "",
              upiId.trim() ? `UPI: ${upiId.trim()}` : "",
            ].filter(Boolean).join(" • "),
          });
        } catch (payErr) {
          console.warn("Initial payment recording error:", payErr);
        }
      }

      // Update sequence in quick settings
      const nextSeq = incrementSequenceNumber(quickSettings.invoiceSequence);
      const updatedSettings = { ...quickSettings, invoiceSequence: nextSeq };
      setQuickSettings(updatedSettings);
      const companyKey = tenantContext?.companyId || "default";
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(`billing_quick_settings_${companyKey}`, JSON.stringify(updatedSettings));
        }
      } catch { }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("refresh-notifications"));
      }

      if (isSaveAndNew) {
        invoiceSubmissionRef.current.idempotencyKey = null;
        invoiceNumberManuallyEditedRef.current = false;
        apiClient
          .get<{ nextNumber: string }>(`/invoices/next-number?category=${category}`)
          .then((nextRes) => {
            if (nextRes?.nextNumber) {
              autoGeneratedInvoiceNumberRef.current = nextRes.nextNumber;
              setInvoiceNumber(nextRes.nextNumber);
            }
          })
          .catch(() => { });
        setRows([]);
        setPartyId("");
        setPoNumber("");
        setPoDate("");
        setVehicleNumber("");
        setEwayBillNumber("");
        setShippingAddress("");
        setContactPersonName("");
        setContactPersonPhone("");
        setCustomFieldValues({});
        setAmountReceived("");
        setIsFullyPaid(false);
        setUploadedFile(null);
        setToastMessage("Invoice created successfully! Ready for next invoice.");
      } else {
        const dest =
          category === "SALES_ORDER"
            ? "/sales/orders"
            : category === "PROFORMA_INVOICE"
              ? "/sales/proforma"
              : category === "DELIVERY_CHALLAN"
                ? "/sales/delivery-challan"
                : isDraft
                  ? "/sales/invoices?status=DRAFT"
                  : "/sales/invoices";
        setToastMessage(
          category === "SALES_ORDER"
            ? `Sales Order #${invoiceNumber} created successfully!`
            : isDraft
              ? `Draft invoice saved successfully!`
              : `Invoice #${invoiceNumber} created successfully!`,
        );
        router.push(dest);
      }
    } catch (err: any) {
      console.error("Error creating sales invoice:", err);
      const msg = err.messageGujarati || err.message || "Failed to create sales invoice. Please check the details.";
      setError(msg);
      setToastMessage(msg);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      invoiceSubmissionRef.current.locked = false;
      setIsSubmitting(false);
    }
  };

  // Keyboard Shortcuts Listener (Shift+S, Shift+N, Shift+I, Shift+P, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAddItemsModalOpen(false);
        setIsQuickSettingsOpen(false);
        setIsShortcutsOpen(false);
        setIsSignatureModalOpen(false);
        setIsPartyDropdownOpen(false);
        setIsScannerOpen(false);
        setIsSplitPaymentOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSubmit(false, false);
        return;
      }
      if (isEditableEventTarget(e.target)) {
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "S") {
        e.preventDefault();
        handleSubmit(false, false);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "N") {
        e.preventDefault();
        handleSubmit(false, true);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "I") {
        e.preventDefault();
        setIsAddItemsModalOpen(true);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "P") {
        e.preventDefault();
        setIsPartyDropdownOpen((prev) => !prev);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "D") {
        e.preventDefault();
        setShowOverallDiscount((prev) => !prev);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "R") {
        e.preventDefault();
        setAutoRoundOff((prev) => !prev);
        return;
      }
      if (e.shiftKey && e.key.toUpperCase() === "M") {
        e.preventDefault();
        setViewMode((prev) => (prev === "edit" ? "preview" : "edit"));
        return;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSubmit]);

  return (
    <div className="min-h-screen bg-[#F6F8F7] pb-24 text-slate-800">
      {/* =========================================================================
          TOP BAR: Compact Forest Teal Signature Enterprise Toolbar (Full-Width)
          ========================================================================= */}
      {/* Top header replaced by unified DocumentHeaderCard */}

      {/* =========================================================================
          SLIDE-OVER DRAWER: AI Document Scanner & Autofill Utility
          (Clean slide-over drawer that frees up 100% of the invoice canvas)
          ========================================================================= */}
      {showAiPanel && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop blur */}
          <div
            onClick={() => setShowAiPanel(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">

              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-orange-50/60 to-amber-50/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0F172A] to-[#E65F12] text-white flex items-center justify-center shadow-xs">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#182230]">
                      AI Bill Scanner
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Extract items, GST & totals automatically
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    FREE • {remainingScans} LEFT
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAiPanel(false)}
                    className="w-8 h-8 rounded-lg hover:bg-slate-200/60 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                    title="Close scanner drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* Stats Summary Strip */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-slate-700">
                    <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                    <span><strong>{scannedBillsCount}</strong> bills scanned</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium text-orange-700 justify-end">
                    <Clock className="w-3.5 h-3.5 text-orange-600" />
                    <span><strong>~{timeSavedMinutes} mins</strong> saved</span>
                  </div>
                </div>

                {/* Live Processing Card */}
                {isAiProcessing ? (
                  <div className="border-2 border-dashed border-orange-400 bg-orange-50/90 rounded-2xl p-6 text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-3xl">
                      <Search className="w-6 h-6 text-orange-600 animate-spin" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-orange-950">
                        Analyzing Document...
                      </p>
                      <p className="text-xl font-semibold tabular-nums text-orange-600 mt-0.5">
                        {scanDurationSeconds}s
                      </p>
                    </div>
                    <div className="w-full bg-orange-200 rounded-full h-2 overflow-hidden">
                      <div className="bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600 h-2 w-full animate-pulse" />
                    </div>
                    <p className="text-xs font-semibold text-orange-800">
                      {scanProgressText || "AI Gemini Vision is extracting fields..."}
                    </p>
                    <p className="text-[10px] text-amber-900 bg-amber-100/80 p-2 rounded-lg border border-amber-300 flex items-center justify-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 inline shrink-0" />
                      <span>Please check extracted details actively before saving.</span>
                    </p>
                  </div>
                ) : uploadedFile ? (
                  /* Scanned / Uploaded Thumbnail Card */
                  <div className="border-2 border-emerald-400 bg-emerald-50/70 rounded-2xl p-4 text-left space-y-3 shadow-xs">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-7 h-7 text-emerald-600 shrink-0" />
                        <div className="truncate max-w-[200px]">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {uploadedFile.name}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {(uploadedFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                        <Check className="w-3 h-3" /> Ready
                      </span>
                    </div>

                    {scannedSummaryTime && (
                      <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between font-medium">
                        <span>Scanned in {scannedSummaryTime}s!</span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Autofilled into form
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => executeAiScan()}
                        className="flex-1 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-[13px] font-medium transition-colors shadow-2xs cursor-pointer"
                      >
                        ↻ Re-scan Document
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedFile(null);
                          setScannedSummaryTime(null);
                          setScanSuccessBanner(null);
                          setScanError(null);
                        }}
                        className="py-2 px-3 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-xl text-[13px] font-medium transition-colors shadow-2xs cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Drag & Drop Upload Zone */
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragOver
                      ? "border-orange-500 bg-orange-100/70 scale-[1.01]"
                      : "border-orange-300 bg-orange-50/40 hover:bg-orange-50/80 hover:border-orange-400"
                      }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl mb-3 shadow-inner">
                      <FileText className="w-6 h-6 text-orange-600" />
                    </div>
                    <p className="text-xs font-bold text-orange-950">
                      {isDragOver ? "Drop file to scan immediately" : "Click or Drag & Drop invoice here"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Supports PDF, JPG, JPEG & PNG (max 5MB)
                    </p>
                  </div>
                )}

                {/* Proceed Button */}
                {!scannedSummaryTime && (
                  <button
                    type="button"
                    disabled={!uploadedFile || isAiProcessing}
                    onClick={() => executeAiScan()}
                    className={`w-full py-2.5 font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${!uploadedFile || isAiProcessing
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-orange-500/20 active:scale-95 cursor-pointer"
                      }`}
                  >
                    {isAiProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>{scanProgressText || "Extracting Data..."}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-white" />
                        <span>{uploadedFile ? "Proceed & Autofill Invoice" : "Upload File to Proceed"}</span>
                      </>
                    )}
                  </button>
                )}

                {/* How it works card */}
                {showHowItWorks && (
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-blue-500" /> How AI Scanning Works
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowHowItWorks(false)}
                        className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <ul className="text-[11px] text-slate-600 space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-[10px]">1</span>
                        <span>Upload any customer invoice or challan document</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-[10px]">2</span>
                        <span>AI extracts customer, GSTIN, line items & taxes</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">3</span>
                        <span>Form is filled instantly with zero manual typing</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MAIN APPLICATION CANVAS
          ========================================================================= */}
      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-28 sm:pb-32 space-y-4">

        {/* Validation or API Error Banner */}
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-rose-500 hover:text-rose-800 font-bold p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* AI Scan Success / Error Notifications */}
        {scanSuccessBanner && (
          <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-medium shadow-xs">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{scanSuccessBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setScanSuccessBanner(null)}
              className="text-emerald-500 hover:text-emerald-700 font-bold ml-3 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {scanError && (
          <div className="flex items-center justify-between p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-medium shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>{scanError}</span>
            </div>
            <button
              type="button"
              onClick={() => setScanError(null)}
              className="text-rose-500 hover:text-rose-700 font-bold ml-3 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* =======================================================================
            VIEW MODE: PREVIEW MODE (A4 Tax Invoice Document Sheet)
            ======================================================================= */}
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
                  <span>← {lang === "gu" ? "એડિટ મોડ પર પાછા જાઓ" : "Back to Edit Mode"}</span>
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-[#182230] flex items-center gap-2">
                    <span>{lang === "gu" ? "વેચાણ બિલ પ્રિવ્યૂ" : "Sales Invoice Preview"}</span>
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
              <div className="flex items-center gap-2 flex-wrap">
                <div className="w-48">
                  <CustomSelect
                    size="sm"
                    value={copyType}
                    onChange={(val: any) => setCopyType(val as InvoiceCopyType)}
                    options={INVOICE_COPY_OPTIONS.map((opt) => ({
                      value: opt.value,
                      label: opt.label,
                    }))}
                    triggerClassName="rounded-xl border-slate-200 bg-white text-xs font-medium h-9"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-[13px] font-medium shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 inline mr-1" />
                  <span>{lang === "gu" ? "પ્રિન્ટ" : "Print Invoice"}</span>
                </button>
              </div>
            </div>

            {/* Themed Document using DynamicThemedInvoice */}
            <div className="bg-slate-100/70 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto flex justify-center">
              <DynamicThemedInvoice
                invoice={{
                  category: category || "TAX_INVOICE",
                  copyType,
                  invoiceNumber: invoiceNumber || "INV-001",
                  invoiceDate: invoiceDate,
                  dueDate: dueDate,
                  paymentMode: paymentMode,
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
                  roundOff: roundOff,
                  grandTotal: roundedGrandTotal,
                  paidAmount: Number(effectiveReceived) || 0,
                  balanceAmount: balanceAmount,
                  notes: notes,
                  party: {
                    name: selectedParty?.name || "Cash Customer / Walk-in",
                    gstin: selectedParty?.gstin,
                    phone: selectedParty?.phone,
                    billingAddress: selectedParty?.address,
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
                    return {
                      id: r.rowId || `row-${idx}`,
                      description: it?.name || "Product / Item",
                      hsnCode: r.hsnCode,
                      quantity: qty,
                      unit: r.unit || "PCS",
                      unitPrice: rate,
                      discountPercent: disc,
                      taxRate: taxRate,
                      taxableAmount: taxable,
                      cgstAmount: !isInterState ? taxAmt / 2 : 0,
                      sgstAmount: !isInterState ? taxAmt / 2 : 0,
                      igstAmount: isInterState ? taxAmt : 0,
                      totalAmount: taxable + taxAmt,
                      item: { name: it?.name },
                    };
                  }),
                  eWayBillRecord: {
                    poNumber: poNumber,
                    vehicleNo: (vehicleNo || vehicleNumber).trim(),
                    ewayBillNo: (ewayBillNo || ewayBillNumber).trim(),
                    transportMode,
                    dispatchDate,
                  },
                }}
                settings={{
                  ...activeInvoiceTheme,
                  signatureUrl: signatureData || activeInvoiceTheme.signatureUrl || currentCompany?.signatureUrl || null,
                  termsAndConditions: {
                    ...activeInvoiceTheme.termsAndConditions,
                    sales: termsAndConditions || activeInvoiceTheme.termsAndConditions?.sales,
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
                  signatureUrl: signatureData || currentCompany?.signatureUrl,
                }}
                printableId="printable-sales-invoice"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* DOCUMENT HEADER CARD */}
            <DocumentHeaderCard
              title={lang === "gu" ? "વેચાણ ઇન્વોઇસ" : "Sales Invoice"}
              subtitle={lang === "gu" ? "તમારું ઇન્વોઇસ બનાવો અને મેનેજ કરો" : "Create and manage your invoice"}
              status="Draft"
              onPreview={() => setViewMode("preview")}
              onPrint={() => window.print()}
              onSave={() => handleSubmit(false, false)}
              onSaveAsDraft={() => handleSubmit(true, false)}
              isSaving={isSubmitting}
              saveButtonLabel="Save Invoice"
              moreMenuItems={[
                { label: " AI Bill Scanner", onClick: () => setShowAiPanel(true) },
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
                  label: "Customer",
                  required: true,
                  type: "custom",
                  customRender: (
                    <PartySelectorCompact
                      selectedParty={selectedParty}
                      searchTerm={partySearchTerm}
                      onSearchChange={(val: string) => {
                        setPartySearchTerm(val);
                        partiesDropdown.onSearch(val);
                      }}
                      isOpen={isPartyDropdownOpen}
                      onOpenChange={setIsPartyDropdownOpen}
                      filteredParties={filteredParties}
                      onSelectParty={handlePartyChange}
                      onClearParty={() => {
                        setPartyId("");
                        setDueDate("");
                        setDueDateManuallyEdited(false);
                        setPaymentTermsDays(0);
                        setPartySearchTerm("");
                        setPlaceOfSupply("");
                      }}
                      onAddNew={() => setIsCreatePartyModalOpen(true)}
                      placeholder="Search customer..."
                    />
                  ),
                },
                {
                  id: "invoiceNumber",
                  label: "Invoice No.",
                  type: "text",
                  value: invoiceNumber,
                  onChange: (value: string) => {
                    invoiceNumberManuallyEditedRef.current = true;
                    setInvoiceNumber(value);
                  },
                  placeholder: isLoading ? "Generating..." : "Auto-generated",
                },
                {
                  id: "invoiceDate",
                  label: "Invoice Date",
                  type: "date",
                  value: invoiceDate,
                  onChange: (val: string) => {
                    setInvoiceDate(val);
                    if (!dueDateManuallyEdited && selectedParty?.creditDays && selectedParty.creditDays > 0) {
                      const computed = computeDueDateFromCreditDays(val, selectedParty.creditDays);
                      if (computed) setDueDate(computed);
                    }
                  },
                },
                {
                  id: "dueDate",
                  label: "Due Date",
                  type: "date",
                  value: dueDate,
                  badge: formatDueDaysBadge(invoiceDate, dueDate),
                  onChange: (val: string) => {
                    setDueDate(val);
                    setDueDateManuallyEdited(true);
                  },
                },
                {
                  id: "placeOfSupply",
                  label: "Place of Supply",
                  type: "combobox",
                  value: placeOfSupply,
                  onChange: setPlaceOfSupply,
                  options: Object.entries(INDIAN_STATES)
                    .sort(([, firstState], [, secondState]) =>
                      firstState.name.localeCompare(secondState.name)
                    )
                    .map(([code, state]) => ({
                      label: `${state.name} (${code})`,
                      value: code,
                    })),
                },
                ...(warehouses.length > 0
                  ? [
                    {
                      id: "warehouseId",
                      label: "Dispatch Warehouse",
                      type: "select" as const,
                      value: warehouseId,
                      onChange: setWarehouseId,
                      options: warehouses.map((w: any) => ({
                        label: w.isDefault ? `${w.name} (Default)` : w.name,
                        value: w.id,
                      })),
                    },
                  ]
                  : []),
              ]}
            />

            {/* 1. FULL WIDTH ITEMS & SERVICES TABLE */}
            <DocumentItemsCard
              title="Items & Services"
              itemsCount={rows.length}
              totalQty={totalQty}
              itemsTotal={formatInr(totalTaxable)}
              // onScanItem={() => setShowAiPanel(true)}
              onImportItems={() => setIsAddItemsModalOpen(true)}
              onAddItem={() => setIsAddItemsModalOpen(true)}
              onAddBlankRow={handleAddBlankRow}
              addItemLabel="+ Add Item"
              emptyState={
                rows.length === 0 ? (
                  <div className="py-12 px-4 text-center text-slate-400">
                    <div className="max-w-xs mx-auto space-y-2">
                      <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="typo-empty-heading text-slate-700">No items added yet</p>
                      <p className="typo-empty-desc text-slate-400">Add an item from catalog or enter details below</p>
                      <button
                        type="button"
                        onClick={() => setIsAddItemsModalOpen(true)}
                        className="h-9 px-3 bg-[#0F172A] text-white rounded-xl typo-btn-primary shadow-2xs cursor-pointer"
                      >
                        + Add From Catalog
                      </button>
                    </div>
                  </div>
                ) : undefined
              }
            >
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAFBF7] border-b border-slate-200 text-slate-700 typo-table-th uppercase tracking-wider">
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
                      const qty = Number(row.quantity) || 0;
                      const rate = Number(row.unitPrice) || 0;
                      const disc = Number(row.discountPercent) || 0;
                      const gross = qty * rate;
                      const grossAfterDisc = gross - (gross * disc) / 100;
                      const effectiveTaxRate = row.taxRate || 0;
                      const lineTotal =
                        isTaxInclusive && effectiveTaxRate > 0
                          ? grossAfterDisc / (1 + effectiveTaxRate / 100)
                          : grossAfterDisc;

                      return (
                        <tr key={row.rowId || `row-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 text-center text-slate-400 typo-tabular text-[11px]">
                            {idx + 1}
                          </td>

                          <td className="py-3 px-3.5 min-w-[280px]">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <CustomCombobox
                                  size="sm"
                                  value={row.itemId}
                                  onChange={(val: any) => {
                                    const picked = items.find((it) => it.id === val);
                                    if (picked) itemsDropdown.pinItem(picked);
                                    handleItemSelect(idx, val);
                                  }}
                                  onSearch={itemsDropdown.onSearch}
                                  onLoadMore={itemsDropdown.onLoadMore}
                                  hasMore={itemsDropdown.hasMore}
                                  isLoadingMore={itemsDropdown.isLoadingMore}
                                  isLoading={itemsDropdown.isLoading}
                                  disableClientFilter
                                  options={items.map((it) => {
                                    const availStock = Number((it as any).currentStock ?? it.stockQuantity ?? 0);
                                    const isService = String((it as any).type || "PRODUCT").toUpperCase() === "SERVICE";
                                    const outOfStock = !isService && availStock <= 0;
                                    return {
                                      value: it.id,
                                      label: it.name,
                                      sublabel: isService ? "Service" : `Stock: ${availStock}`,
                                      disabled: outOfStock,
                                      badge: outOfStock ? "Out of Stock" : undefined,
                                    };
                                  })}
                                  placeholder="Select Item..."
                                  triggerClassName="rounded-xl border-slate-200 bg-slate-50/80 hover:bg-white"
                                />
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 w-28 min-w-[105px]">
                            <input
                              type="text"
                              value={row.hsnCode}
                              onChange={(e) => handleRowChange(idx, "hsnCode", e.target.value)}
                              className="w-full typo-invoice-no py-1.5 px-2 text-center bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:bg-white h-10"
                              placeholder="6205"
                            />
                          </td>

                          <td className="py-3 px-3 w-24 min-w-[95px]">
                            <CleanNumberInput
                              value={row.quantity}
                              onChange={(val) => handleRowChange(idx, "quantity", val)}
                              placeholder="1"
                              className="w-full typo-input py-1.5 px-2 text-center typo-tabular bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-[#1677E8] focus:ring-1 focus:ring-[#1677E8] h-10 shadow-2xs"
                            />
                          </td>

                          <td className="py-3 px-3 w-36 min-w-[130px]">
                            <div className="relative flex items-center">
                              <span className="absolute left-2.5 text-xs text-slate-400 font-medium pointer-events-none">₹</span>
                              <CleanNumberInput
                                value={row.unitPrice}
                                onChange={(val) => handleRowChange(idx, "unitPrice", val)}
                                placeholder="0.00"
                                className="w-full typo-input py-1.5 pl-6 pr-2 text-right typo-tabular bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white h-10"
                              />
                            </div>
                          </td>

                          <td className="py-3 px-3 w-28 min-w-[105px]">
                            <CleanNumberInput
                              value={row.discountPercent}
                              onChange={(val) => handleRowChange(idx, "discountPercent", val)}
                              placeholder="0"
                              suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                              className="w-full typo-input text-right typo-tabular bg-transparent focus:outline-none"
                              containerClassName="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 h-10"
                            />
                          </td>

                          <td className="py-3 px-3 w-28 min-w-[105px]">
                            <CleanNumberInput
                              value={row.taxRate}
                              onChange={(val) => handleRowChange(idx, "taxRate", val)}
                              placeholder="0"
                              suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                              className="w-full typo-input text-right typo-tabular bg-transparent focus:outline-none"
                              containerClassName="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 h-10"
                            />
                          </td>

                          <td className="py-3 px-3 text-right typo-table-amount text-slate-900 w-36 min-w-[130px] whitespace-nowrap">
                            ₹ {lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>

                          <td className="py-3 px-3 text-center w-14">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(idx)}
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

            {/* 2. BOTTOM WORKSPACE: NOTES & ADDITIONAL INFO (7 cols) + SUMMARY & PAYMENT (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column (7 cols): Notes, Terms & Additional Information */}
              <div className="lg:col-span-7 space-y-5">
                <DocumentNotesAndTermsCard
                  activeTab={activeNotesTab}
                  onTabChange={setActiveNotesTab}
                  notes={notes}
                  onNotesChange={setNotes}
                  terms={termsAndConditions}
                  onTermsChange={setTermsAndConditions}
                />

                <DocumentAdditionalInfoCard
                  transportMode={transportMode}
                  onTransportModeChange={setTransportMode}
                  vehicleNo={vehicleNo}
                  onVehicleNoChange={setVehicleNo}
                  ewayBillNo={ewayBillNo}
                  onEwayBillNoChange={setEwayBillNo}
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
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700">TCS Collection (Section 206C)</p>
                    <p className="text-[11px] text-slate-400">Optional Tax Collected at Source on high-value sales</p>
                  </div>
                  <select
                    value={tcsSection}
                    onChange={(e) => setTcsSection(e.target.value)}
                    className="h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#1677E8]"
                  >
                    <option value="">No TCS</option>
                    <option value="206C_1H">206C(1H) - Sale of Goods (0.1%)</option>
                    <option value="206C_1">206C(1) - Scrap /Specified Goods (1%)</option>
                  </select>
                </div>
              </div>

              {/* Right Column (5 cols): Summary Card + Payment Details Card */}
              <div className="lg:col-span-5 space-y-5">
                <DocumentSummaryCard
                  title="Invoice Summary"
                  subtotal={totalTaxable}
                  discount={discValue > 0 ? discValue : undefined}
                  preTaxRows={[
                    ...additionalCharges
                      .filter((charge) => Number(charge.amount) > 0)
                      .map((charge) => ({
                        label: charge.name.trim() || "Additional Charge",
                        value: Number(charge.amount),
                      })),
                    ...(totalAdditionalCharges > 0
                      ? [{
                        label: "Taxable Amount",
                        value: totalTaxable + totalAdditionalCharges,
                        className: "font-semibold pt-1 border-t border-slate-100",
                      }]
                      : []),
                  ]}
                  cgst={!isInterState ? totalCgst : undefined}
                  sgst={!isInterState ? totalSgst : undefined}
                  igst={isInterState ? totalIgst : undefined}
                  customRows={[]}
                  roundOff={roundOff}
                  grandTotal={roundedGrandTotal}
                  amountInWords={numberToWordsINR(roundedGrandTotal)}
                />

                <DocumentPaymentCard
                  isPurchase={false}
                  amountLabel="Amount Received"
                  amountReceived={isFullyPaid ? roundedGrandTotal : amountReceived}
                  onAmountReceivedChange={(val) => {
                    setIsFullyPaid(false);
                    setAmountReceived(val === "" ? "" : val);
                  }}
                  paymentMode={paymentMode}
                  onPaymentModeChange={setPaymentMode}
                  paymentReferenceNo={paymentReferenceNo}
                  onPaymentReferenceNoChange={setPaymentReferenceNo}
                  chequeNumber={chequeNumber}
                  onChequeNumberChange={setChequeNumber}
                  chequeDate={chequeDate}
                  onChequeDateChange={setChequeDate}
                  bankName={paymentBankName}
                  onBankNameChange={setPaymentBankName}
                  bankAccounts={bankAccounts}
                  selectedBankAccountId={depositToAccountId}
                  onSelectedBankAccountIdChange={(val) => {
                    setDepositToAccountId(val);
                    const acc = bankAccounts.find((b) => b.id === val);
                    if (acc) setPaymentBankName(acc.name);
                  }}
                  upiId={upiId}
                  onUpiIdChange={setUpiId}
                  balanceDue={balanceAmount}
                  onPaidInFull={() => {
                    setIsFullyPaid(true);
                    setAmountReceived(roundedGrandTotal);
                  }}
                />
              </div>
            </div>

            {/* STICKY BOTTOM ACTION BAR */}
            <DocumentBottomBar
              totalItems={rows.length}
              totalAmount={roundedGrandTotal}
              onSaveAsDraft={() => handleSubmit(true, false)}
              onSave={() => handleSubmit(false, false)}
              isSaving={isSubmitting}
              saveButtonLabel={category === "SALES_ORDER" ? "Save Sales Order" : "Save Invoice"}
              backHref={
                category === "SALES_ORDER"
                  ? "/sales/orders"
                  : category === "PROFORMA_INVOICE"
                    ? "/sales/proforma"
                    : category === "DELIVERY_CHALLAN"
                      ? "/sales/delivery-challan"
                      : "/sales/invoices"
              }
            />
          </div>

        )}
      </main>

      {/* FLOATING HELP BUTTON (?) matching myownBillBook*/}
      <button
        type="button"
        onClick={() => alert("Need help creating an invoice? Contact support at 9510442798 or visit help docs.")}
        className="fixed bottom-6 right-6 w-10 h-10 rounded-full bg-slate-900 text-white shadow-xl flex items-center justify-center text-[13px] font-medium hover:bg-slate-800 transition-all z-40"
        title="Help & Support"
      >
        ?
      </button>

      {/* CREATE NEW PARTY MODAL (Exact myownBillBookTabs & Layout) */}
      {isCreatePartyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#182230]">Create New Party</h2>
              <button
                type="button"
                onClick={() => setIsCreatePartyModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body: Left Tabs + Right Form */}
            <div className="flex-1 overflow-hidden flex">

              {/* Left Navigation Column */}
              <div className="w-56 bg-slate-50 border-r border-slate-200 p-3 space-y-1">
                <button
                  type="button"
                  onClick={() => setPartyModalTab("basic")}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${partyModalTab === "basic"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Basic Details *</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPartyModalTab("address")}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${partyModalTab === "address"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Address</span>
                </button>

                <div className="pt-3 pb-1 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Advance Details
                </div>

                <button
                  type="button"
                  onClick={() => setPartyModalTab("credit")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${partyModalTab === "credit"
                    ? "bg-blue-50 text-blue-700 font-bold"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Credit Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPartyModalTab("contact")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${partyModalTab === "contact"
                    ? "bg-blue-50 text-blue-700 font-bold"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Contact Person Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPartyModalTab("bank")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${partyModalTab === "bank"
                    ? "bg-blue-50 text-blue-700 font-bold"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Party Bank Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPartyModalTab("custom")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${partyModalTab === "custom"
                    ? "bg-blue-50 text-blue-700 font-bold"
                    : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Custom Fields</span>
                </button>
              </div>

              {/* Right Form Container */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs">
                {partyModalTab === "basic" && (
                  <>
                    {/* Party Type Radio Cards & Category */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Party Type *
                        </label>
                        <div className="flex items-center gap-2">
                          <label
                            onClick={() =>
                              setPartyFormData({ ...partyFormData, type: "CUSTOMER" })
                            }
                            className={`flex-1 p-2.5 rounded-xl border flex items-center justify-between cursor-pointer font-bold ${partyFormData.type === "CUSTOMER"
                              ? "bg-blue-50/60 border-blue-600 text-blue-700"
                              : "bg-white border-slate-200 text-slate-700"
                              }`}
                          >
                            <span>Customer</span>
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                              {partyFormData.type === "CUSTOMER" && (
                                <span className="w-2 h-2 rounded-full bg-blue-600" />
                              )}
                            </span>
                          </label>
                          <label
                            onClick={() =>
                              setPartyFormData({ ...partyFormData, type: "SUPPLIER" })
                            }
                            className={`flex-1 p-2.5 rounded-xl border flex items-center justify-between cursor-pointer font-bold ${partyFormData.type === "SUPPLIER"
                              ? "bg-blue-50/60 border-blue-600 text-blue-700"
                              : "bg-white border-slate-200 text-slate-700"
                              }`}
                          >
                            <span>Supplier</span>
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 flex items-center justify-center">
                              {partyFormData.type === "SUPPLIER" && (
                                <span className="w-2 h-2 rounded-full bg-blue-600" />
                              )}
                            </span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Party Category
                        </label>
                        <CustomSelect
                          value={partyFormData.category}
                          onChange={(val: any) =>
                            setPartyFormData({ ...partyFormData, category: val })
                          }
                          options={[
                            { value: "", label: "Search Categories" },
                            { value: "Retail", label: "Retail" },
                            { value: "Wholesale", label: "Wholesale" },
                            { value: "Distributor", label: "Distributor" },
                          ]}
                          triggerClassName="rounded-xl border-slate-200 bg-slate-50"
                        />
                      </div>
                    </div>

                    {/* Party Name & Mobile */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Party Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter Name"
                          value={partyFormData.name}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, name: e.target.value })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-normal focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Mobile Number
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Mobile Number"
                          value={partyFormData.phone}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, phone: e.target.value })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                        />
                      </div>
                    </div>

                    {/* GSTIN & PAN */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          GSTIN
                        </label>
                        <input
                          type="text"
                          placeholder="EX: 29XXXXX94381XX"
                          value={partyFormData.gstin}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, gstin: e.target.value.toUpperCase() })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums font-normal text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                        />
                        <p className="text-[10px] text-blue-600 mt-1">
                          Note: You can auto populate party details from GSTIN
                        </p>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          PAN Number
                        </label>
                        <input
                          type="text"
                          placeholder="Enter PAN Number"
                          value={partyFormData.panNumber}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, panNumber: e.target.value.toUpperCase() })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                        />
                      </div>
                    </div>

                    {/* Email & Opening Balance */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          placeholder="Enter Email"
                          value={partyFormData.email}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, email: e.target.value })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Opening Balance
                        </label>
                        <div className="grid grid-cols-[minmax(0,1fr)_140px] items-center gap-2">
                          <div className="flex h-10 min-w-0 items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5">
                            <span className="shrink-0 text-slate-400 font-bold">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={partyFormData.openingBalance === 0 ? "" : partyFormData.openingBalance}
                              onChange={(e) =>
                                setPartyFormData({
                                  ...partyFormData,
                                  openingBalance: e.target.value === "" ? 0 : Number(e.target.value),
                                })
                              }
                              placeholder="0.00"
                              className="h-full min-w-0 w-full bg-transparent text-[13px] tabular-nums font-normal focus:outline-none"
                            />
                          </div>
                          <CustomSelect
                            value={partyFormData.balanceType}
                            onChange={(val: any) =>
                              setPartyFormData({
                                ...partyFormData,
                                balanceType: val as "TO_COLLECT" | "TO_PAY",
                              })
                            }
                            options={[
                              { value: "TO_COLLECT", label: "To Collect" },
                              { value: "TO_PAY", label: "To Pay" },
                            ]}
                            className="w-[140px] shrink-0"
                            triggerClassName="rounded-xl border-slate-200 bg-slate-50"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {partyModalTab === "address" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Billing Address
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Street, locality, building name..."
                        value={partyFormData.billingLine1}
                        onChange={(e) =>
                          setPartyFormData({ ...partyFormData, billingLine1: e.target.value })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none text-[13px] font-normal"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-500 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={partyFormData.billingCity}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, billingCity: e.target.value })
                          }
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px] font-normal h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-500 mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          value={partyFormData.billingState}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, billingState: e.target.value })
                          }
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px] font-normal h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-500 mb-1">
                          Pincode
                        </label>
                        <input
                          type="text"
                          value={partyFormData.billingPincode}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, billingPincode: e.target.value })
                          }
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg tabular-nums text-[13px] font-normal h-10"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {partyModalTab === "credit" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Credit Limit (₹)
                      </label>
                      <input
                        type="number"
                        placeholder="0 (Unlimited)"
                        value={partyFormData.creditLimit === 0 ? "" : partyFormData.creditLimit}
                        onChange={(e) =>
                          setPartyFormData({
                            ...partyFormData,
                            creditLimit: e.target.value === "" ? 0 : Number(e.target.value),
                          })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-[13px] font-normal h-10"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Credit Period (Days)
                      </label>
                      <input
                        type="number"
                        placeholder="30"
                        value={partyFormData.creditDays === 0 ? "" : partyFormData.creditDays}
                        onChange={(e) =>
                          setPartyFormData({
                            ...partyFormData,
                            creditDays: e.target.value === "" ? 0 : Number(e.target.value),
                          })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-[13px] font-normal h-10"
                      />
                    </div>
                  </div>
                )}

                {partyModalTab === "contact" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Contact Person Name
                      </label>
                      <input
                        type="text"
                        placeholder="Manager / Accountant Name"
                        value={partyFormData.contactPersonName}
                        onChange={(e) =>
                          setPartyFormData({
                            ...partyFormData,
                            contactPersonName: e.target.value,
                          })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal h-10"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Contact Person Phone
                      </label>
                      <input
                        type="text"
                        placeholder="Phone Number"
                        value={partyFormData.contactPersonPhone}
                        onChange={(e) =>
                          setPartyFormData({
                            ...partyFormData,
                            contactPersonPhone: e.target.value,
                          })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-[13px] font-normal h-10"
                      />
                    </div>
                  </div>
                )}

                {partyModalTab === "bank" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Bank Name
                        </label>
                        <input
                          type="text"
                          placeholder="HDFC / SBI / ICICI"
                          value={partyFormData.bankName}
                          onChange={(e) =>
                            setPartyFormData({ ...partyFormData, bankName: e.target.value })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Account Number
                        </label>
                        <input
                          type="text"
                          placeholder="Account Number"
                          value={partyFormData.accountNumber}
                          onChange={(e) =>
                            setPartyFormData({
                              ...partyFormData,
                              accountNumber: e.target.value,
                            })
                          }
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-[13px] font-normal h-10"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        IFSC Code
                      </label>
                      <input
                        type="text"
                        placeholder="HDFC0000123"
                        value={partyFormData.ifscCode}
                        onChange={(e) =>
                          setPartyFormData({
                            ...partyFormData,
                            ifscCode: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl tabular-nums text-[13px] font-normal h-10"
                      />
                    </div>
                  </div>
                )}

                {partyModalTab === "custom" && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-center">
                    No custom fields configured for this tenant.
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsCreatePartyModalOpen(false)}
                className="h-9 px-3 border border-slate-300 rounded-xl text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveNewParty(true)}
                  disabled={isCreatingParty}
                  className="h-9 px-3 border border-slate-300 rounded-xl text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
                >
                  Save & New
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveNewParty(false)}
                  disabled={isCreatingParty}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl text-[13px] font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isCreatingParty ? "Saving..." : "Save"}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SPLIT PAYMENT MODAL */}
      {isSplitPaymentOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-semibold text-[15px] text-slate-900">Split Payment Mode</h3>
              <button
                type="button"
                onClick={() => setIsSplitPaymentOpen(false)}
                className="text-slate-400 hover:text-slate-700 font-bold p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl flex justify-between items-center text-xs">
              <span className="text-blue-900 font-semibold">Total Amount:</span>
              <span className="tabular-nums font-semibold text-blue-900 text-base">
                {formatInr(roundedGrandTotal)}
              </span>
            </div>

            <div className="space-y-3">
              {splitRows.map((sr, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-24 text-xs font-bold text-slate-700">
                    {sr.mode === "CASH"
                      ? "Cash"
                      : sr.mode === "UPI_QR"
                        ? "UPI"
                        : "Bank Transfer"}
                  </span>
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 flex-1">
                    <span className="text-slate-400 font-bold text-xs">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={!sr.amount ? "" : sr.amount}
                      onChange={(e) => {
                        const updated = [...splitRows];
                        updated[idx].amount = e.target.value === "" ? 0 : Number(e.target.value);
                        setSplitRows(updated);
                      }}
                      placeholder="0.00"
                      className="w-full text-[13px] bg-transparent tabular-nums font-normal focus:outline-none h-10"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Split Sum and Action */}
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-600 font-bold">Total Split Entered:</span>
              <span className="tabular-nums font-bold text-slate-900">
                {formatInr(
                  splitRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const totalSplit = splitRows.reduce(
                  (sum, r) => sum + (Number(r.amount) || 0),
                  0
                );
                setAmountReceived(totalSplit);
                setIsFullyPaid(totalSplit >= roundedGrandTotal);
                setIsSplitPaymentOpen(false);
              }}
              className="w-full py-2 bg-blue-600 text-white font-medium text-[13px] rounded-xl hover:bg-blue-700 transition-colors"
            >
              Apply Split Payment
            </button>
          </div>
        </div>
      )}

      {/* BARCODE SCANNER MODAL SIMULATION */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <h3 className="font-semibold text-[15px] text-slate-900">Scan Product Barcode</h3>
            <div className="h-44 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-4">
              <Camera className="w-10 h-10 mb-2 text-slate-500 animate-pulse" />
              <p className="text-xs text-slate-500">Camera / USB Scanner Ready</p>
            </div>
            <button
              onClick={() => {
                handleAddRow();
                setIsScannerOpen(false);
              }}
              className="w-full py-2 bg-blue-600 text-white font-medium text-[13px] rounded-xl"
            >
              Simulate Scan & Add Row
            </button>
            <button
              onClick={() => setIsScannerOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL POPUP */}
      <InvoiceLivePreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        customization={customization}
        lang={lang}
        companyId={currentCompany?.id}
        settings={activeInvoiceTheme}
        invoiceData={{
          category,
          invoiceNumber,
          invoiceDate,
          paymentMode,
          placeOfSupply,
          partyName: selectedParty?.name || "Cash Customer / Walk-in",
          partyGstin: selectedParty?.gstin,
          partyPhone: selectedParty?.phone,
          partyAddress: selectedParty?.address,
          companyName: currentCompany?.tradeName || currentCompany?.legalName || "MODI CHAI",
          companyGstin: currentCompany?.gstin || "24AAAAA0000A1Z5",
          companyState: currentCompany?.stateCode ? getStateDisplayName(currentCompany.stateCode) : "—",
          notes,
          items: rows.map((r) => {
            const it = items.find((i) => i.id === r.itemId);
            return {
              name: it?.name || "Product / Service",
              hsnCode: r.hsnCode,
              quantity: Number(r.quantity) || 1,
              unitPrice: Number(r.unitPrice) || 0,
              discountPercent: Number(r.discountPercent) || 0,
              taxRate: r.taxRate,
            };
          }),
          totalTaxable,
          totalCgst,
          totalSgst,
          totalIgst,
          roundOff,
          roundedGrandTotal,
          isTaxInclusive,
          isInterState,
        }}
      />

      {/* Confetti Animation Canvas */}
      <ConfettiCanvas
        active={isConfettiActive}
        onComplete={() => setIsConfettiActive(false)}
      />

      {/* Add Items to Bill Catalog Modal */}
      <AddItemsModal
        isOpen={isAddItemsModalOpen}
        onClose={() => setIsAddItemsModalOpen(false)}
        items={items.map((it) => {
          const partyPrice = partyId
            ? getPartyItemPrice(partyId, it.id, selectedParty?.name, it.name)
            : null;
          return {
            id: it.id,
            name: it.name,
            hsnCode: it.hsnCode,
            category:
              (it as any).category?.name ||
              (typeof (it as any).category === "string" ? (it as any).category : undefined) ||
              categories.find((c) => c.id === (it as any).categoryId)?.name,
            taxRate: it.taxRate,
            retailPrice: partyPrice !== null ? partyPrice : it.retailPrice,
            baseRetailPrice: it.retailPrice,
            isPartyRate: partyPrice !== null,
            purchasePrice: Number((it as any).purchaseRate ?? (it as any).purchasePrice ?? 0) || undefined,
            stockQuantity: Number((it as any).currentStock ?? (it as any).stockQuantity ?? 0),
            unit: (it as any).primaryUom?.symbol || (it as any).primaryUom?.uqcCode || (it as any).unit || "PCS",
          };
        })}
        onAddSelectedItems={(selected) => {
          const isFirstEmpty =
            rows.length === 0 ||
            (rows.length === 1 &&
              !rows[0].itemId &&
              (!rows[0].quantity || rows[0].quantity === 1));

          const newRows: InvoiceItemRow[] = selected.map((s, idx) => {
            return {
              rowId: `row-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
              itemId: s.item.id,
              hsnCode: s.item.hsnCode || "1001",
              quantity: s.quantity,
              unit: s.item.unit || "PCS",
              // Use the catalog modal's entered rate, including an edited party rate.
              unitPrice: s.unitPrice,
              discountPercent: 0,
              taxRate: s.item.taxRate ?? 5,
            };
          });

          if (isFirstEmpty) {
            setRows(newRows);
          } else {
            setRows((prev) => [...prev, ...newRows]);
          }
        }}
        onCreateNewItem={() => {
          setIsAddItemsModalOpen(false);
          setIsCreateItemModalOpen(true);
        }}
      />

      {/* Create New Item Step Modal */}
      {isCreateItemModalOpen && (
        <ItemStepModal
          isOpen={isCreateItemModalOpen}
          onClose={() => setIsCreateItemModalOpen(false)}
          onSubmit={async (data: ItemFormData) => {
            let uomId = data.primaryUomId || units[0]?.id;
            if (!uomId) {
              const uRes: any = await apiClient.get("/masters/units").catch(() => []);
              const uList = extractList<any>(uRes);
              if (uList.length > 0) uomId = uList[0].id;
            }
            const createdRes: any = await apiClient.post("/masters/items", {
              type: data.type,
              name: data.name.trim(),
              nameGujarati: data.nameGujarati?.trim() || undefined,
              sku: data.sku?.trim() || undefined,
              barcode: data.barcode?.trim() || undefined,
              hsnCode: data.hsnCode?.trim() || "1001",
              primaryUomId: uomId,
              secondaryUomId: data.secondaryUomId || undefined,
              conversionFactor: data.secondaryUomId ? Number(data.conversionFactor) || 1 : undefined,
              categoryId: data.categoryId || undefined,
              taxRate: Number(data.taxRate) || 0,
              isTaxInclusive: data.isTaxInclusive,
              retailPrice: Number(data.retailPrice) || 0,
              purchaseRate: Number(data.purchaseRate) || 0,
              mrp: data.mrp ? Number(data.mrp) : undefined,
              wholesalePrice: data.wholesalePrice ? Number(data.wholesalePrice) : undefined,
              openingStock: data.type === "PRODUCT" && data.openingStock !== "" ? Number(data.openingStock) : 0,
              warehouseId: data.warehouseId || undefined,
              minStockLevel: data.enableLowStockWarning ? Number(data.minStockLevel) || 0 : 0,
              trackBatches: Boolean(data.trackBatches),
              trackSerialNo: Boolean(data.trackSerialNo),
            });
            const createdItem = createdRes?.data || createdRes;
            if (createdItem?.id) {
              const newOpt: any = {
                ...createdItem,
                id: createdItem.id,
                name: createdItem.name,
                hsnCode: createdItem.hsnCode || "1001",
                taxRate: Number(createdItem.taxRate) || 0,
                retailPrice: Number(createdItem.retailPrice ?? data.retailPrice) || 0,
                currentStock: Number(createdItem.currentStock ?? (data.type === "PRODUCT" ? data.openingStock : 0)) || 0,
              };
              setItems((prev) => [newOpt, ...prev]);
              const newRow: InvoiceItemRow = {
                rowId: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                itemId: createdItem.id,
                quantity: 1,
                unit: createdItem.primaryUom?.symbol || units.find((u) => u.id === uomId)?.symbol || "PCS",
                unitPrice: Number(createdItem.retailPrice ?? data.retailPrice) || 0,
                discountPercent: 0,
                taxRate: Number(createdItem.taxRate ?? data.taxRate) || 0,
                hsnCode: createdItem.hsnCode || "1001",
              };
              setRows((prev) => {
                const isFirstEmpty = prev.length === 1 && !prev[0].itemId;
                return isFirstEmpty ? [newRow] : [...prev, newRow];
              });
              setToastMessage(`Item "${createdItem.name}" created and added to invoice.`);
            }
            setIsCreateItemModalOpen(false);
          }}
          units={units}
          categories={categories}
          warehouses={warehouses}
          parties={parties as any}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook"}
          lang={lang}
          onAddCategory={async (name: string) => {
            try {
              const res: any = await apiClient.post("/masters/categories", { name });
              const created = res?.data || res;
              if (created?.id) {
                setCategories((prev) => [...prev, created]);
                return created;
              }
            } catch {
              // ignore
            }
            return null;
          }}
        />
      )}

      {/* Quick Settings Modal */}
      <QuickSettingsModal
        isOpen={isQuickSettingsOpen}
        onClose={() => setIsQuickSettingsOpen(false)}
        settings={quickSettings}
        initialTab={quickSettingsTab}
        onSave={handleSaveQuickSettings}
      />

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 shadow-xl flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Total Amount</span>
          <span className="text-base font-semibold tabular-nums text-slate-900 truncate block">
            {formatInr(roundedGrandTotal)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSubmit(false, true)}
            disabled={isSubmitting}
            className="h-9 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-[13px] rounded-xl shadow-2xs transition-colors disabled:opacity-50"
          >
            Save & New
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false, false)}
            disabled={isSubmitting}
            className="h-9 px-3.5 bg-[#2563EB] hover:bg-blue-700 text-white font-medium text-[13px] rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 border border-slate-700">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* Add Signature Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        onSaveSignature={async (sig) => {
          setSignatureData(sig);
          try {
            await apiClient.post("/tenants/company/signature", { fileBase64: sig });
            setToastMessage("Authorized signature saved!");
          } catch {
            // Keep signature applied for the current invoice even if backend persistence fails
            setToastMessage("Signature applied to this invoice.");
          }
        }}
        existingSignature={signatureData || activeInvoiceTheme.signatureUrl || currentCompany?.signatureUrl || null}
      />
    </div>
  );
}
