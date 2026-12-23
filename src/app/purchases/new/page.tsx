"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../context/auth-context";
import { apiClient, extractList } from "../../../lib/api-client";
import { DEFAULT_PAYMENT_MODE, STANDARD_PAYMENT_MODES } from "@/lib/payment-modes";
import { Modal } from "../../../components/ui/modal";
import { BillScannerModal } from "../components/bill-scanner-modal";
import { InvoiceQrCode, InvoiceBarcode } from "../components/invoice-barcode-qr";
import {
  QuickSettingsModal,
  DEFAULT_QUICK_SETTINGS,
  DEFAULT_PURCHASE_QUICK_SETTINGS,
  QuickSettingsConfig,
} from "@/components/invoice/quick-settings-modal";
import { ShortcutsModal } from "@/components/invoice/shortcuts-modal";
import { AddItemsModal, CatalogItem } from "@/components/invoice/add-items-modal";
import { useActiveInvoiceTheme } from "@/lib/use-active-invoice-theme";
import { useServerDropdown } from "@/lib/use-server-dropdown";
import { DynamicThemedInvoice } from "@/components/invoice/dynamic-themed-invoice";
import { INDIAN_STATES, resolvePartyStateCode, getStateDisplayName } from "@billing/shared-types";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { computeDueDateFromCreditDays, formatDueDaysBadge } from "@/lib/date-utils";
import { DEFAULT_EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { isEditableEventTarget } from "@/lib/keyboard-utils";
import {
  ItemStepModal,
  ItemFormData,
  CategoryOption,
} from "@/app/masters/items/components/item-step-modal";
import { setItemPartyPrices } from "@/lib/party-item-pricing";
import {
  Sparkles,
  Search,
  Check,
  X,
  AlertTriangle,
  AlertCircle,
  Trash2,
  Settings,
  Printer,
  Package,
  Plus,
  FileText,
  FileSpreadsheet,
  Paperclip,
  HelpCircle,
  BarChart2,
  Keyboard,
  ArrowLeft,
} from "lucide-react";
import {
  DocumentHeaderCard,
  DocumentInfoStrip,
  DocumentItemsCard,
  DocumentNotesAndTermsCard,
  DocumentAdditionalInfoCard,
  AdditionalChargeRows,
  DocumentSummaryCard,
  DocumentPaymentCard,
  DocumentBottomBar,
  PartySelectorCompact,
  CleanNumberInput,
} from "@/components/document-studio";

interface SupplierOption {
  id: string;
  name: string;
  nameGujarati?: string;
  gstin?: string;
  stateCode: string;
  phone?: string;
  email?: string;
  type?: string;
  billingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  currentBalance?: number;
  creditDays?: number;
  creditLimit?: number;
}

interface ItemOption {
  id: string;
  name: string;
  nameGujarati?: string;
  sku?: string;
  hsnCode: string;
  taxRate: number;
  purchasePrice?: number;
  retailPrice?: number;
  stockQuantity?: number;
  primaryUom?: {
    id: string;
    symbol: string;
    name: string;
  };
}

interface WarehouseOption {
  id: string;
  name: string;
  isDefault?: boolean;
}

interface PurchaseRow {
  itemId: string;
  itemName?: string;
  description?: string;
  hsnCode: string;
  mrp: number | "";
  unit: string;
  quantity: number | "";
  freeQuantity?: number | "";
  showFreeQty?: boolean;
  unitPrice: number | "";
  discountValue: number | "";
  discountType: "%" | "₹";
  discountPercent?: number | "";
  taxRate: number | string;
}

interface CategorizedPurchaseCharge {
  id: string;
  name: string;
  amount: number | "";
}

interface CompanyProfile {
  id: string;
  legalName: string;
  tradeName?: string;
  gstin?: string;
  pan?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  pincode?: string;
  stateCode?: string;
  phone?: string;
  email?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  bankBranch?: string;
  upiVpa?: string;
}

function formatIsoDate(dateStr?: string): string | undefined {
  if (!dateStr || !dateStr.trim()) return undefined;
  const trimmed = dateStr.trim();
  const d = trimmed.includes("T") ? new Date(trimmed) : new Date(`${trimmed}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

const createEmptyPurchaseRow = (): PurchaseRow => ({
  itemId: "",
  itemName: "",
  description: "",
  hsnCode: "",
  mrp: "",
  unit: "PCS",
  quantity: 1,
  freeQuantity: "",
  showFreeQty: false,
  unitPrice: "",
  discountValue: "",
  discountType: "%",
  taxRate: 18,
});

function NewPurchaseInvoiceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, tenantContext, currentCompany, user } = useAuth();
  const { state: activeInvoiceTheme } = useActiveInvoiceTheme(currentCompany?.id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialRowFilled = useRef(false);

  // Dynamic Reference Dependencies (searchable server-side paginated dropdowns)
  const suppliersDropdown = useServerDropdown<SupplierOption>({
    endpoint: "/masters/parties",
    baseParams: { type: "SUPPLIER", view: "dropdown" },
    limit: 20,
    enabled: Boolean(tenantContext.companyId),
  });
  const itemsDropdown = useServerDropdown<ItemOption>({
    endpoint: "/masters/items",
    baseParams: { view: "summary" },
    limit: 20,
    enabled: Boolean(tenantContext.companyId),
  });
  const suppliers = suppliersDropdown.items;
  const setSuppliers = suppliersDropdown.setItems;
  const items = itemsDropdown.items;
  const setItems = itemsDropdown.setItems;
  const [warehouses, setWarehouses] = useState<WarehouseOption[]>([]);
  const [cashBankAccounts, setCashBankAccounts] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [totalBillsRecorded, setTotalBillsRecorded] = useState<number>(0);

  // Page States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // View / Edit Mode Toggle
  const [activeMode, setActiveMode] = useState<"EDIT" | "PREVIEW">("EDIT");

  // Collapsible AI Autofill Left Drawer (open by default, matching myBillBook)
  const [isAutofillDrawerOpen, setIsAutofillDrawerOpen] = useState(true);
  const [uploadedDocUrl, setUploadedDocUrl] = useState<string | null>(null);
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);
  const [uploadedDocType, setUploadedDocType] = useState<string | null>(null);
  const [uploadedDocFile, setUploadedDocFile] = useState<File | null>(null);
  const [selectedDropFile, setSelectedDropFile] = useState<File | null>(null);
  const [showHowItWorks, setShowHowItWorks] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [lastScanRecord, setLastScanRecord] = useState<any>(null);
  const [isAnalyzingDoc, setIsAnalyzingDoc] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState("");
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [autofilledFieldsHighlight, setAutofilledFieldsHighlight] = useState(false);
  const [zoomPreviewModal, setZoomPreviewModal] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [aiScanStatus, setAiScanStatus] = useState<"IDLE" | "SCANNING" | "SUCCESS" | "ERROR">("IDLE");

  // Scanner Modal (full-page AI scanner modal)
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scannerInitialRecord, setScannerInitialRecord] = useState<any | null>(null);

  const handleOpenSmartScanner = () => {
    setScannerInitialRecord(null); // Fresh scan: opens upload & camera directly!
    setIsScannerModalOpen(true);
  };

  const handleOpenScanReview = () => {
    setScannerInitialRecord(lastScanRecord); // Side-by-side review of previous scan
    setIsScannerModalOpen(true);
  };

  // Modals & Popovers
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState(false);
  const [isEditSupplierModalOpen, setIsEditSupplierModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isAddItemsCatalogOpen, setIsAddItemsCatalogOpen] = useState(false);
  const [activeItemRowIdx, setActiveItemRowIdx] = useState<number | null>(null);
  const [showPartyDropdown, setShowPartyDropdown] = useState(false);
  const [partySearchTerm, setPartySearchTerm] = useState("");
  const [showShippingModal, setShowShippingModal] = useState(false);
  const [customShippingAddress, setCustomShippingAddress] = useState("");
  const [showDueDateField, setShowDueDateField] = useState(false);
  const [paymentTermsDays, setPaymentTermsDays] = useState<number | null>(null);
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [quickSettingsTab, setQuickSettingsTab] = useState<"invoice" | "party" | "items">("invoice");
  const companyKey = tenantContext?.companyId || currentCompany?.id || "default";
  const purchaseStorageKey = `billing_purchase_quick_settings_${companyKey}`;
  const [quickSettings, setQuickSettings] = useState<QuickSettingsConfig>(DEFAULT_PURCHASE_QUICK_SETTINGS);

  // Quick settings dynamic custom fields
  const [poNumber, setPoNumber] = useState("");
  const [poDate, setPoDate] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [ewayBillNumber, setEwayBillNumber] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  const [contactPersonPhone, setContactPersonPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [customInvoiceFieldValues, setCustomInvoiceFieldValues] = useState<Record<string, string>>({});
  const [customPartyFieldValues, setCustomPartyFieldValues] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Redesign state: Details tabs, attachments, dropdowns
  const [activeDetailsTab, setActiveDetailsTab] = useState<"notes" | "terms" | "info" | "attachments">("notes");
  const [attachments, setAttachments] = useState<{ id: string; name: string; size: string; file: File }[]>([]);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showImportMenu, setShowImportMenu] = useState(false);
  const [showAddItemMenu, setShowAddItemMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const importMenuRef = useRef<HTMLDivElement>(null);
  const addItemMenuRef = useRef<HTMLDivElement>(null);
  const partyDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
      if (importMenuRef.current && !importMenuRef.current.contains(e.target as Node)) {
        setShowImportMenu(false);
      }
      if (addItemMenuRef.current && !addItemMenuRef.current.contains(e.target as Node)) {
        setShowAddItemMenu(false);
      }
      if (partyDropdownRef.current && !partyDropdownRef.current.contains(e.target as Node)) {
        setShowPartyDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(purchaseStorageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          parsed.enablePrefix = false;
          parsed.invoicePrefix = "";
          parsed.invoiceSequence = "";
          const merged: QuickSettingsConfig = { ...DEFAULT_PURCHASE_QUICK_SETTINGS, ...parsed };
          setQuickSettings(merged);

          if (typeof merged.enableDueDate === "boolean") {
            setShowDueDateField(merged.enableDueDate);
          }
        }
      } catch (e) {
        console.error("Error loading purchase quick settings:", e);
      }
    }
  }, [purchaseStorageKey]);

  // Toast auto-dismiss effect
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleSaveQuickSettings = (newSettings: QuickSettingsConfig) => {
    setQuickSettings(newSettings);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(purchaseStorageKey, JSON.stringify(newSettings));
      } catch (e) {
        console.error("Error saving quick settings to localStorage:", e);
      }
    }

    // Apply Due Date toggle
    setShowDueDateField(newSettings.enableDueDate);

    setToastMessage(
      lang === "gu"
        ? "ક્વિક સેટિંગ્સ સફળતાપૂર્વક લાગુ થયા!"
        : "Quick settings saved and applied successfully!"
    );
  };
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [showPhoneUploadModal, setShowPhoneUploadModal] = useState(false);
  const [showBarcodeScannerModal, setShowBarcodeScannerModal] = useState(false);
  const [barcodeInputValue, setBarcodeInputValue] = useState("");

  // Form Fields - Bill Meta
  const [partyId, setPartyId] = useState("");
  const [purchaseInvoiceNumber, setPurchaseInvoiceNumber] = useState("");
  const [vendorInvoiceNumber, setVendorInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState("");
  const [dueDateManuallyEdited, setDueDateManuallyEdited] = useState(false);
  const [warehouseId, setWarehouseId] = useState("");
  const [placeOfSupply, setPlaceOfSupply] = useState("");
  const [itcEligibility, setITC] = useState("INPUT");
  const [showNotes, setShowNotes] = useState(false);
  const [activeNotesTab, setActiveNotesTab] = useState<"notes" | "terms">("notes");
  const [transportMode, setTransportMode] = useState("Road");
  const [vehicleNo, setVehicleNo] = useState("");
  const [mrnNumber, setMrnNumber] = useState("");
  const [tdsSection, setTdsSection] = useState<string>("");
  const [otherChargeName, setOtherChargeName] = useState<string>("");
  const [otherChargeAmount, setOtherChargeAmount] = useState<number | "">("");
  const [chequeNumber, setChequeNumber] = useState<string>("");
  const [chequeDate, setChequeDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [chequeBankName, setChequeBankName] = useState<string>("");
  const [bankTransferType, setBankTransferType] = useState<string>("NEFT");
  const [upiVpa, setUpiVpa] = useState<string>("");
  const [ewayBillNo, setEwayBillNo] = useState("");
  const [dispatchDate, setDispatchDate] = useState("");
  const [notes, setNotes] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [terms, setTerms] = useState("");

  // Additional Charges & Overall Discount
  const [showAdditionalCharges, setShowAdditionalCharges] = useState(false);
  const [additionalChargeType, setAdditionalChargeType] = useState("Freight & Delivery");
  const [additionalChargeAmount, setAdditionalChargeAmount] = useState<number | "">("");
  const [additionalChargeGstRate, setAdditionalChargeGstRate] = useState<number>(18);
  const [categorizedAdditionalCharges, setCategorizedAdditionalCharges] = useState<CategorizedPurchaseCharge[]>([]);
  const [showOverallDiscount, setShowOverallDiscount] = useState(false);
  const [overallDiscountAmount, setOverallDiscountAmount] = useState<number | "">("");
  const [overallDiscountType, setOverallDiscountType] = useState<"%" | "₹">("%");
  const [autoRoundOff, setAutoRoundOff] = useState(true);

  // Bank Details Card Visibility
  const [showBankDetailsCard, setShowBankDetailsCard] = useState(false);

  // Payment Settlement
  const [paymentStatus, setPaymentStatus] = useState<
    "UNPAID_CREDIT" | "PAID_FULL" | "PARTIAL_PAID"
  >("UNPAID_CREDIT");
  const [paidAmount, setPaidAmount] = useState<number | "">("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMode, setPaymentMode] = useState<string>(DEFAULT_PAYMENT_MODE);
  const [payAccountId, setPayAccountId] = useState("");
  const [payReference, setPayReference] = useState("");

  // Inline Supplier Form State
  const [newSupplierName, setNewSupplierName] = useState("");
  const [newSupplierGstin, setNewSupplierGstin] = useState("");
  const [newSupplierPhone, setNewSupplierPhone] = useState("");
  const [newSupplierEmail, setNewSupplierEmail] = useState("");
  const [newSupplierStateCode, setNewSupplierStateCode] = useState("24");
  const [newSupplierCity, setNewSupplierCity] = useState("");
  const [newSupplierAddress, setNewSupplierAddress] = useState("");
  const [isSavingSupplier, setIsSavingSupplier] = useState(false);
  const [supplierError, setSupplierError] = useState<string | null>(null);

  // Inline Item Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemType, setNewItemType] = useState<"PRODUCT" | "SERVICE">("PRODUCT");
  const [newItemHsn, setNewItemHsn] = useState("1001");
  const [newItemTaxRate, setNewItemTaxRate] = useState<number>(18);
  const [newItemPurchasePrice, setNewItemPurchasePrice] = useState<number | "">("");
  const [newItemRetailPrice, setNewItemRetailPrice] = useState<number | "">("");
  const [newItemUomId, setNewItemUomId] = useState("");
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [itemError, setItemError] = useState<string | null>(null);

  // Line Item Rows (starts completely empty by default)
  const [rows, setRows] = useState<PurchaseRow[]>([createEmptyPurchaseRow()]);

  // Track if form is dirty for unsaved navigation prompt
  const [isDirty, setIsDirty] = useState(false);

  // Fetch all dependencies dynamically from API
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        whRes,
        ledgersRes,
        unitsRes,
        compRes,
        catsRes,
      ]: any = await Promise.all([
        apiClient.get("/masters/warehouses"),
        apiClient.get("/accounting/ledgers", { nature: "ASSET", limit: 100, view: "dropdown", isActive: true }),
        apiClient.get("/masters/units", { view: "dropdown" }).catch(() => []),
        apiClient.get("/tenants/company").catch(() => null),
        apiClient.get("/masters/categories").catch(() => []),
      ]);

      const whList = extractList<WarehouseOption>(whRes);
      const ledgerRows = extractList<any>(ledgersRes);
      const cashBank = ledgerRows.filter(
        (acc: any) =>
          acc.isActive !== false &&
          (acc.isCashLedger || acc.isBankLedger || /cash|bank|upi/i.test(acc.name || ""))
      );
      const unitList = extractList<any>(unitsRes);
      const catList = extractList<CategoryOption>(catsRes);
      setWarehouses(whList);
      setCashBankAccounts(cashBank);
      setUnits(unitList);
      setCategories(catList);

      if (compRes) {
        setCompanyProfile(compRes);
      }

      // Dynamic Terms with company name
      const compName = compRes?.tradeName || compRes?.legalName || currentCompany?.tradeName || "Godown";
      setTerms(
        `1. Goods received subject to physical count and quality verification at ${compName}.\n2. Payment terms as agreed with vendor.\n3. Goods receipt ledger credited upon verification.`
      );

      // Default warehouse
      if (whList.length > 0) {
        const def = whList.find((w) => w.isDefault) || whList[0];
        setWarehouseId(def.id);
      }

      // Default cash/bank account
      if (cashBank.length > 0) {
        setPayAccountId(cashBank[0].id);
      }

      // Default unit for inline modal
      if (unitList.length > 0) {
        setNewItemUomId(unitList[0].id);
      }

      // Auto-set supplier ONLY if explicitly preselected via query parameter
      const preselectedSupplierId = searchParams?.get("supplierId");
      if (preselectedSupplierId) {
        const matched = suppliers.find((s) => s.id === preselectedSupplierId);
        if (matched) {
          setPartyId(matched.id);
          const st = resolvePartyStateCode(matched, compRes?.stateCode || currentCompany?.stateCode);
          if (st) {
            setPlaceOfSupply(st);
          }
        }
      }
      // Check for cloned purchase from localStorage
      if (typeof window !== "undefined") {
        const clonedStr = localStorage.getItem("billing_clone_purchase");
        if (clonedStr) {
          try {
            const clone = JSON.parse(clonedStr);
            localStorage.removeItem("billing_clone_purchase");
            if (clone.partyId) {
              setPartyId(clone.partyId);
              const matched = suppliers.find((s) => s.id === clone.partyId);
              const st = resolvePartyStateCode(matched, compRes?.stateCode || currentCompany?.stateCode);
              if (st) {
                setPlaceOfSupply(st);
              }
            }
            if (clone.placeOfSupply) setPlaceOfSupply(clone.placeOfSupply);
            if (clone.notes) setNotes(clone.notes);
            if (Array.isArray(clone.items) && clone.items.length > 0) {
              const mappedRows = clone.items.map((i: any) => ({
                id: `row-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                itemId: i.itemId || i.item?.id || "",
                itemName: i.item?.name || "",
                description: i.description || "",
                hsnCode: i.hsnCode || "1001",
                mrp: "",
                unit: "PCS",
                quantity: Number(i.quantity) || 1,
                unitPrice: Number(i.unitPrice) || 0,
                discountPercent: 0,
                taxRate: Number(i.taxRate) || 18,
                cessRate: 0,
              }));
              setRows(mappedRows);
            }
          } catch (e) {
            console.error("Failed to parse billing_clone_purchase:", e);
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to load purchase invoice master data.");
    } finally {
      setIsLoading(false);
    }
  }, [searchParams, currentCompany]);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchData();
    }
  }, [tenantContext.companyId]);

  // Open drawer automatically if ?scan=true in URL
  useEffect(() => {
    if (searchParams?.get("scan") === "true") {
      setIsAutofillDrawerOpen(true);
    }
  }, [searchParams]);

  // Sync place of supply when supplier changes
  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s.id === partyId),
    [suppliers, partyId]
  );

  const handleSupplierChange = (newPartyId: string) => {
    setPartyId(newPartyId);
    setShowPartyDropdown(false);
    setIsDirty(true);
    setDueDateManuallyEdited(false);
    const supp = suppliers.find((s) => s.id === newPartyId);
    if (supp) {
      const st = resolvePartyStateCode(supp, companyState);
      if (st) setPlaceOfSupply(st);
      if (supp.creditDays && supp.creditDays > 0) {
        const computed = computeDueDateFromCreditDays(invoiceDate, supp.creditDays);
        if (computed) setDueDate(computed);
      } else {
        setDueDate("");
      }
    }
  };

  // Tax calculations
  const companyState = companyProfile?.stateCode || currentCompany?.stateCode || "24";
  const isInterState = placeOfSupply !== companyState;

  // Active Bank Details from Dynamic Data
  const activeBank = useMemo(() => {
    if (payAccountId) {
      const found = cashBankAccounts.find((a) => a.id === payAccountId);
      if (found) return found;
    }
    const bankAcc = cashBankAccounts.find((a) => /bank/i.test(a.name || ""));
    return bankAcc || cashBankAccounts[0] || null;
  }, [cashBankAccounts, payAccountId]);

  // Helper to construct a fresh blank row
  const createEmptyRow = createEmptyPurchaseRow;

  // Row operations
  const handleItemSelect = (idx: number, itId: string) => {
    setIsDirty(true);
    const updated = [...rows];
    if (!itId) {
      updated[idx] = createEmptyPurchaseRow();
      setRows(updated);
      return;
    }

    const item = items.find((i) => i.id === itId);
    if (!item) return;

    updated[idx] = {
      ...updated[idx],
      itemId: item.id,
      itemName: item.name,
      hsnCode: item.hsnCode || "1001",
      mrp: item.retailPrice !== undefined && item.retailPrice !== null ? item.retailPrice : "",
      unit: item.primaryUom?.symbol || (item as any).unit || updated[idx].unit || "PCS",
      unitPrice:
        item.purchasePrice !== undefined && item.purchasePrice !== null && item.purchasePrice > 0
          ? item.purchasePrice
          : "",
      quantity: updated[idx].quantity || 1,
      taxRate: item.taxRate ?? 18,
    };
    setRows(updated);
  };

  const handleRowChange = (
    idx: number,
    field: keyof PurchaseRow,
    val: any
  ) => {
    setIsDirty(true);
    const updated = [...rows];
    updated[idx] = { ...updated[idx], [field]: val };
    setRows(updated);
  };

  const handleAddRow = () => {
    setIsDirty(true);
    setRows([...rows, createEmptyRow()]);
  };

  const handleRemoveRow = (idx: number) => {
    setIsDirty(true);
    if (rows.length > 1) {
      setRows(rows.filter((_, i) => i !== idx));
    } else {
      // When only 1 row exists, clear/reset it to a fresh empty item
      setRows([createEmptyRow()]);
    }
  };

  const handleSetPaymentTerms = (days: number) => {
    setPaymentTermsDays(days);
    const baseDate = invoiceDate ? new Date(invoiceDate) : new Date();
    baseDate.setDate(baseDate.getDate() + days);
    setDueDate(baseDate.toISOString().split("T")[0]);
    setShowDueDateField(true);
    setIsDirty(true);
  };

  const quickTips = [
    "Ensure the image is clear and text is legible for best results.",
    "Verify GSTIN, HSN code and GST rates carefully before submitting.",
    "You can upload multi-page bills or capture directly from camera.",
  ];

  // Calculate live totals
  const totals = useMemo(() => {
    let grossSubtotal = 0;
    let totalDiscount = 0;
    let totalTaxable = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let totalQuantity = 0;

    rows.forEach((r) => {
      // Skip empty blank rows from totals
      if (!r.itemId && (!r.unitPrice || Number(r.unitPrice) === 0)) return;
      const qty = Number(r.quantity) || 0;
      totalQuantity += qty;
      const rate = Number(r.unitPrice) || 0;
      const discVal = Number(r.discountValue) || 0;
      const gross = qty * rate;

      let discountVal = 0;
      if (quickSettings.showDiscountColumn) {
        if (r.discountType === "₹") {
          discountVal = discVal;
        } else {
          discountVal = (gross * discVal) / 100;
        }
      }

      let taxable = Math.max(0, gross - discountVal);
      const taxRate = quickSettings.showTaxColumn ? (Number(r.taxRate) || 0) : 0;
      let taxAmount = 0;

      if (quickSettings.isTaxInclusive && taxRate > 0) {
        const baseAmount = taxable / (1 + taxRate / 100);
        taxAmount = taxable - baseAmount;
        taxable = baseAmount;
      } else {
        taxAmount = (taxable * taxRate) / 100;
      }

      grossSubtotal += gross;
      totalDiscount += discountVal;
      totalTaxable += taxable;

      if (isInterState) {
        totalIgst += taxAmount;
      } else {
        totalCgst += taxAmount / 2;
        totalSgst += taxAmount / 2;
      }
    });

    // Overall bill discount (distributed proportionally BEFORE tax so UI matches backend item effectiveRate)
    let overallDiscVal = 0;
    if (showOverallDiscount && Number(overallDiscountAmount) > 0) {
      if (overallDiscountType === "₹") {
        overallDiscVal = Math.min(totalTaxable, Number(overallDiscountAmount));
      } else {
        overallDiscVal = (totalTaxable * Number(overallDiscountAmount)) / 100;
      }
      if (totalTaxable > 0 && overallDiscVal > 0) {
        const ratio = Math.max(0, (totalTaxable - overallDiscVal) / totalTaxable);
        totalTaxable = Math.max(0, totalTaxable - overallDiscVal);
        totalIgst = totalIgst * ratio;
        totalCgst = totalCgst * ratio;
        totalSgst = totalSgst * ratio;
        totalDiscount += overallDiscVal;
      }
    }

    // Additional freight & other charges calculation (uses principal/highest item GST rate, Tally style)
    const freightVal = Number(additionalChargeAmount) || 0;
    const otherChargeVal = Number(otherChargeAmount) || 0;
    const categorizedChargesVal = categorizedAdditionalCharges.reduce(
      (sum, charge) => sum + (Number(charge.amount) || 0),
      0,
    );
    const totalChargesVal = freightVal + otherChargeVal + categorizedChargesVal;
    const freightGstPct = rows.reduce((max, r) => Math.max(max, Number(r.taxRate) || 0), 0);
    const chargesTax = (totalChargesVal * freightGstPct) / 100;
    if (chargesTax > 0) {
      if (isInterState) {
        totalIgst += chargesTax;
      } else {
        totalCgst += chargesTax / 2;
        totalSgst += chargesTax / 2;
      }
    }
    const itemsTaxable = totalTaxable;
    const totalTax = totalCgst + totalSgst + totalIgst;
    const rawGrandTotal = itemsTaxable + totalTax + totalChargesVal;
    const roundedGrandTotal = autoRoundOff ? Math.round(rawGrandTotal) : Math.round(rawGrandTotal * 100) / 100;
    const roundOff = autoRoundOff ? roundedGrandTotal - rawGrandTotal : 0;

    return {
      grossSubtotal,
      totalDiscount,
      totalTaxable: itemsTaxable,
      totalCgst,
      totalSgst,
      totalIgst,
      totalTax,
      totalQuantity,
      additionalChargeAmount: freightVal,
      otherChargeAmount: otherChargeVal,
      categorizedChargesAmount: categorizedChargesVal,
      roundOff,
      grandTotal: roundedGrandTotal,
    };
  }, [
    rows,
    isInterState,
    showAdditionalCharges,
    additionalChargeAmount,
    otherChargeAmount,
    categorizedAdditionalCharges,
    additionalChargeGstRate,
    showOverallDiscount,
    overallDiscountAmount,
    overallDiscountType,
    autoRoundOff,
    quickSettings,
  ]);

  // Adjust paid amount when payment status is PAID_FULL
  useEffect(() => {
    if (paymentStatus === "PAID_FULL") {
      setPaidAmount(totals.grandTotal);
    } else if (paymentStatus === "UNPAID_CREDIT") {
      setPaidAmount("");
    }
  }, [paymentStatus, totals.grandTotal]);

  const effectivePaidAmount =
    paymentStatus === "UNPAID_CREDIT" ? 0 : Number(paidAmount) || 0;
  const balanceDue = Math.max(0, totals.grandTotal - effectivePaidAmount);

  const formatInr = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  // Helper to ensure an item exists in the company catalog, auto-creating if needed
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

    // 2. Check backend DB search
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

    // 3. Ensure valid primary UOM
    let primaryUomId = units[0]?.id;
    if (!primaryUomId) {
      try {
        const uomRes: any = await apiClient.get("/masters/units").catch(() => []);
        const uomList = extractList<any>(uomRes);
        if (uomList.length > 0) {
          setUnits(uomList);
          primaryUomId = uomList[0].id;
        }
      } catch {
        // ignore
      }
    }

    if (!primaryUomId) {
      try {
        const newUom: any = await apiClient.post("/masters/units", {
          name: "Pieces",
          symbol: "PCS",
          uqcCode: "PCS",
          decimalPlaces: 0,
        });
        if (newUom?.id) {
          setUnits([newUom]);
          primaryUomId = newUom.id;
        }
      } catch {
        // ignore
      }
    }

    // 4. Auto-create item in catalog
    try {
      const isService =
        (hsn && hsn.startsWith("99")) ||
        lower.includes("service") ||
        lower.includes("expense") ||
        lower.includes("charge");

      const created: any = await apiClient.post("/masters/items", {
        type: isService ? "SERVICE" : "PRODUCT",
        name: cleanName,
        hsnCode: hsn?.trim() || (isService ? "9983" : "1001"),
        primaryUomId,
        taxRate: Number(taxRate) || 0,
        purchaseRate: Number(rate) || 0,
        purchasePrice: Number(rate) || 0,
        retailPrice: Number(rate) || 0,
        salesPrice: Number(rate) || 0,
      });

      if (created?.id) {
        setItems((prev) => [created, ...prev]);
        return created;
      }
    } catch (createErr) {
      console.error("Auto-create item failed:", createErr);
    }

    return null;
  };

  // OCR Auto-Fill Handler
  const handleTransferFromScanner = async (scannedData: {
    vendorInvoiceNumber?: string;
    invoiceDate?: string;
    dueDate?: string;
    partyId?: string;
    matchedParty?: any;
    supplierName?: string;
    supplierGstin?: string;
    supplierPhone?: string;
    supplierAddress?: string;
    placeOfSupply?: string;
    warehouseId?: string;
    grandTotal?: number;
    paymentStatus?: "UNPAID_CREDIT" | "PAID_FULL" | "PARTIAL_PAID";
    paidAmount?: number;
    items?: Array<{
      itemId?: string;
      itemName?: string;
      hsnCode?: string;
      unit?: string;
      quantity?: number;
      unitPrice?: number;
      taxRate?: number;
      discountAmount?: number;
    }>;
  }) => {
    setIsDirty(true);
    setActiveMode("EDIT"); // Always show editable form when autofilling from scan

    if (scannedData.vendorInvoiceNumber) {
      setVendorInvoiceNumber(scannedData.vendorInvoiceNumber);
    }
    if (scannedData.invoiceDate) {
      setInvoiceDate(scannedData.invoiceDate);
    }
    if (scannedData.dueDate) {
      setDueDate(scannedData.dueDate);
      setShowDueDateField(true);
    }

    // Party matching / creation logic
    let resolvedPartyId = scannedData.partyId || "";
    let resolvedSupplierObj: any = scannedData.matchedParty || null;

    // 1. If scan record included matchedParty object, register it into state immediately
    if (resolvedSupplierObj?.id) {
      resolvedPartyId = resolvedSupplierObj.id;
      setSuppliers((prev) =>
        prev.some((s) => s.id === resolvedSupplierObj.id) ? prev : [resolvedSupplierObj, ...prev]
      );
      if (resolvedSupplierObj.stateCode) setPlaceOfSupply(resolvedSupplierObj.stateCode);
    }

    // 2. If partyId was resolved, ensure party object exists in suppliers list
    if (resolvedPartyId) {
      let existing = suppliers.find((s) => s.id === resolvedPartyId);
      if (!existing && !resolvedSupplierObj) {
        try {
          const fetched: any = await apiClient.get(`/masters/parties/${resolvedPartyId}`);
          if (fetched?.id) {
            existing = fetched;
            resolvedSupplierObj = fetched;
            setSuppliers((prev) =>
              prev.some((s) => s.id === fetched.id) ? prev : [fetched, ...prev]
            );
            if (fetched.stateCode) setPlaceOfSupply(fetched.stateCode);
          }
        } catch {
          // Ignore
        }
      }

      if (existing && scannedData.supplierName) {
        const eName = existing.name.toLowerCase().trim();
        const sName = scannedData.supplierName.toLowerCase().trim();
        if (!eName.includes(sName) && !sName.includes(eName)) {
          // Discard false party match (e.g. matched on customer phone)
          resolvedPartyId = "";
          resolvedSupplierObj = null;
        } else {
          resolvedSupplierObj = existing;
        }
      }
    }

    // 3. If no resolved party yet, match against current suppliers state OR search database
    if (!resolvedPartyId && (scannedData.supplierName || scannedData.supplierGstin)) {
      const gstinLower = (scannedData.supplierGstin || "").trim().toLowerCase();
      const nameLower = (scannedData.supplierName || "").trim().toLowerCase();

      // Check current suppliers state first
      let found = suppliers.find((s) => {
        const sGstin = (s.gstin || "").trim().toLowerCase();
        const sName = (s.name || "").trim().toLowerCase();
        if (gstinLower && sGstin && sGstin === gstinLower) return true;
        if (nameLower && sName && (sName === nameLower || sName.includes(nameLower) || nameLower.includes(sName))) return true;
        return false;
      });

      // If not in local state, search backend DB
      if (!found && scannedData.supplierName && scannedData.supplierName.trim().length > 1) {
        try {
          const searchRes: any = await apiClient.get("/masters/parties", {
            type: "SUPPLIER",
            search: scannedData.supplierName.trim(),
            limit: 10,
          });
          const searchList = extractList<SupplierOption>(searchRes).filter(
            (p) => p.type === "SUPPLIER" || p.type === "BOTH"
          );
          found = searchList.find((s) => {
            const sName = (s.name || "").trim().toLowerCase();
            const sGstin = (s.gstin || "").trim().toLowerCase();
            if (gstinLower && sGstin && sGstin === gstinLower) return true;
            if (nameLower && sName && (sName === nameLower || sName.includes(nameLower) || nameLower.includes(sName))) return true;
            return false;
          });
          if (found) {
            setSuppliers((prev) => (prev.some((s) => s.id === found!.id) ? prev : [found!, ...prev]));
          }
        } catch (searchErr) {
          console.warn("Party search error:", searchErr);
        }
      }

      if (found) {
        resolvedPartyId = found.id;
        resolvedSupplierObj = found;
        if (found.stateCode) setPlaceOfSupply(found.stateCode);
      } else if (scannedData.supplierName && scannedData.supplierName.trim().length > 1) {
        // Auto-create supplier party so user has zero manual work
        try {
          const newSupRes: any = await apiClient.post("/masters/parties", {
            type: "SUPPLIER",
            name: scannedData.supplierName.trim(),
            gstin: scannedData.supplierGstin?.trim() || undefined,
            phone: scannedData.supplierPhone?.trim() || undefined,
            stateCode: scannedData.placeOfSupply || "24",
            billingAddress: {
              line1: scannedData.supplierAddress?.trim() || "",
            },
          });
          if (newSupRes?.id) {
            setSuppliers((prev) => [newSupRes, ...prev]);
            resolvedPartyId = newSupRes.id;
            resolvedSupplierObj = newSupRes;
            if (newSupRes.stateCode) setPlaceOfSupply(newSupRes.stateCode);
          }
        } catch (createErr: any) {
          console.warn("Auto-create supplier note:", createErr);
          // If conflict (already exists in DB), re-fetch parties to get the existing one
          try {
            const refetchRes: any = await apiClient.get("/masters/parties", {
              search: scannedData.supplierName.trim(),
              limit: 5,
            });
            const list = extractList<SupplierOption>(refetchRes);
            if (list.length > 0) {
              const matched = list[0];
              setSuppliers((prev) => (prev.some((s) => s.id === matched.id) ? prev : [matched, ...prev]));
              resolvedPartyId = matched.id;
              resolvedSupplierObj = matched;
              if (matched.stateCode) setPlaceOfSupply(matched.stateCode);
            }
          } catch {
            // Ignore
          }
        }
      }
    }

    if (resolvedPartyId) {
      setPartyId(resolvedPartyId);
    }

    if (scannedData.placeOfSupply) {
      setPlaceOfSupply(scannedData.placeOfSupply);
    }
    if (scannedData.warehouseId) {
      setWarehouseId(scannedData.warehouseId);
    }

    // Map extracted items into editable invoice rows
    if (scannedData.items && scannedData.items.length > 0) {
      const mappedRows: PurchaseRow[] = scannedData.items.map((scannedItem) => {
        let resolvedItemId = scannedItem.itemId || "";
        let resolvedItem = items.find((i) => i.id === resolvedItemId);

        const targetName = (scannedItem.itemName || "").trim().toLowerCase();

        // Match only by item name / SKU, never blindly by HSN code alone
        if (!resolvedItem && targetName && targetName.length > 2) {
          resolvedItem = items.find(
            (i) =>
              i.name.toLowerCase() === targetName ||
              (targetName.length > 4 && i.name.toLowerCase().includes(targetName)) ||
              (i.name.length > 4 && targetName.includes(i.name.toLowerCase()))
          );
          if (resolvedItem) resolvedItemId = resolvedItem.id;
        }

        return {
          itemId: resolvedItemId,
          itemName: scannedItem.itemName || resolvedItem?.name || "",
          description: scannedItem.itemName || resolvedItem?.name || "",
          hsnCode: scannedItem.hsnCode || resolvedItem?.hsnCode || "9983",
          mrp: resolvedItem?.retailPrice ?? (Number(scannedItem.unitPrice) || 0),
          unit: scannedItem.unit || resolvedItem?.primaryUom?.symbol || (resolvedItem as any)?.unit || "PCS",
          quantity: Number(scannedItem.quantity) || 1,
          freeQuantity: 0,
          showFreeQty: false,
          unitPrice:
            scannedItem.unitPrice !== undefined &&
              scannedItem.unitPrice !== null &&
              !isNaN(Number(scannedItem.unitPrice))
              ? Number(scannedItem.unitPrice)
              : (resolvedItem?.purchasePrice ?? 100),
          discountValue: Number(scannedItem.discountAmount) || 0,
          discountType: "%",
          taxRate: Number(scannedItem.taxRate ?? resolvedItem?.taxRate ?? 0),
        };
      });

      // Ensure any newly detected items are resolved or created in catalog immediately
      for (let idx = 0; idx < mappedRows.length; idx++) {
        if (!mappedRows[idx].itemId && (mappedRows[idx].itemName || mappedRows[idx].description)) {
          const resolved = await resolveOrCreateItem(
            mappedRows[idx].itemName || mappedRows[idx].description,
            mappedRows[idx].hsnCode,
            Number(mappedRows[idx].unitPrice) || 0,
            Number(mappedRows[idx].taxRate) || 0,
            mappedRows[idx].unit
          );
          if (resolved?.id) {
            mappedRows[idx].itemId = resolved.id;
            mappedRows[idx].itemName = resolved.name;
            mappedRows[idx].hsnCode = resolved.hsnCode || mappedRows[idx].hsnCode;
            mappedRows[idx].taxRate = resolved.taxRate ?? mappedRows[idx].taxRate;
          }
        }
      }
      setRows(mappedRows);
    } else if (scannedData.grandTotal && Number(scannedData.grandTotal) > 0) {
      // Synthesize single purchase item if receipt has grandTotal but no item breakdown
      const totalNum = Number(scannedData.grandTotal);
      const partyName =
        resolvedSupplierObj?.name ||
        suppliers.find((s) => s.id === resolvedPartyId)?.name ||
        scannedData.supplierName ||
        "";
      const synthName = partyName
        ? `${partyName} - Purchase Bill`
        : (lang === "gu" ? "ખરીદી બિલ / વાઉચર" : "Purchase Bill / Voucher");

      const synthItem = await resolveOrCreateItem(
        synthName,
        "9983",
        totalNum,
        0,
        "PCS"
      );

      setRows([
        {
          itemId: synthItem?.id || "",
          itemName: synthItem?.name || synthName,
          description: synthItem?.name || synthName,
          hsnCode: synthItem?.hsnCode || "9983",
          mrp: totalNum,
          unit: synthItem?.primaryUom?.symbol || (synthItem as any)?.unit || "PCS",
          quantity: 1,
          freeQuantity: 0,
          showFreeQty: false,
          unitPrice: totalNum,
          discountValue: 0,
          discountType: "%",
          taxRate: synthItem?.taxRate ?? 0,
        },
      ]);
    }

    // Payment Settlement Autofill
    if (scannedData.paymentStatus) {
      setPaymentStatus(scannedData.paymentStatus);
      if (scannedData.paidAmount !== undefined) {
        setPaidAmount(Number(scannedData.paidAmount));
      }
    }

    // Highlight form fields that were populated
    setAutofilledFieldsHighlight(true);
    setTimeout(() => setAutofilledFieldsHighlight(false), 4000);

    const partyName =
      resolvedSupplierObj?.name ||
      suppliers.find((s) => s.id === resolvedPartyId)?.name ||
      scannedData.supplierName ||
      "";
    setSuccessBanner(
      lang === "gu"
        ? `AI સ્કેન સફળ! બિલ વિગતો ફોર્મમાં ભરાઈ ગઈ: ${partyName ? partyName + ", " : ""}બિલ #${scannedData.vendorInvoiceNumber || ""}, ${scannedData.items?.length || 1} આઇટમ્સ`
        : `AI Gemini Vision scan successful! Form populated: ${partyName ? partyName + ", " : ""}Invoice #${scannedData.vendorInvoiceNumber || ""}, ${scannedData.items?.length || 1} items extracted.`
    );
  };

  // Direct Left Drawer Upload Handler with Laser Scanning Progression
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedDocUrl(url);
    setUploadedDocName(file.name);
    const isPdfFile =
      file.type?.includes("pdf") ||
      file.name.toLowerCase().endsWith(".pdf");
    setUploadedDocType(isPdfFile ? "application/pdf" : file.type || "image/jpeg");
    setUploadedDocFile(file);
    setIsAnalyzingDoc(true);
    setScanError(null);
    setAiScanStatus("SCANNING");
    setScanStepIndex(0);

    // Auto-attach file to bill attachments if not already present
    setAttachments((prev) => {
      if (prev.some((a) => a.name === file.name)) return prev;
      return [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
          file,
        },
      ];
    });

    const progressSteps = [
      lang === "gu" ? "દસ્તાવેજ વાંચી રહ્યું છે..." : "Reading document stream...",
      lang === "gu" ? "AI જેમિની વિઝન સ્કેન કરી રહ્યું છે..." : "AI Gemini Vision is analyzing invoice...",
      lang === "gu" ? "વેપારી અને GSTIN શોધી રહ્યું છે..." : "Detecting Supplier, GSTIN & Invoice #...",
      lang === "gu" ? "આઇટમ્સ, HSN અને ટેક્સ રેટ સ્કેન થાય છે..." : "Parsing items, HSN & tax rates...",
      lang === "gu" ? "ફોર્મમાં વિગતો ભરાઈ રહી છે..." : "Autofilling purchase invoice form...",
    ];

    let stepTimer = 0;
    const interval = setInterval(() => {
      stepTimer++;
      setScanStepIndex(stepTimer % progressSteps.length);
      setAnalysisProgress(progressSteps[stepTimer % progressSteps.length]);
    }, 1200);

    setAnalysisProgress(progressSteps[0]);

    try {
      const formData = new FormData();
      formData.append("file", file, file.name);

      let response: any;
      try {
        response = await apiClient.post(
          "/purchases/scans/upload?async=true",
          formData,
          undefined,
          undefined,
          { timeoutMs: 60000 }
        );
      } catch (multipartErr: any) {
        const msg = String(multipartErr?.message || "");
        const st = multipartErr?.status ?? multipartErr?.statusCode;
        const canFallbackBase64 =
          file.size <= 10 * 1024 * 1024 &&
          (st === 502 || st === 0 || /502|fetch|network|gateway/i.test(msg));
        if (!canFallbackBase64) throw multipartErr;

        // Fallback to JSON base64 upload if multipart proxy fails (e.g. 502 gateway on multipart stream)
        const fileBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || "");
            const idx = res.indexOf(",");
            resolve(idx >= 0 ? res.slice(idx + 1) : res);
          };
          reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
          reader.readAsDataURL(file);
        });
        response = await apiClient.post(
          "/purchases/scans/upload?async=true",
          {
            fileBase64,
            fileName: file.name,
            mimeType: file.type || "application/pdf",
            async: true,
          },
          undefined,
          undefined,
          { timeoutMs: 60000 }
        );
      }

      let finalRecord = response;
      if (response?.status === "PROCESSING" || response?.status === "PENDING") {
        const pollStart = performance.now();
        let consecutivePollErrors = 0;
        while (finalRecord.status === "PROCESSING" || finalRecord.status === "PENDING") {
          if (performance.now() - pollStart > 90000) {
            throw new Error(
              "AI document analysis timed out after 90s. Your document is attached; please enter details manually or click Retry AI Scan."
            );
          }
          await new Promise((r) => setTimeout(r, 1200));
          try {
            finalRecord = await apiClient.get(`/purchases/scans/${response.id}`);
            consecutivePollErrors = 0;
          } catch (pollErr: any) {
            consecutivePollErrors++;
            if (consecutivePollErrors >= 3) {
              throw pollErr;
            }
          }
        }
      }

      setLastScanRecord(finalRecord);

      if (finalRecord?.status === "FAILED") {
        throw new Error(
          finalRecord.errorMessage ||
            "AI scanning could not extract data from this document. Please enter details manually or click Retry AI Scan."
        );
      }

      const ed = finalRecord?.extractedData;
      if (ed) {
        const inv = ed.invoice || {};
        const sup = ed.supplier || {};
        const fin = ed.financials || {};
        const itemsList = ed.items || [];
        const grandTotalVal = Number(fin.grandTotal || ed.sourceGrandTotal || 0);

        // Resolve invoice number: avoid generic "Screenshot from ..."
        const rawOcr = finalRecord?.rawOcrText || "";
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

        // Detect if receipt was already paid (e.g. Zepto / UPI Paid Successfully)
        const isPaid = /paid\s+successfully|paid\s+on|\bpaid\b/i.test(rawOcr) || /upi|gpay|phonepe|paytm/i.test(rawOcr);

        // If items are empty but grandTotalVal > 0, generate single item
        let finalItems = itemsList;
        if ((!finalItems || finalItems.length === 0) && grandTotalVal > 0) {
          const fallbackSupName = sup.name ? `${sup.name} - Purchase Bill` : (lang === "gu" ? "ખરીદી બિલ / વાઉચર" : "Purchase Bill / Expense");
          finalItems = [{
            description: fallbackSupName,
            hsnCode: "9983",
            unit: "PCS",
            quantity: 1,
            unitPrice: grandTotalVal,
            taxRate: 0,
            discountAmount: 0,
          }];
        }

        await handleTransferFromScanner({
          vendorInvoiceNumber: detectedInvNo || undefined,
          invoiceDate: inv.invoiceDate || ed.invoiceDate || new Date().toISOString().split("T")[0],
          dueDate: inv.dueDate || ed.dueDate || undefined,
          partyId: finalRecord.matchedPartyId || finalRecord.matchedSupplierId || sup.matchedPartyId || undefined,
          matchedParty: finalRecord.matchedParty || undefined,
          supplierName: sup.name || undefined,
          supplierGstin: sup.gstin || undefined,
          supplierPhone: sup.phone || undefined,
          supplierAddress: sup.address || undefined,
          placeOfSupply: inv.placeOfSupply || ed.placeOfSupply || undefined,
          grandTotal: grandTotalVal,
          paymentStatus: isPaid ? "PAID_FULL" : undefined,
          paidAmount: isPaid ? grandTotalVal : undefined,
          items: finalItems.map((it: any) => ({
            itemId: it.matchedItemId,
            itemName: it.description || it.itemName,
            hsnCode: it.hsnCode,
            unit: it.unit,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            taxRate: it.taxRate ?? it.gstRate,
            discountAmount: it.discountAmount ?? it.discount,
          })),
        });

        setAiScanStatus("SUCCESS");
        setScanError(null);
        setSuccessBanner(
          lang === "gu"
            ? "AI વિઝન સ્કેન સફળ! બિલ વિગતો ફોર્મમાં ભરાઈ ગઈ."
            : "AI Gemini Vision scan successful! Form populated from your bill."
        );
      } else {
        // Fallback: extract basic info
        setVendorInvoiceNumber(file.name.replace(/\.[^/.]+$/, "").substring(0, 16));
        setActiveMode("EDIT");
        setAiScanStatus("SUCCESS");
      }
    } catch (uploadErr: any) {
      console.warn("Upload notice:", uploadErr);
      const fallbackInvNo = file.name.replace(/\.[^/.]+$/, "").substring(0, 16);
      if (!vendorInvoiceNumber) {
        setVendorInvoiceNumber(fallbackInvNo);
      }
      setActiveMode("EDIT");
      setAiScanStatus("ERROR");

      const errString = String(uploadErr?.message || uploadErr || "");
      const is502OrNetwork =
        uploadErr?.status === 502 ||
        uploadErr?.statusCode === 502 ||
        errString.includes("502") ||
        errString.includes("ROUTER_EXTERNAL") ||
        errString.includes("Network") ||
        errString.includes("timeout") ||
        errString.includes("fetch");

      let errorMsg = "";
      if (is502OrNetwork) {
        errorMsg =
          lang === "gu"
            ? "AI વિઝન સર્વર હાલમાં અનુપલબ્ધ છે (502 Gateway Error). બિલ ફાઇલ એટેચમેન્ટ્સમાં સચવાયેલ છે. કૃપા કરીને વિગતો જાતે દાખલ કરો અથવા ફરી સ્કેન કરો."
            : "AI Vision Server is temporarily unreachable (502 Bad Gateway). Your document is attached as reference; please enter details manually or click Retry Scan.";
      } else {
        errorMsg =
          uploadErr?.message ||
          (lang === "gu"
            ? "AI સ્કેનિંગ પૂર્ણ થઈ શક્યું નથી. કૃપા કરીને વિગતો જાતે ભરો."
            : "AI scanning could not complete. You can continue filling details manually.");
      }

      setScanError(errorMsg);
      setError(errorMsg);
    } finally {
      clearInterval(interval);
      setIsAnalyzingDoc(false);
    }
  };

  // Quick Supplier Creation
  const handleSaveNewSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplierName.trim()) {
      setSupplierError(
        lang === "gu" ? "વેપારીનું નામ જરૂરી છે." : "Supplier name is required."
      );
      return;
    }

    setIsSavingSupplier(true);
    setSupplierError(null);
    try {
      const res: any = await apiClient.post("/masters/parties", {
        type: "SUPPLIER",
        name: newSupplierName.trim(),
        phone: newSupplierPhone.trim() || undefined,
        email: newSupplierEmail.trim() || undefined,
        gstin: newSupplierGstin.trim() || undefined,
        stateCode: newSupplierStateCode || "24",
        billingAddress: {
          line1: newSupplierAddress.trim() || "",
          city: newSupplierCity.trim() || "",
          pincode: "",
        },
      });

      if (res?.id) {
        setSuppliers((prev) => [res, ...prev]);
        setPartyId(res.id);
        setDueDateManuallyEdited(false);
        const st = resolvePartyStateCode(res, companyState);
        if (st) {
          setPlaceOfSupply(st);
        }
        if (res.creditDays && res.creditDays > 0) {
          const computed = computeDueDateFromCreditDays(invoiceDate, res.creditDays);
          if (computed) setDueDate(computed);
        }
        setIsAddSupplierModalOpen(false);
        setNewSupplierName("");
        setNewSupplierGstin("");
        setNewSupplierPhone("");
        setNewSupplierEmail("");
        setNewSupplierAddress("");
        setNewSupplierCity("");
      }
    } catch (err: any) {
      setSupplierError(err.message || "Failed to create supplier.");
    } finally {
      setIsSavingSupplier(false);
    }
  };

  // Category inline creation for ItemStepModal
  const handleAddNewCategory = async (name: string): Promise<CategoryOption | null> => {
    try {
      const res: any = await apiClient.post("/masters/categories", { name });
      const newCat = res?.data || res;
      if (newCat) {
        setCategories((prev) => [...prev, newCat]);
        return newCat;
      }
    } catch (err) {
      console.error("Failed to add category", err);
    }
    return null;
  };

  // Full Item Creation Handler (Integrated with ItemStepModal)
  const handleCreateItemStep = async (data: ItemFormData) => {
    let uomId = data.primaryUomId;
    if (!uomId && units.length > 0) {
      uomId = units[0].id;
    }

    const createdRes: any = await apiClient.post("/masters/items", {
      type: data.type,
      name: data.name.trim(),
      nameGujarati: data.nameGujarati?.trim() || undefined,
      sku: data.sku?.trim() || undefined,
      barcode: data.barcode?.trim() || undefined,
      hsnCode: data.hsnCode.trim(),
      primaryUomId: uomId,
      secondaryUomId: data.secondaryUomId || undefined,
      conversionFactor: data.conversionFactor ? Number(data.conversionFactor) : undefined,
      categoryId: data.categoryId || undefined,
      taxRate: Number(data.taxRate) || 0,
      retailPrice: Number(data.retailPrice) || Number(data.purchaseRate) || 0,
      salesPrice: Number(data.retailPrice) || Number(data.purchaseRate) || 0,
      mrp: Number(data.mrp) || Number(data.retailPrice) || Number(data.purchaseRate) || 0,
      purchaseRate: Number(data.purchaseRate) || Number(data.retailPrice) || 0,
      purchasePrice: Number(data.purchaseRate) || Number(data.retailPrice) || 0,
      wholesalePrice: data.wholesalePrice ? Number(data.wholesalePrice) : undefined,
      minStockLevel: data.enableLowStockWarning ? (Number(data.minStockLevel) || 0) : 0,
      openingStock: data.type === "PRODUCT" ? Number(data.openingStock) || 0 : 0,
      openingStockDate: data.asOfDate || undefined,
      warehouseId: data.warehouseId || undefined,
      openingBatchNumber: data.openingBatchNumber ? data.openingBatchNumber.trim() : undefined,
      openingExpiryDate: data.openingExpiryDate || undefined,
      openingMfgDate: data.openingMfgDate || undefined,
      trackBatches:
        data.type === "PRODUCT"
          ? Boolean(data.trackBatches || data.openingBatchNumber || data.openingMfgDate || data.openingExpiryDate)
          : false,
      trackSerialNo: Boolean(data.trackSerialNo),
    });

    const createdItem = createdRes?.data || createdRes;
    if (createdItem?.id) {
      if (data.partyWisePrices && data.partyWisePrices.length > 0) {
        setItemPartyPrices(createdItem.id, data.partyWisePrices, data.name);
      }

      const matchedUom = units.find((u) => u.id === (createdItem.primaryUomId || uomId));
      const itemForState: ItemOption = {
        id: createdItem.id,
        name: createdItem.name,
        hsnCode: createdItem.hsnCode,
        taxRate: Number(createdItem.taxRate) || Number(data.taxRate) || 0,
        purchasePrice: Number(createdItem.purchaseRate ?? createdItem.purchasePrice ?? data.purchaseRate) || 0,
        retailPrice: Number(createdItem.retailPrice ?? data.retailPrice) || 0,
        stockQuantity: Number(createdItem.stockQuantity ?? (createdItem.type === "PRODUCT" ? data.openingStock : 0)) || 0,
        primaryUom: createdItem.primaryUom || (matchedUom ? { id: matchedUom.id, symbol: matchedUom.symbol || matchedUom.name, name: matchedUom.name } : undefined),
      };

      setItems((prev) => [itemForState, ...prev]);

      const unitSymbol = itemForState.primaryUom?.symbol || (itemForState as any).unit || itemForState.primaryUom?.name || "PCS";
      const rate = itemForState.purchasePrice || itemForState.retailPrice || 0;

      setIsDirty(true);
      setRows((prev) => {
        if (activeItemRowIdx !== null && activeItemRowIdx >= 0 && activeItemRowIdx < prev.length) {
          const updated = [...prev];
          updated[activeItemRowIdx] = {
            ...updated[activeItemRowIdx],
            itemId: itemForState.id,
            itemName: itemForState.name,
            hsnCode: itemForState.hsnCode || "1001",
            unit: unitSymbol,
            unitPrice: rate,
            taxRate: itemForState.taxRate ?? 18,
            quantity: updated[activeItemRowIdx].quantity || 1,
          };
          return updated;
        }

        const emptyIdx = prev.findIndex((r) => !r.itemId && !r.itemName?.trim());
        if (emptyIdx !== -1) {
          const updated = [...prev];
          updated[emptyIdx] = {
            ...updated[emptyIdx],
            itemId: itemForState.id,
            itemName: itemForState.name,
            hsnCode: itemForState.hsnCode || "1001",
            unit: unitSymbol,
            unitPrice: rate,
            taxRate: itemForState.taxRate ?? 18,
            quantity: updated[emptyIdx].quantity || 1,
          };
          return updated;
        }

        return [
          ...prev,
          {
            itemId: itemForState.id,
            itemName: itemForState.name,
            description: "",
            hsnCode: itemForState.hsnCode || "1001",
            mrp: itemForState.retailPrice || "",
            unit: unitSymbol,
            quantity: 1,
            freeQuantity: "",
            showFreeQty: false,
            unitPrice: rate,
            discountValue: "",
            discountType: "%",
            taxRate: itemForState.taxRate ?? 18,
          },
        ];
      });

      setActiveItemRowIdx(null);
      setIsAddItemModalOpen(false);
      setToastMessage(
        lang === "gu"
          ? "નવી વસ્તુ સફળતાપૂર્વક બનાવી દીધી છે!"
          : "Item created successfully!"
      );
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  // Submit and Save Purchase Invoice
  const handleSubmit = async (andNew: boolean) => {
    if (isSubmitting) return;
    setError(null);
    setSuccessBanner(null);

    // Validation
    if (!partyId) {
      setError(
        lang === "gu"
          ? "કૃપા કરીને વેપારી (સપ્લાયર) પસંદ કરો."
          : "Please select a supplier party."
      );
      return;
    }

    // Inward Purchase Invoice must have vendor's manually entered bill number (no auto-sequence)
    if (!vendorInvoiceNumber.trim()) {
      setError(
        lang === "gu"
          ? "કૃપા કરીને વેપારીનું બિલ નંબર (Supplier Bill No.) દાખલ કરો."
          : "Please enter the supplier's bill / invoice number."
      );
      return;
    }

    const finalBillNumber = vendorInvoiceNumber.trim();

    setIsSubmitting(true);

    // 1. Auto-resolve or auto-create items in catalog for any rows that don't have itemId
    const currentRows = [...rows];
    let rowsUpdated = false;
    for (let i = 0; i < currentRows.length; i++) {
      const r = currentRows[i];
      const rName = (r.itemName || r.description || "").trim();
      if (!r.itemId && rName && Number(r.quantity) > 0) {
        try {
          const resolved = await resolveOrCreateItem(
            rName,
            r.hsnCode,
            Number(r.unitPrice),
            Number(r.taxRate),
            r.unit
          );
          if (resolved?.id) {
            currentRows[i] = {
              ...r,
              itemId: resolved.id,
              itemName: resolved.name,
              hsnCode: resolved.hsnCode || r.hsnCode || "9983",
              taxRate: resolved.taxRate ?? r.taxRate,
            };
            rowsUpdated = true;
          }
        } catch (itemErr) {
          console.warn("Item auto-resolve warning:", itemErr);
        }
      }
    }
    if (rowsUpdated) {
      setRows(currentRows);
    }

    const validRows = currentRows.filter(
      (r) => r.itemId && Number(r.quantity) > 0 && Number(r.unitPrice) >= 0
    );

    if (validRows.length === 0) {
      setIsSubmitting(false);
      setError(
        lang === "gu"
          ? "ઓછામાં ઓછી એક માન્ય વસ્તુ દાખલ કરો."
          : "Please add at least one line item with valid quantity and price."
      );
      return;
    }

    try {
      const freightVal = Number(additionalChargeAmount) || 0;
      const otherChargeVal = Number(otherChargeAmount) || 0;
      const freightGstPct = validRows.reduce((max, r) => Math.max(max, Number(r.taxRate) || 0), 0);
      const allAdditionalCharges = [
        ...(freightVal > 0 ? [{ name: "Freight", amount: freightVal, taxRate: freightGstPct }] : []),
        ...(otherChargeVal > 0
          ? [{ name: otherChargeName.trim() || "Other Charges", amount: otherChargeVal, taxRate: freightGstPct }]
          : []),
        ...categorizedAdditionalCharges
          .filter((charge) => Number(charge.amount) > 0)
          .map((charge) => ({
            name: charge.name.trim() || "Additional Charge",
            amount: Number(charge.amount),
            taxRate: freightGstPct,
          })),
      ];
      const resolvedPayReference =
        paymentMode === "CHEQUE"
          ? chequeNumber.trim() || payReference || undefined
          : payReference.trim() || undefined;
      const payload = {
        partyId,
        vendorInvoiceNumber: finalBillNumber,
        invoiceDate: formatIsoDate(invoiceDate) || new Date().toISOString(),
        dueDate: formatIsoDate(dueDate),
        placeOfSupply: placeOfSupply || (selectedSupplier ? resolvePartyStateCode(selectedSupplier, companyState) : companyState) || "24",
        warehouseId: warehouseId || undefined,
        itcEligibility,
        paidAmount: effectivePaidAmount,
        paymentMode,
        paidFromAccountId: payAccountId || undefined,
        paymentDate: formatIsoDate(paymentDate) || formatIsoDate(invoiceDate) || new Date().toISOString(),
        paymentReference: resolvedPayReference,
        additionalCharges: allAdditionalCharges,
        freightAmount: freightVal > 0 ? freightVal : 0,
        freightTaxRate: freightVal > 0 ? freightGstPct : 0,
        vehicleNumber: vehicleNo || undefined,
        transportMode: transportMode || undefined,
        notes: notes || undefined,
        termsAndConditions: terms || undefined,
        shippingAddress: {
          freight: freightVal,
          freightAmount: freightVal,
          freightTaxRate: freightVal > 0 ? freightGstPct : 0,
          ...(otherChargeVal > 0 ? { otherChargeName: otherChargeName.trim() || "Other Charges", otherChargeAmount: otherChargeVal } : {}),
          ...(vehicleNo ? { vehicleNo } : {}),
          ...(transportMode ? { transportMode } : {}),
          ...(ewayBillNo ? { ewayBillNo } : {}),
          ...(dispatchDate ? { dispatchDate } : {}),
          ...(mrnNumber.trim() ? { mrnNumber: mrnNumber.trim() } : {}),
        },
        items: (() => {
          const preOverallItems = validRows.map((r) => {
            const qty = Number(r.quantity);
            const rate = Number(r.unitPrice);
            const disc = quickSettings.showDiscountColumn ? Number(r.discountValue) || 0 : 0;
            let discVal = 0;
            if (r.discountType === "₹") {
              discVal = disc;
            } else {
              discVal = (qty * rate * disc) / 100;
            }
            const taxRate = quickSettings.showTaxColumn ? Number(r.taxRate) || 0 : 0;
            let taxable = Math.max(0, qty * rate - discVal);
            if (quickSettings.isTaxInclusive && taxRate > 0) {
              taxable = taxable / (1 + taxRate / 100);
            }
            return { r, qty, rate, taxRate, taxable };
          });

          const totalPreTaxable = preOverallItems.reduce((s, it) => s + it.taxable, 0);
          let overallDiscToApply = 0;
          if (showOverallDiscount && Number(overallDiscountAmount) > 0 && totalPreTaxable > 0) {
            overallDiscToApply =
              overallDiscountType === "₹"
                ? Math.min(totalPreTaxable, Number(overallDiscountAmount))
                : (totalPreTaxable * Number(overallDiscountAmount)) / 100;
          }
          const discRatio = totalPreTaxable > 0 ? Math.max(0, (totalPreTaxable - overallDiscToApply) / totalPreTaxable) : 1;

          return preOverallItems.map(({ r, qty, rate, taxRate, taxable }) => {
            const adjustedTaxable = taxable * discRatio;
            const effectiveRate = qty > 0 ? adjustedTaxable / qty : rate;
            return {
              itemId: r.itemId,
              hsnCode: r.hsnCode || "1001",
              quantity: qty,
              unitPrice: Number(effectiveRate.toFixed(4)),
              taxRate,
            };
          });
        })(),
      };

      const idempotencyKey = `purchase-inv-${partyId}-${vendorInvoiceNumber.trim()}-${validRows.length}-${Date.now()}`;
      const res: any = await apiClient.post("/purchases/invoices", payload, undefined, idempotencyKey);
      const savedInvoiceId = res?.id || res?.purchaseInvoice?.id;
      const backendPaid = Number(res?.paidAmount || res?.purchaseInvoice?.paidAmount || 0);

      // Fallback settlement if backend did not auto-settle the paidAmount
      if (savedInvoiceId && effectivePaidAmount > 0 && backendPaid < effectivePaidAmount) {
        try {
          await apiClient.post(
            `/purchases/${savedInvoiceId}/payments`,
            {
              amount: effectivePaidAmount.toFixed(2),
              paymentDate: paymentDate || invoiceDate,
              paymentMode,
              paidFromAccountId: payAccountId || undefined,
              referenceNo: payReference || undefined,
            },
            undefined,
            `pay_key_${savedInvoiceId}_${Date.now()}`
          );
        } catch (payErr: any) {
          console.warn("Payment allocation notice:", payErr);
        }
      }

      setIsDirty(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("refresh-notifications"));
      }

      if (andNew) {
        setVendorInvoiceNumber("");
        setDueDate("");
        setNotes("");
        setPaymentStatus("UNPAID_CREDIT");
        setPaidAmount("");
        const nextSeq = incrementSequenceNumber(quickSettings.invoiceSequence);
        const updatedSettings: QuickSettingsConfig = {
          ...quickSettings,
          invoiceSequence: nextSeq,
        };
        setQuickSettings(updatedSettings);
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(purchaseStorageKey, JSON.stringify(updatedSettings));
          } catch { }
        }
        setPurchaseInvoiceNumber("");
        setVendorInvoiceNumber("");
        const firstItem = items[0];
        setRows([
          {
            itemId: firstItem?.id || "",
            itemName: firstItem?.name || "",
            description: "",
            hsnCode: firstItem?.hsnCode || "1001",
            mrp: firstItem?.retailPrice ?? 0,
            unit: firstItem?.primaryUom?.symbol || (firstItem as any)?.unit || "PCS",
            quantity: 1,
            freeQuantity: 0,
            showFreeQty: false,
            unitPrice: firstItem?.purchasePrice ?? 100,
            discountValue: 0,
            discountType: "%",
            taxRate: firstItem?.taxRate ?? 18,
          },
        ]);
        setSuccessBanner(
          lang === "gu"
            ? `બિલ '${vendorInvoiceNumber.trim()}' સાચવવામાં આવ્યું! તમે નવું બિલ ભરી શકો છો.`
            : `Purchase bill '${vendorInvoiceNumber.trim()}' saved successfully! Ready for next invoice.`
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        if (savedInvoiceId) {
          router.push(`/purchases/${savedInvoiceId}?created=true`);
        } else {
          router.push("/purchases");
        }
      }
    } catch (err: any) {
      setError(
        lang === "gu" && err.messageGujarati
          ? err.messageGujarati
          : err.message || "Failed to save purchase invoice."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Exit with confirmation if modified
  const handleExit = () => {
    if (isDirty) {
      const confirmLeave = window.confirm(
        lang === "gu"
          ? "તમારી પાસે અસાચવેલા ફેરફારો છે. શું તમે ખરેખર બહાર નીકળવા માંગો છો?"
          : "You have unsaved changes on this invoice. Are you sure you want to leave?"
      );
      if (!confirmLeave) return;
    }
    router.push("/purchases");
  };

  // Extended keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S: Save
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSubmit(false);
        return;
      }
      // Esc: Close open popups
      if (e.key === "Escape") {
        setShowPartyDropdown(false);
        setIsQuickSettingsOpen(false);
        setIsShortcutsOpen(false);
        setIsAddItemsCatalogOpen(false);
        return;
      }
      // F2: Add item catalog
      if (e.key === "F2") {
        e.preventDefault();
        setIsAddItemsCatalogOpen(true);
        return;
      }
      // Never hijack Shift+<letter> while typing inside inputs/textareas/selects
      if (isEditableEventTarget(e.target)) {
        return;
      }
      // Shift+N: Save & New
      if (e.shiftKey && e.key.toUpperCase() === "N") {
        e.preventDefault();
        handleSubmit(true);
        return;
      }
      // Shift+I: Add item catalog
      if (e.shiftKey && e.key.toUpperCase() === "I") {
        e.preventDefault();
        setIsAddItemsCatalogOpen(true);
        return;
      }
      // Shift+P: Focus party selection
      if (e.shiftKey && e.key.toUpperCase() === "P") {
        e.preventDefault();
        setShowPartyDropdown(true);
        return;
      }
      // Shift+D: Overall discount
      if (e.shiftKey && e.key.toUpperCase() === "D") {
        e.preventDefault();
        setShowOverallDiscount((prev) => !prev);
        return;
      }
      // Shift+R: Auto Round off
      if (e.shiftKey && e.key.toUpperCase() === "R") {
        e.preventDefault();
        setAutoRoundOff((prev) => !prev);
        return;
      }
      // Shift+M: Toggle mode
      if (e.shiftKey && e.key.toUpperCase() === "M") {
        e.preventDefault();
        setActiveMode((prev) => (prev === "EDIT" ? "PREVIEW" : "EDIT"));
        return;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSubmit]);

  // Filtered suppliers for searchable dropdown
  const filteredSuppliers = useMemo(() => {
    if (!partySearchTerm.trim()) return suppliers;
    const q = partySearchTerm.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.phone && s.phone.includes(q)) ||
        (s.gstin && s.gstin.toLowerCase().includes(q))
    );
  }, [suppliers, partySearchTerm]);

  return (
    <div className="min-h-screen bg-[#F4F6F9] pb-32 sm:pb-36 w-full">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP APP BAR & MODE CONTROLS (Full Width Fluid)
         ───────────────────────────────────────────────────────────── */}
      {/* Top header replaced by unified DocumentHeaderCard */}

      {/* ─────────────────────────────────────────────────────────────
          2. NOTIFICATION ALERTS
         ───────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-4 lg:px-6 pt-3">
        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 font-semibold flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700 cursor-pointer p-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successBanner && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-emerald-800 font-semibold flex items-center justify-between shadow-xs animate-fadeIn">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{successBanner}</span>
            </div>
            <button onClick={() => setSuccessBanner(null)} className="text-emerald-600 hover:text-emerald-800 cursor-pointer p-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2.5 TOP DOCUMENT HEADER (Breadcrumb, Title, Actions)
         ───────────────────────────────────────────────────────────── */}
      {activeMode !== "PREVIEW" && (
        <div className="w-full max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-4 lg:px-6 pt-2 pb-1">
          {/* Breadcrumb with Back Navigation */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1.5">
            <Link href="/purchases" className="hover:text-slate-900 transition-colors">
              Purchases
            </Link>
            <span className="text-slate-400">/</span>
            <Link href="/purchases" className="hover:text-slate-900 transition-colors">
              Purchase Invoices
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-slate-800 font-semibold">New</span>
          </div>

          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Left: Back Button, Icon, Title, Badge, Subtitle */}
            <div className="flex items-start gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => router.push("/purchases")}
                className="h-10 px-3 rounded-xl bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 text-slate-700 flex items-center gap-1.5 shrink-0 shadow-2xs transition-colors cursor-pointer group hover:border-slate-300 text-xs font-semibold"
                title={lang === "gu" ? "પાછા જાઓ (Back)" : "Back to Purchases"}
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600 group-hover:-translate-x-0.5 transition-transform" />
                <span>{lang === "gu" ? "પાછળ" : "Back"}</span>
              </button>

              <div className="w-10 h-10 rounded-xl bg-blue-50/80 border border-blue-200/60 flex items-center justify-center text-[#1677E8] shrink-0 shadow-2xs">
                <svg className="w-5 h-5 text-[#1677E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="typo-page-title text-slate-900">
                    {lang === "gu" ? "ખરીદી બિલ" : "Purchase Bill"}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full typo-badge bg-blue-50 text-[#1677E8] border border-blue-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1677E8]" />
                    <span>Draft</span>
                  </span>
                </div>
                <p className="typo-page-subtitle text-slate-500 mt-0.5">
                  {lang === "gu" ? "તમારું ખરીદી બિલ બનાવો અને સ્ટોક અપડેટ કરો" : "Create and manage your purchase bill."}
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveMode("PREVIEW")}
                className="h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>Preview</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print</span>
              </button>

              {/* More Menu Dropdown */}
              <div className="relative" ref={moreMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  className="h-9 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>More</span>
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showMoreMenu && (
                  <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setQuickSettingsTab("items");
                        setIsQuickSettingsOpen(true);
                        setShowMoreMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.75} />
                      <span>Quick Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsShortcutsOpen(true);
                        setShowMoreMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                    >
                      <Keyboard className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.75} />
                      <span>Keyboard Shortcuts</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRows([createEmptyPurchaseRow()]);
                        setPartyId("");
                        setVendorInvoiceNumber("");
                        setShowMoreMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500 shrink-0" strokeWidth={1.75} />
                      <span>Reset Form</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit(false)}
                className="h-9 px-4 bg-[#1677E8] hover:bg-[#1268D3] active:bg-[#0E5BB5] text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                <span>Save Purchase Bill</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. MAIN WORKSPACE CONTAINER (2-COLUMN RESPONSIVE LAYOUT)
         ───────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-4 lg:px-6 pt-2 pb-24">
        {activeMode === "PREVIEW" ? (
          <div className="space-y-4 animate-fadeIn">
            {/* Preview Top Control Bar */}
            <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveMode("EDIT")}
                  className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[13px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>← {lang === "gu" ? "એડિટ મોડ પર પાછા જાઓ" : "Back to Edit Mode"}</span>
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-[#182230] flex items-center gap-2">
                    <span>{lang === "gu" ? "ખરીદી બિલ પ્રિવ્યૂ" : "Purchase Bill Preview"}</span>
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
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-[13px] font-medium shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-white shrink-0" strokeWidth={1.75} />
                  <span>{lang === "gu" ? "પ્રિન્ટ" : "Print Voucher"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  disabled={isSubmitting}
                  className="h-9 px-4 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-[13px] font-semibold shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-4 h-4 text-white shrink-0" strokeWidth={2} />
                  <span>{lang === "gu" ? "બિલ સાચવો" : "Save Purchase Bill"}</span>
                </button>
              </div>
            </div>

            {/* Dynamic Themed Voucher Canvas */}
            <div className="bg-slate-100/70 p-4 sm:p-8 rounded-2xl border border-slate-200 overflow-x-auto flex justify-center">
              <DynamicThemedInvoice
                settings={activeInvoiceTheme}
                invoice={{
                  invoiceNumber: vendorInvoiceNumber || "PB-DRAFT-001",
                  invoiceDate: invoiceDate || new Date().toISOString().split("T")[0],
                  dueDate: dueDate || undefined,
                  placeOfSupply: placeOfSupply
                    ? getStateDisplayName(placeOfSupply)
                    : selectedSupplier
                      ? getStateDisplayName(resolvePartyStateCode(selectedSupplier, companyState))
                      : currentCompany?.stateCode
                        ? getStateDisplayName(currentCompany.stateCode)
                        : "—",
                  taxableAmount: totals.totalTaxable,
                  cgstAmount: !isInterState ? totals.totalCgst : 0,
                  sgstAmount: !isInterState ? totals.totalSgst : 0,
                  igstAmount: isInterState ? totals.totalIgst : 0,
                  grandTotal: totals.grandTotal,
                  paidAmount: Number(paidAmount) || 0,
                  balanceAmount: balanceDue,
                  notes: notes,
                  party: selectedSupplier ? {
                    name: selectedSupplier.name,
                    phone: selectedSupplier.phone,
                    gstin: selectedSupplier.gstin,
                    billingAddress: selectedSupplier.billingAddress,
                  } : { name: "Cash Supplier" },
                  items: rows.map((r, i) => {
                    const it = items.find((itm) => itm.id === r.itemId);
                    const q = Number(r.quantity) || 0;
                    const p = Number(r.unitPrice) || 0;
                    const d = Number(r.discountValue) || 0;
                    const gross = q * p;
                    const disc = r.discountType === "₹" ? d : (gross * d) / 100;
                    const taxable = Math.max(0, gross - disc);
                    const tr = Number(r.taxRate) || 0;
                    const tax = (taxable * tr) / 100;
                    return {
                      id: String(i + 1),
                      description: it?.name || `Item ${i + 1}`,
                      hsnCode: r.hsnCode || "9983",
                      quantity: q,
                      unitPrice: p,
                      discountPercent: r.discountType === "%" ? d : (gross > 0 ? (disc / gross) * 100 : 0),
                      taxRate: tr,
                      taxableAmount: taxable,
                      cgstAmount: !isInterState ? tax / 2 : 0,
                      sgstAmount: !isInterState ? tax / 2 : 0,
                      igstAmount: isInterState ? tax : 0,
                      totalAmount: taxable + tax,
                    };
                  }),
                }}
                company={{
                  legalName: currentCompany?.legalName || companyProfile?.legalName || "My Company",
                  tradeName: currentCompany?.tradeName || companyProfile?.tradeName || "My Company",
                  addressLine1: (currentCompany as any)?.address || companyProfile?.addressLine1,
                  city: currentCompany?.city || companyProfile?.city,
                  gstin: currentCompany?.gstin || companyProfile?.gstin,
                  phone: (currentCompany as any)?.phone || companyProfile?.phone,
                  stateCode: companyState,
                }}
                printableId="printable-purchase-bill"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] gap-5 items-start w-full">
            {/* ── 1. LEFT PANEL: AI AUTOFILL (280px) ── */}
            <aside className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col relative overflow-hidden">
              {/* AI Header */}
              <div className="flex items-start gap-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200/60 text-[#1677E8] flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                  <Sparkles className="w-4 h-4 text-[#1677E8]" strokeWidth={2} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">
                    Create Bill with AI
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    Upload your purchase bill and let  AI extract the details automatically.
                  </p>
                </div>
              </div>

              {/* Upload Zone / Document Preview */}
              {!uploadedDocUrl ? (
                /* Drag & Drop Area matching Reference Image */
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  className="border-2 border-dashed border-blue-200 hover:border-[#1677E8] bg-blue-50/20 hover:bg-blue-50/40 rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center my-3 group min-h-[140px]"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="w-9 h-9 rounded-full bg-blue-100/70 text-[#1677E8] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">
                    Drag & Drop or{" "}
                    <span className="text-[#1677E8] font-bold underline">Browse Files</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    PDF, JPG, JPEG, PNG (Max 5MB)
                  </p>
                </div>
              ) : (
                /* Document Preview & Scanning State */
                <div className="my-3 space-y-2">
                  <div className="relative rounded-xl border border-slate-200 bg-slate-900 overflow-hidden shadow-xs">
                    <div className="relative h-44 w-full bg-slate-950 overflow-hidden flex items-center justify-center">
                      {uploadedDocType?.includes("pdf") ? (
                        <iframe
                          src={`${uploadedDocUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                          title="Bill PDF Preview"
                          className="w-full h-full border-0 pointer-events-none select-none bg-white"
                        />
                      ) : (
                        <img
                          src={uploadedDocUrl || ""}
                          alt="Scanned Bill"
                          className="w-full h-full object-cover object-top hover:opacity-95 cursor-pointer transition-opacity"
                          onClick={() => setZoomPreviewModal(true)}
                        />
                      )}

                      {/* Scanning laser overlay when analyzing */}
                      {isAnalyzingDoc && (
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 p-2 text-center">
                          <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#1677E8] via-blue-400 to-transparent shadow-[0_0_12px_3px_rgba(22,119,232,0.9)] animate-pulse mb-3" />
                          <div className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-blue-400/60 shadow text-[11px] font-bold text-white flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                            <span>{analysisProgress || "AI Gemini Vision Scanning..."}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom file info bar */}
                    <div className="p-2 bg-white border-t border-slate-200 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 truncate max-w-[170px]">
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[#1677E8] font-bold text-[9px]">
                          {uploadedDocType?.includes("pdf") ? "PDF" : "IMG"}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-700 truncate" title={uploadedDocName || ""}>
                          {uploadedDocName || "Uploaded Bill"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setZoomPreviewModal(true)}
                          className="p-1 text-slate-500 hover:text-[#1677E8]"
                          title="Zoom preview"
                        >
                          <Search className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedDocUrl(null);
                            setUploadedDocName(null);
                            setUploadedDocFile(null);
                            setLastScanRecord(null);
                            setScanError(null);
                            setAiScanStatus("IDLE");
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Remove file"
                        >
                          <X className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Scan Error & Retry Action */}
                  {scanError && !isAnalyzingDoc && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2 shadow-2xs">
                      <div className="flex items-start gap-1.5 font-semibold text-[11px] leading-snug">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" strokeWidth={2} />
                        <span>{scanError}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => uploadedDocFile && handleFileUpload(uploadedDocFile)}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-lg text-[10px] font-bold shadow-2xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          <span>Retry AI Scan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setScanError(null)}
                          className="text-[10px] text-amber-700 hover:text-amber-900 font-medium hover:underline cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Scan Success Indicator */}
                  {aiScanStatus === "SUCCESS" && !isAnalyzingDoc && !scanError && (
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between shadow-2xs">
                      <div className="flex items-center gap-1.5 font-semibold text-[11px]">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={2} />
                        <span>AI Scan Completed</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenScanReview}
                        className="text-[10px] text-emerald-700 hover:underline font-bold cursor-pointer"
                      >
                        Review Data →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <button
                type="button"
                disabled={isAnalyzingDoc}
                onClick={() => {
                  if (uploadedDocFile) {
                    handleFileUpload(uploadedDocFile);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className="w-full py-2.5 bg-[#1677E8] hover:bg-[#1268D3] active:bg-[#0E5BB5] text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
              >
                {isAnalyzingDoc ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Extracting Details with AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>Proceed with AI Autofill</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenSmartScanner}
                className="w-full mt-2 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Camera Scan</span>
              </button>

              {/* How It Works Stepper */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2.5">
                  <span className="text-[#1677E8]">ℹ</span>
                  <span>How it works?</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-[#1677E8] border border-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span className="text-[11px] text-slate-600 leading-tight pt-0.5">
                      Upload a bill (PDF or image)
                    </span>
                  </div>
                  <div className="w-0.5 h-3 bg-blue-100 ml-2.5 my-0.5" />
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-[#1677E8] border border-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span className="text-[11px] text-slate-600 leading-tight pt-0.5">
                      AI extracts party, items, taxes & amounts
                    </span>
                  </div>
                  <div className="w-0.5 h-3 bg-blue-100 ml-2.5 my-0.5" />
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-[#1677E8] border border-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span className="text-[11px] text-slate-600 leading-tight pt-0.5">
                      Review the details and save your bill
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Subtle Wave Decoration */}
              <div className="mt-4 -mx-4 -mb-4 overflow-hidden pointer-events-none opacity-40">
                <svg viewBox="0 0 280 40" fill="none" className="w-full h-10">
                  <path d="M0 25C70 10 140 35 210 20C245 12 265 18 280 22V40H0V25Z" fill="#93C5FD" fillOpacity="0.3" />
                  <path d="M0 30C50 18 120 38 180 26C230 16 260 28 280 32V40H0V30Z" fill="#3B82F6" fillOpacity="0.2" />
                </svg>
              </div>
            </aside>

            {/* ── 2. CENTER PANEL: MAIN PURCHASE WORKSPACE (MAX WIDTH) ── */}
            <main className="flex-1 min-w-0 space-y-4">
              {/* Card A: Supplier & Bill Details */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <h2 className="typo-form-section text-slate-900">
                    Supplier & Bill Details
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Row 1: Supplier / Vendor + Supplier Bill No. */}
                  <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-4">
                    {/* Supplier / Vendor */}
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Supplier / Vendor <span className="text-rose-500">*</span>
                      </label>
                      {selectedSupplier ? (
                        <div className="flex items-center justify-between h-10 px-3 bg-[#F8FAFC] border border-blue-200/80 rounded-xl shadow-2xs">
                          <div className="flex items-center gap-2 min-w-0 pr-2">
                            <svg className="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {selectedSupplier.name}
                              </p>
                              {(selectedSupplier.phone || selectedSupplier.gstin) && (
                                <p className="text-[10px] text-slate-500 tabular-nums truncate">
                                  {selectedSupplier.gstin ? `GST: ${selectedSupplier.gstin}` : selectedSupplier.phone}
                                </p>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPartyId("");
                              setDueDateManuallyEdited(false);
                              setPartySearchTerm("");
                              setShowPartyDropdown(false);
                              setPlaceOfSupply("");
                            }}
                            className="w-6 h-6 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center text-xs shrink-0 cursor-pointer"
                            title="Change supplier"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      ) : (
                        <div className="relative" ref={partyDropdownRef}>
                          <button
                            type="button"
                            onClick={() => setShowPartyDropdown((prev) => !prev)}
                            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-left flex items-center justify-between text-xs font-medium text-slate-500 hover:border-slate-300 focus:outline-none focus:border-[#1677E8] focus:ring-2 focus:ring-[#1677E8]/10 shadow-2xs cursor-pointer"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>Select supplier</span>
                            </div>
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          {showPartyDropdown && (
                            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2 space-y-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="relative flex-1">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={partySearchTerm}
                                    onChange={(e) => setPartySearchTerm(e.target.value)}
                                    placeholder="Search supplier..."
                                    className="w-full h-8.5 pl-8 pr-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1677E8]"
                                  />
                                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                                    <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowPartyDropdown(false);
                                    setIsAddSupplierModalOpen(true);
                                  }}
                                  className="h-8.5 px-2.5 bg-blue-50 text-[#1677E8] hover:bg-blue-100 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer"
                                >
                                  + Add New
                                </button>
                              </div>

                              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                                {filteredSuppliers.length === 0 ? (
                                  <div className="py-4 text-center text-xs text-slate-400">
                                    No suppliers found
                                  </div>
                                ) : (
                                  filteredSuppliers.map((s) => (
                                    <button
                                      key={s.id}
                                      type="button"
                                      onClick={() => handleSupplierChange(s.id)}
                                      className="w-full text-left py-2 px-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between text-xs transition-colors cursor-pointer"
                                    >
                                      <div>
                                        <p className="font-semibold text-slate-800">{s.name}</p>
                                        <p className="text-[10px] text-slate-400">
                                          {s.gstin ? `GST: ${s.gstin}` : s.phone || "No phone"}
                                        </p>
                                      </div>
                                      {s.currentBalance !== undefined && (
                                        <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                                          ₹{Number(s.currentBalance).toLocaleString("en-IN")}
                                        </span>
                                      )}
                                    </button>
                                  ))
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Supplier Bill No. */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          {lang === "gu" ? "સપ્લાયર બિલ નં." : "Supplier Bill No."} <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {lang === "gu" ? "(વેપારીનું બિલ નંબર દાખલ કરો)" : "(Enter vendor bill number)"}
                        </span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </span>
                        <input
                          type="text"
                          value={vendorInvoiceNumber}
                          onChange={(e) => {
                            setVendorInvoiceNumber(e.target.value);
                            setIsDirty(true);
                          }}
                          placeholder="e.g. BILL-9821 or INV/2026/088"
                          className="w-full h-10 pl-9 pr-3 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#1677E8] focus:ring-2 focus:ring-[#1677E8]/10 shadow-2xs font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Purchase Date + Due Date + Place of Supply */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Purchase Date */}
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Purchase Date <span className="text-rose-500">*</span>
                      </label>
                      <CustomDatePicker
                        value={invoiceDate}
                        enforceFinancialYear
                        onChange={(val) => {
                          setInvoiceDate(val);
                          if (!dueDateManuallyEdited && selectedSupplier?.creditDays && selectedSupplier.creditDays > 0) {
                            const computed = computeDueDateFromCreditDays(val, selectedSupplier.creditDays);
                            if (computed) setDueDate(computed);
                          }
                          setIsDirty(true);
                        }}
                        placeholder="DD/MM/YYYY"
                        size="md"
                        triggerClassName="rounded-xl border-slate-200 h-10"
                      />
                    </div>

                    {/* Due Date */}
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Due Date
                      </label>
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex-1 min-w-0">
                          <CustomDatePicker
                            value={dueDate}
                            onChange={(val) => {
                              setDueDate(val);
                              setDueDateManuallyEdited(true);
                              setIsDirty(true);
                            }}
                            placeholder="DD/MM/YYYY"
                            size="md"
                            triggerClassName="rounded-xl border-slate-200 h-10"
                            enforceFinancialYear
                          />
                        </div>
                        {formatDueDaysBadge(invoiceDate, dueDate) && (
                          <span className="shrink-0 px-2.5 h-10 inline-flex items-center rounded-xl bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold tabular-nums whitespace-nowrap">
                            {formatDueDaysBadge(invoiceDate, dueDate)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Place of Supply */}
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Place of Supply
                      </label>
                      <div className="relative">
                        <CustomCombobox
                          value={placeOfSupply}
                          onChange={(val: any) => {
                            setPlaceOfSupply(val);
                            setIsDirty(true);
                          }}
                          options={Object.entries(INDIAN_STATES).map(([code, st]) => ({
                            value: code,
                            label: `${st.name} (${code})`,
                          }))}
                          placeholder="Select State..."
                          triggerClassName="rounded-xl border-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card B: Items & Services */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <h2 className="typo-form-section text-slate-900">
                      Items & Services
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* + Add Item dropdown */}
                    <div className="relative" ref={addItemMenuRef}>
                      <button
                        type="button"
                        onClick={() => setShowAddItemMenu((prev) => !prev)}
                        className="h-8 px-3.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>+ Add Item</span>
                        <svg className="w-3 h-3 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {showAddItemMenu && (
                        <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 space-y-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddItemsCatalogOpen(true);
                              setShowAddItemMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                          >
                            <Package className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={1.75} />
                            <span>Pick from Catalog</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddItemModalOpen(true);
                              setShowAddItemMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" strokeWidth={1.75} />
                            <span>Create New Item</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleAddRow();
                              setShowAddItemMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={1.75} />
                            <span>Add Blank Line Row</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="border border-slate-200/80 rounded-xl overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left border-collapse min-w-[880px]">
                    <thead className="bg-[#FAFBFD] border-b border-slate-200 text-slate-600 typo-table-th uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-2 text-center w-10">#</th>
                        <th className="py-2.5 px-3 min-w-[280px]">Item / Description</th>
                        <th className="py-2.5 px-2 text-center w-24">HSN/SAC</th>
                        <th className="py-2.5 px-2 text-center w-24">Qty</th>
                        <th className="py-2.5 px-2 text-right w-36">Rate (₹)</th>
                        <th className="py-2.5 px-2 text-center w-24">Discount</th>
                        <th className="py-2.5 px-2 text-center w-28">Tax (%)</th>
                        <th className="py-2.5 px-3 text-right w-36">Amount (₹)</th>
                        <th className="py-2.5 px-2 text-center w-12">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row, idx) => {
                        const qty = Number(row.quantity) || 0;
                        const rate = Number(row.unitPrice) || 0;
                        const gross = qty * rate;
                        const disc = Number(row.discountValue) || 0;
                        const discVal = row.discountType === "₹" ? disc : (gross * disc) / 100;
                        const taxable = Math.max(0, gross - discVal);
                        const taxRate = Number(row.taxRate) || 0;
                        const taxAmt = (taxable * taxRate) / 100;
                        const lineTot = taxable + taxAmt;

                        return (
                          <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2.5 px-2 text-center text-slate-400 tabular-nums font-medium text-xs">
                              {idx + 1}
                            </td>

                            {/* Item / Description */}
                            <td className="py-2.5 px-3 min-w-[280px]">
                              <div className="space-y-1">
                                <CustomCombobox
                                  value={row.itemId}
                                  onChange={(val: any) => {
                                    if (val === "__create_new__") {
                                      setActiveItemRowIdx(idx);
                                      setIsAddItemModalOpen(true);
                                    } else {
                                      const picked = items.find((it) => it.id === val);
                                      if (picked) itemsDropdown.pinItem(picked);
                                      handleItemSelect(idx, val);
                                    }
                                  }}
                                  onSearch={itemsDropdown.onSearch}
                                  onLoadMore={itemsDropdown.onLoadMore}
                                  hasMore={itemsDropdown.hasMore}
                                  isLoadingMore={itemsDropdown.isLoadingMore}
                                  isLoading={itemsDropdown.isLoading}
                                  disableClientFilter
                                  options={[
                                    {
                                      value: "__create_new__",
                                      label: lang === "gu" ? "+ નવી આઇટમ બનાવો (Create New Item)..." : "+ Create New Item...",
                                    },
                                    ...(row.itemName && !items.some((i) => i.id === row.itemId)
                                      ? [{ value: row.itemId || "", label: row.itemName }]
                                      : []),
                                    ...items.map((it) => ({
                                      value: it.id,
                                      label: it.name,
                                      sublabel: (it as any).itemCode ? `Code: ${(it as any).itemCode}` : undefined,
                                    })),
                                  ]}
                                  placeholder="Select item..."
                                  size="sm"
                                  triggerClassName="rounded-xl border-slate-200"
                                />
                                {row.itemId === "" && row.itemName && (
                                  <input
                                    type="text"
                                    value={row.itemName}
                                    onChange={(e) => handleRowChange(idx, "itemName", e.target.value)}
                                    placeholder="Item name / description"
                                    className="w-full text-xs h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:border-[#1677E8]"
                                  />
                                )}
                              </div>
                            </td>

                            {/* HSN/SAC */}
                            <td className="py-2.5 px-2 w-24">
                              <input
                                type="text"
                                value={row.hsnCode}
                                onChange={(e) => handleRowChange(idx, "hsnCode", e.target.value)}
                                className="w-full text-xs h-9 px-2 text-center tabular-nums bg-white border border-slate-200 rounded-xl text-slate-700 focus:border-[#1677E8] focus:outline-none shadow-2xs"
                                placeholder="1001"
                              />
                            </td>

                            {/* Qty */}
                            <td className="py-2.5 px-2 w-24">
                              <CleanNumberInput
                                value={row.quantity}
                                onChange={(val) => handleRowChange(idx, "quantity", val)}
                                placeholder="1"
                                className="w-full text-xs h-9 px-2 text-center tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#1677E8] focus:outline-none shadow-2xs"
                              />
                            </td>

                            {/* Rate (₹) */}
                            <td className="py-2.5 px-2 w-36">
                              <CleanNumberInput
                                value={row.unitPrice}
                                onChange={(val) => handleRowChange(idx, "unitPrice", val)}
                                placeholder="0.00"
                                prefix={<span className="text-xs text-slate-400 font-medium mr-1">₹</span>}
                                className="w-full text-xs text-right tabular-nums font-semibold bg-transparent"
                                containerClassName="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
                              />
                            </td>

                            {/* Discount */}
                            <td className="py-2.5 px-2 w-24">
                              <CleanNumberInput
                                value={row.discountValue}
                                onChange={(val) => handleRowChange(idx, "discountValue", val)}
                                placeholder="0"
                                suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                                className="w-full text-xs text-right tabular-nums bg-transparent"
                                containerClassName="w-full h-9 px-2 bg-white border border-slate-200 rounded-xl shadow-2xs"
                              />
                            </td>

                            {/* Tax (%) */}
                            <td className="py-2.5 px-2 w-28">
                              <CleanNumberInput
                                value={row.taxRate}
                                onChange={(val) => handleRowChange(idx, "taxRate", val)}
                                placeholder="0"
                                suffix={<span className="text-[10px] text-slate-400 font-bold ml-1">%</span>}
                                className="w-full text-xs text-right tabular-nums font-semibold bg-transparent"
                                containerClassName="w-full h-9 px-2 bg-white border border-slate-200 rounded-xl shadow-2xs"
                              />
                            </td>

                            {/* Amount (₹) */}
                            <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900 text-xs whitespace-nowrap w-36">
                              ₹ {lineTot.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>

                            {/* Action */}
                            <td className="py-2.5 px-2 text-center w-12">
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(idx)}
                                className="w-7 h-7 mx-auto rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                title="Delete row"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>+ Add More Item</span>
                  </button>

                  <div className="flex items-center gap-6 text-xs text-slate-600">
                    <div>
                      <span>Total Qty: </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {totals.totalQuantity}
                      </span>
                    </div>
                    <div>
                      <span>Items Total: </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatInr(totals.totalTaxable + totals.totalTax)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Bottom Section: Additional Details & Purchase Summary / Payment ── */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column (7 cols): Additional Details (Notes, Terms, Info, Attachments) */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Card C: Additional Details (Tabs) */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
                    {/* Horizontal Tabs */}
                    <div className="flex items-center gap-6 border-b border-slate-200/80 overflow-x-auto">
                      <button
                        type="button"
                        onClick={() => setActiveDetailsTab("notes")}
                        className={`pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${activeDetailsTab === "notes"
                          ? "text-[#1677E8] border-b-2 border-[#1677E8]"
                          : "text-slate-500 hover:text-slate-700"
                          }`}
                      >
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Notes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDetailsTab("terms")}
                        className={`pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${activeDetailsTab === "terms"
                          ? "text-[#1677E8] border-b-2 border-[#1677E8]"
                          : "text-slate-500 hover:text-slate-700"
                          }`}
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Terms & Conditions</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDetailsTab("info")}
                        className={`pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${activeDetailsTab === "info"
                          ? "text-[#1677E8] border-b-2 border-[#1677E8]"
                          : "text-slate-500 hover:text-slate-700"
                          }`}
                      >
                        <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Additional Information</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDetailsTab("attachments")}
                        className={`pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${activeDetailsTab === "attachments"
                          ? "text-[#1677E8] border-b-2 border-[#1677E8]"
                          : "text-slate-500 hover:text-slate-700"
                          }`}
                      >
                        <Paperclip className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Attachments ({attachments.length})</span>
                      </button>
                    </div>

                    {/* Tab Body */}
                    {activeDetailsTab === "notes" && (
                      <div className="pt-2">
                        <textarea
                          value={notes}
                          onChange={(e) => {
                            setIsDirty(true);
                            setNotes(e.target.value);
                          }}
                          placeholder="Enter notes for supplier..."
                          rows={4}
                          className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:border-[#1677E8] focus:outline-none focus:ring-2 focus:ring-[#1677E8]/10 text-slate-800 placeholder:text-slate-400 resize-y"
                        />
                      </div>
                    )}

                    {activeDetailsTab === "terms" && (
                      <div className="pt-2">
                        <textarea
                          value={terms}
                          onChange={(e) => {
                            setIsDirty(true);
                            setTerms(e.target.value);
                          }}
                          placeholder="Enter terms and conditions..."
                          rows={4}
                          className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:border-[#1677E8] focus:outline-none focus:ring-2 focus:ring-[#1677E8]/10 text-slate-800 placeholder:text-slate-400 resize-y"
                        />
                      </div>
                    )}

                    {activeDetailsTab === "info" && (
                      <>
                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            Transport Mode
                          </label>
                          <CustomSelect
                            size="sm"
                            value={transportMode}
                            onChange={(val: any) => setTransportMode(val)}
                            options={[
                              { value: "Road", label: "Road" },
                              { value: "Rail", label: "Rail" },
                              { value: "Air", label: "Air" },
                              { value: "Ship", label: "Ship" },
                            ]}
                            triggerClassName="rounded-xl border-slate-200"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            {transportMode === "Rail"
                              ? "RR / Wagon No."
                              : transportMode === "Air"
                              ? "Airway Bill (AWB) No."
                              : transportMode === "Ship"
                              ? "B/L / Vessel No."
                              : "Vehicle Number"}
                          </label>
                          <input
                            type="text"
                            maxLength={transportMode === "Road" ? 15 : 20}
                            value={vehicleNo}
                            onChange={(e) => {
                              const pattern = transportMode === "Road" ? /[^A-Z0-9-\s]/g : /[^A-Z0-9-\/\s]/g;
                              setVehicleNo(e.target.value.toUpperCase().replace(pattern, ""));
                            }}
                            placeholder={
                              transportMode === "Rail"
                                ? "e.g. RR-2120001234"
                                : transportMode === "Air"
                                ? "e.g. 176-12345678"
                                : transportMode === "Ship"
                                ? "e.g. BOL-9876543"
                                : "GJ-01-AB-1234"
                            }
                            className={`w-full h-9 px-2 text-xs bg-white border rounded-xl text-slate-800 focus:outline-none uppercase ${
                              vehicleNo.trim() &&
                              !(
                                transportMode === "Road"
                                  ? /^(?:[A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{0,3}[-\s]?\d{4}|\d{2}[-\s]?BH[-\s]?\d{4}[-\s]?[A-Z]{1,2})$/
                                  : transportMode === "Air"
                                  ? /^[A-Z0-9][A-Z0-9-\/\s]{5,19}$/
                                  : /^[A-Z0-9][A-Z0-9-\/\s]{3,19}$/
                              ).test(vehicleNo.trim().toUpperCase())
                                ? "border-rose-400 focus:border-rose-500"
                                : "border-slate-200 focus:border-[#1677E8]"
                            }`}
                          />
                          {vehicleNo.trim() &&
                            !(
                              transportMode === "Road"
                                ? /^(?:[A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{0,3}[-\s]?\d{4}|\d{2}[-\s]?BH[-\s]?\d{4}[-\s]?[A-Z]{1,2})$/
                                : transportMode === "Air"
                                ? /^[A-Z0-9][A-Z0-9-\/\s]{5,19}$/
                                : /^[A-Z0-9][A-Z0-9-\/\s]{3,19}$/
                            ).test(vehicleNo.trim().toUpperCase()) && (
                              <p className="text-[10px] text-rose-600 mt-0.5 font-medium">
                                {transportMode === "Road"
                                  ? "Invalid vehicle no. (e.g. GJ-01-AB-1234)"
                                  : `Invalid ${transportMode} reference number`}
                              </p>
                            )}
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            E-Way Bill No.
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={12}
                            value={ewayBillNo}
                            onChange={(e) => setEwayBillNo(e.target.value.replace(/\D/g, "").slice(0, 12))}
                            placeholder="12-digit E-Way Bill No."
                            className={`w-full h-9 px-2 text-xs bg-white border rounded-xl text-slate-800 focus:outline-none ${
                              ewayBillNo.trim() && !/^\d{12}$/.test(ewayBillNo.trim())
                                ? "border-rose-400 focus:border-rose-500"
                                : "border-slate-200 focus:border-[#1677E8]"
                            }`}
                          />
                          {ewayBillNo.trim() && !/^\d{12}$/.test(ewayBillNo.trim()) && (
                            <p className="text-[10px] text-rose-600 mt-0.5 font-medium">E-Way Bill No. must be 12 digits</p>
                          )}
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            MRN No. (Material Receipt)
                          </label>
                          <input
                            type="text"
                            value={mrnNumber}
                            onChange={(e) => setMrnNumber(e.target.value)}
                            placeholder="e.g. MRN/26-27/001"
                            className="w-full h-9 px-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#1677E8]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            Dispatch Date
                          </label>
                          <CustomDatePicker
                            size="sm"
                            value={dispatchDate}
                            onChange={(val) => setDispatchDate(val)}
                            placeholder="DD/MM/YYYY"
                            triggerClassName="rounded-xl border-slate-200 h-9"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            Freight
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-2.5 text-xs text-slate-400 font-bold pointer-events-none">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={additionalChargeAmount === 0 || additionalChargeAmount === "" ? "" : additionalChargeAmount}
                              onChange={(e) => {
                                const v = e.target.value === "" ? "" : Math.max(0, Number(e.target.value) || 0);
                                setAdditionalChargeAmount(v);
                                if (v !== "") setShowAdditionalCharges(true);
                              }}
                              placeholder="0.00"
                              className="w-full h-9 pl-6 pr-2 text-xs text-right tabular-nums font-semibold bg-white border border-slate-200 rounded-xl text-slate-800 focus:border-[#1677E8] focus:outline-none shadow-2xs"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            Other Charges
                          </label>
                          <input
                            type="text"
                            value={otherChargeName}
                            onChange={(e) => setOtherChargeName(e.target.value)}
                            placeholder="e.g. Packing / Loading"
                            className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 focus:border-[#1677E8] focus:outline-none shadow-2xs"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
                            Other Charge Amount
                          </label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold pointer-events-none">
                              ₹
                            </span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={otherChargeAmount === 0 || otherChargeAmount === "" ? "" : otherChargeAmount}
                              onChange={(e) =>
                                setOtherChargeAmount(
                                  e.target.value === "" ? "" : Math.max(0, Number(e.target.value) || 0)
                                )
                              }
                              placeholder="0.00"
                              className="w-full h-9 pl-6 pr-2 text-xs text-right tabular-nums font-semibold bg-white border border-slate-200 rounded-xl text-slate-800 focus:border-[#1677E8] focus:outline-none shadow-2xs"
                            />
                          </div>
                        </div>
                      </div>
                      <AdditionalChargeRows
                        charges={categorizedAdditionalCharges}
                        categories={DEFAULT_EXPENSE_CATEGORIES}
                        onAdd={() => {
                          setCategorizedAdditionalCharges((previous) => [
                            ...previous,
                            { id: `purchase-charge-${Date.now()}-${previous.length}`, name: "", amount: "" },
                          ]);
                        }}
                        onUpdate={(id, patch) => {
                          setCategorizedAdditionalCharges((previous) =>
                            previous.map((charge) => charge.id === id ? { ...charge, ...patch } : charge),
                          );
                        }}
                        onRemove={(id) => {
                          setCategorizedAdditionalCharges((previous) => previous.filter((charge) => charge.id !== id));
                        }}
                      />
                      </>
                    )}

                    {activeDetailsTab === "attachments" && (
                      <div className="pt-2 space-y-3">
                        <div
                          onClick={() => attachmentInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-200 hover:border-[#1677E8] rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-blue-50/20"
                        >
                          <input
                            ref={attachmentInputRef}
                            type="file"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files) {
                                const files = Array.from(e.target.files).map((f) => ({
                                  id: Math.random().toString(36).substring(2, 9),
                                  name: f.name,
                                  size: (f.size / (1024 * 1024)).toFixed(2) + " MB",
                                  file: f,
                                }));
                                setAttachments((prev) => [...prev, ...files]);
                              }
                            }}
                          />
                          <p className="text-xs text-slate-600">
                            Click or drop files here to attach supporting documents (PO, Delivery Challan, etc.)
                          </p>
                        </div>

                        {attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {attachments.map((att) => (
                              <div
                                key={att.id}
                                className="flex items-center gap-2 py-1.5 px-3 bg-slate-100 border border-slate-200 rounded-lg text-xs"
                              >
                                <span className="font-medium text-slate-800">{att.name}</span>
                                <span className="text-[10px] text-slate-500">({att.size})</span>
                                <button
                                  type="button"
                                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                                  className="text-slate-400 hover:text-rose-600 ml-1 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column (5 cols): Purchase Summary & Payment Details */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Purchase Summary Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <h3 className="typo-form-section text-slate-900">Purchase Summary</h3>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Items Subtotal</span>
                        <span className="font-semibold tabular-nums text-slate-800">
                          {formatInr(totals.totalDiscount > 0 ? totals.grossSubtotal : totals.totalTaxable)}
                        </span>
                      </div>

                      {totals.totalDiscount > 0 && (
                        <div className="flex items-center justify-between text-emerald-600">
                          <span>Discount</span>
                          <span className="font-semibold tabular-nums">
                            - {formatInr(totals.totalDiscount)}
                          </span>
                        </div>
                      )}

                      {totals.additionalChargeAmount > 0 && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Freight</span>
                          <span className="font-semibold tabular-nums text-slate-800">
                            {formatInr(totals.additionalChargeAmount)}
                          </span>
                        </div>
                      )}

                      {totals.otherChargeAmount > 0 && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>{otherChargeName.trim() || "Other Charges"}</span>
                          <span className="font-semibold tabular-nums text-slate-800">
                            {formatInr(totals.otherChargeAmount)}
                          </span>
                        </div>
                      )}

                      {categorizedAdditionalCharges
                        .filter((charge) => Number(charge.amount) > 0)
                        .map((charge) => (
                          <div key={charge.id} className="flex items-center justify-between text-slate-600">
                            <span>{charge.name.trim() || "Additional Charge"}</span>
                            <span className="font-semibold tabular-nums text-slate-800">
                              {formatInr(Number(charge.amount))}
                            </span>
                          </div>
                        ))}

                      {!isInterState ? (
                        <>
                          {totals.totalCgst > 0 && (
                            <div className="flex items-center justify-between text-slate-600">
                              <span>CGST</span>
                              <span className="font-semibold tabular-nums text-slate-800">
                                {formatInr(totals.totalCgst)}
                              </span>
                            </div>
                          )}
                          {totals.totalSgst > 0 && (
                            <div className="flex items-center justify-between text-slate-600">
                              <span>SGST</span>
                              <span className="font-semibold tabular-nums text-slate-800">
                                {formatInr(totals.totalSgst)}
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        totals.totalIgst > 0 && (
                          <div className="flex items-center justify-between text-slate-600">
                            <span>IGST</span>
                            <span className="font-semibold tabular-nums text-slate-800">
                              {formatInr(totals.totalIgst)}
                            </span>
                          </div>
                        )
                      )}

                      {totals.roundOff !== 0 && (
                        <div className="flex items-center justify-between text-slate-500 text-[11px]">
                          <span>Round Off</span>
                          <span className="tabular-nums">
                            {totals.roundOff > 0 ? `+${totals.roundOff.toFixed(2)}` : totals.roundOff.toFixed(2)}
                          </span>
                        </div>
                      )}

                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                        <span className="typo-card-heading text-slate-900">Grand Total</span>
                        <span className="text-xl font-bold text-slate-900 tabular-nums">
                          {formatInr(totals.grandTotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <h3 className="text-sm font-bold text-slate-900">Payment Details</h3>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Amount Paid
                      </label>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="relative flex-1 min-w-0">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs pointer-events-none">
                            ₹
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={
                              paymentStatus === "PAID_FULL"
                                ? (totals.grandTotal > 0 ? totals.grandTotal : "")
                                : (paidAmount === 0 || paidAmount === "" ? "" : paidAmount)
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "" || val === "0") {
                                setPaidAmount("");
                                setPaymentStatus("UNPAID_CREDIT");
                              } else {
                                const num = Number(val);
                                setPaidAmount(num);
                                if (totals.grandTotal > 0 && num >= totals.grandTotal) {
                                  setPaymentStatus("PAID_FULL");
                                } else {
                                  setPaymentStatus("PARTIAL_PAID");
                                }
                              }
                            }}
                            placeholder="0.00"
                            className="w-full h-10 pl-7 pr-3 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#1677E8] focus:ring-2 focus:ring-[#1677E8]/10 shadow-2xs tabular-nums"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentStatus("PAID_FULL");
                            setPaidAmount(totals.grandTotal);
                          }}
                          className="h-10 px-3.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-xs font-bold shadow-xs whitespace-nowrap transition-colors cursor-pointer shrink-0"
                        >
                          Paid In Full
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Payment Mode
                      </label>
                      <CustomSelect
                        value={paymentMode}
                        onChange={(val: any) => {
                          setPaymentMode(val);
                          if (val === "BANK_TRANSFER" && paymentStatus === "UNPAID_CREDIT") {
                            setPaymentStatus("PAID_FULL");
                            setPaidAmount(totals.grandTotal);
                          }
                          const activeAccounts = cashBankAccounts.filter((a: any) => a.isActive !== false);
                          if (activeAccounts.length > 0) {
                            if (val === "CASH") {
                              const cashAcc = activeAccounts.find((a: any) => a.isCashLedger || /cash/i.test(a.name || ""));
                              if (cashAcc) setPayAccountId(cashAcc.id);
                            } else {
                              const bankAcc = activeAccounts.find((a: any) => a.isBankLedger || (/bank|upi/i.test(a.name || "") && !a.isCashLedger));
                              if (bankAcc) setPayAccountId(bankAcc.id);
                            }
                          }
                        }}
                        options={STANDARD_PAYMENT_MODES}
                        triggerClassName="rounded-xl border-slate-200"
                      />
                    </div>

                    {(() => {
                      const activeCashBank = cashBankAccounts.filter((a: any) => a.isActive !== false);
                      const modeAccounts =
                        paymentMode === "CASH"
                          ? activeCashBank.filter((a: any) => a.isCashLedger || /cash/i.test(a.name || ""))
                          : activeCashBank.filter(
                              (a: any) =>
                                a.isBankLedger ||
                                (/bank|upi/i.test(a.name || "") && !a.isCashLedger)
                            );
                      const availableAccounts = modeAccounts.length > 0 ? modeAccounts : activeCashBank;
                      const showBankPicker =
                        availableAccounts.length > 0 &&
                        (paymentMode !== "CASH" || effectivePaidAmount > 0);
                      return (
                        <>
                          {paymentMode === "CHEQUE" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-blue-100 bg-blue-50/40 p-3">
                              <div>
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  Cheque Number
                                </label>
                                <input
                                  type="text"
                                  value={chequeNumber}
                                  onChange={(e) => setChequeNumber(e.target.value)}
                                  placeholder="e.g. 123456"
                                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-[#1677E8] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  Cheque Date
                                </label>
                                <CustomDatePicker
                                  value={chequeDate}
                                  onChange={(val) => setChequeDate(val)}
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  Bank Name
                                </label>
                                <input
                                  type="text"
                                  value={chequeBankName}
                                  onChange={(e) => setChequeBankName(e.target.value)}
                                  placeholder="e.g. HDFC / SBI"
                                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-[#1677E8] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {paymentMode === "BANK_TRANSFER" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3">
                              <div>
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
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
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  UTR / Ref No.
                                </label>
                                <input
                                  type="text"
                                  value={payReference}
                                  onChange={(e) => setPayReference(e.target.value)}
                                  placeholder="e.g. UTR1234567890"
                                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-[#1677E8] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {paymentMode === "UPI" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                              <div>
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  UPI Transaction / Ref ID
                                </label>
                                <input
                                  type="text"
                                  value={payReference}
                                  onChange={(e) => setPayReference(e.target.value)}
                                  placeholder="e.g. 432198765432"
                                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-[#1677E8] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                                  Payee UPI ID (VPA)
                                </label>
                                <input
                                  type="text"
                                  value={upiVpa}
                                  onChange={(e) => setUpiVpa(e.target.value)}
                                  placeholder="e.g. vendor@okicici"
                                  className="w-full h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:border-[#1677E8] focus:outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {showBankPicker && (
                            <div>
                              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                                {paymentMode === "CASH" ? "Paid From Account" : "Pay From Bank"}
                              </label>
                              <CustomSelect
                                value={
                                  availableAccounts.some((a: any) => a.id === payAccountId)
                                    ? payAccountId
                                    : availableAccounts[0]?.id
                                }
                                onChange={(val: any) => setPayAccountId(val)}
                                options={availableAccounts.map((acc: any) => ({
                                  value: acc.id,
                                  label: acc.name,
                                }))}
                                triggerClassName="rounded-xl border-slate-200"
                              />
                            </div>
                          )}
                        </>
                      );
                    })()}

                    <div className="py-2.5 px-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-[#1677E8] flex items-center justify-center gap-1.5 text-xs font-bold shadow-2xs">
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Balance Due: {formatInr(balanceDue)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </main>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          STICKY FULL-WIDTH ACTION FOOTER
         ───────────────────────────────────────────────────────────── */}
      {activeMode !== "PREVIEW" && (
        <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-3 sm:px-6 py-2.5 z-40 shadow-lg">
          <div className="w-full max-w-[1680px] 2xl:max-w-[1760px] mx-auto flex items-center justify-between gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-slate-700">
                Ready to save a purchase bill
              </span>
            </div>

            <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => router.push("/purchases")}
                className="h-9 px-3 sm:px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer whitespace-nowrap flex-1 sm:flex-none inline-flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit(true)}
                className="h-9 px-3 sm:px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap flex-1 sm:flex-none inline-flex items-center justify-center"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit(false)}
                className="h-9 px-3.5 sm:px-5 bg-[#1677E8] hover:bg-[#1268D3] active:bg-[#0E5BB5] text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap flex-[1.3] sm:flex-none inline-flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                <span>Save Purchase Bill</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODALS: SCANNER, ZOOM, NEW SUPPLIER, NEW ITEM, SETTINGS, PHONE
         ───────────────────────────────────────────────────────────── */}
      {zoomPreviewModal && uploadedDocUrl && (
        <Modal
          isOpen={zoomPreviewModal}
          onClose={() => setZoomPreviewModal(false)}
          title={uploadedDocName || "Scanned Document Preview"}
          maxWidth="5xl"
        >
          <div className="max-h-[85vh] overflow-auto flex items-center justify-center p-2">
            {uploadedDocType === "application/pdf" ||
            uploadedDocName?.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={`${uploadedDocUrl}#navpanes=0&view=FitH`}
                title={uploadedDocName || "Document Preview"}
                className="w-full h-[80vh] rounded-lg border border-slate-200 bg-slate-50"
              />
            ) : (
              <img src={uploadedDocUrl} alt="Document" className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-md" />
            )}
          </div>
        </Modal>
      )}

      {isScannerModalOpen && (
        <BillScannerModal
          isOpen={isScannerModalOpen}
          onClose={() => {
            setIsScannerModalOpen(false);
            setScannerInitialRecord(null);
          }}
          lang={lang}
          parties={suppliers}
          itemsList={items}
          warehouses={warehouses}
          initialScanRecord={scannerInitialRecord}
          initialPreviewUrl={scannerInitialRecord ? uploadedDocUrl : null}
          onSuccess={(saved) => {
            if (saved?.id) router.push(`/purchases/${saved.id}?created=true`);
          }}
          onTransferToForm={(scannedData) => {
            handleTransferFromScanner(scannedData);
            setIsScannerModalOpen(false);
            setScannerInitialRecord(null);
          }}
        />
      )}

      {isAddSupplierModalOpen && (
        <Modal
          isOpen={isAddSupplierModalOpen}
          onClose={() => setIsAddSupplierModalOpen(false)}
          title={lang === "gu" ? "નવો વેપારી બનાવો (Create Supplier)" : "Create Supplier Party"}
        >
          <form onSubmit={handleSaveNewSupplier} className="space-y-3.5 text-xs">
            {supplierError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
                {supplierError}
              </div>
            )}
            <div>
              <label className="block font-medium text-slate-700 mb-1">Party Name *</label>
              <input
                type="text"
                required
                value={newSupplierName}
                onChange={(e) => setNewSupplierName(e.target.value)}
                placeholder="e.g. Anand Enterprises Pvt Ltd"
                className="w-full p-2 border border-slate-300 rounded-lg font-normal text-[13px] font-normal h-10"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newSupplierPhone}
                  onChange={(e) => setNewSupplierPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full p-2 border border-slate-300 rounded-lg tabular-nums text-[13px] font-normal h-10"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  value={newSupplierGstin}
                  onChange={(e) => setNewSupplierGstin(e.target.value)}
                  placeholder="24AAAAA0000A1Z5"
                  className="w-full p-2 border border-slate-300 rounded-lg tabular-nums text-[13px] font-normal h-10"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">State *</label>
              <CustomCombobox
                value={newSupplierStateCode}
                onChange={(val: any) => setNewSupplierStateCode(val)}
                options={Object.entries(INDIAN_STATES).map(([code, obj]) => ({
                  value: code,
                  label: `${code} - ${obj.name}`,
                }))}
                placeholder="Select state..."
                triggerClassName="rounded-lg border-slate-300"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Billing Address</label>
              <input
                type="text"
                value={newSupplierAddress}
                onChange={(e) => setNewSupplierAddress(e.target.value)}
                placeholder="Street address..."
                className="w-full p-2 border border-slate-300 rounded-lg text-[13px] font-normal h-10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsAddSupplierModalOpen(false)}
                className="h-9 px-3 border rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingSupplier}
                className="h-9 px-3.5 bg-[#0F172A] text-white font-medium rounded-lg"
              >
                {isSavingSupplier ? "Saving..." : "Save Supplier"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showPhoneUploadModal && (
        <Modal
          isOpen={showPhoneUploadModal}
          onClose={() => setShowPhoneUploadModal(false)}
          title="Upload Invoice using Phone"
        >
          <div className="p-4 text-center space-y-4">
            <div className="w-48 h-48 bg-white border border-slate-300 rounded-xl mx-auto flex items-center justify-center p-2 shadow-xs">
              <InvoiceQrCode
                value={typeof window !== "undefined" ? `${window.location.origin}/purchases/new?scan=true` : "/purchases/new?scan=true"}
                size={170}
                showTooltip={false}
              />
            </div>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Scan this QR code with your phone camera to capture bill photos directly into this purchase invoice draft!
            </p>
            <button
              type="button"
              onClick={() => setShowPhoneUploadModal(false)}
              className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[13px] font-medium"
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {showBarcodeScannerModal && (
        <Modal
          isOpen={showBarcodeScannerModal}
          onClose={() => setShowBarcodeScannerModal(false)}
          title="Scan Item Barcode"
        >
          <div className="p-4 space-y-3">
            <p className="text-xs text-slate-600">
              Scan or enter item barcode / SKU to instantly append to the invoice table:
            </p>
            <input
              type="text"
              autoFocus
              value={barcodeInputValue}
              onChange={(e) => setBarcodeInputValue(e.target.value)}
              placeholder="e.g. 890123456789"
              className="w-full p-2 border border-slate-300 rounded-lg text-[13px] tabular-nums font-normal h-10"
              onKeyDown={(e) => {
                if (e.key === "Enter" && barcodeInputValue.trim()) {
                  const matched = items.find(
                    (i) => i.sku === barcodeInputValue.trim() || i.hsnCode === barcodeInputValue.trim()
                  );
                  if (matched) {
                    setRows((prev) => [
                      ...prev,
                      {
                        itemId: matched.id,
                        itemName: matched.name,
                        description: "",
                        hsnCode: matched.hsnCode,
                        mrp: matched.retailPrice ?? 0,
                        unit: matched.primaryUom?.symbol || (matched as any).unit || "PCS",
                        quantity: 1,
                        freeQuantity: 0,
                        showFreeQty: false,
                        unitPrice: matched.purchasePrice ?? 100,
                        discountValue: 0,
                        discountType: "%",
                        taxRate: matched.taxRate ?? 18,
                      },
                    ]);
                    setShowBarcodeScannerModal(false);
                    setBarcodeInputValue("");
                  } else {
                    alert("Barcode item not found in catalog.");
                  }
                }
              }}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBarcodeScannerModal(false)}
                className="h-9 px-3 border rounded-lg text-[13px] font-medium text-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Quick Settings Modal */}
      {isQuickSettingsOpen && (
        <QuickSettingsModal
          isOpen={isQuickSettingsOpen}
          onClose={() => setIsQuickSettingsOpen(false)}
          settings={quickSettings}
          initialTab={quickSettingsTab}
          voucherType="purchase"
          voucherTitle={lang === "gu" ? "ખરીદી બિલ વિગતો (Purchase Details)" : "Purchase Invoice Details"}
          storageKey={purchaseStorageKey}
          onSave={handleSaveQuickSettings}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in text-xs font-semibold">
          <Check className="w-4 h-4 text-white shrink-0" strokeWidth={2} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {isShortcutsOpen && (
        <ShortcutsModal
          isOpen={isShortcutsOpen}
          onClose={() => setIsShortcutsOpen(false)}
        />
      )}

      {/* Add Items to Bill Catalog Modal */}
      {isAddItemsCatalogOpen && (
        <AddItemsModal
          isOpen={isAddItemsCatalogOpen}
          enforceStockLimit={false}
          onClose={() => setIsAddItemsCatalogOpen(false)}
          items={items.map((it) => ({
            id: it.id,
            name: it.name,
            hsnCode: it.hsnCode,
            category:
              (it as any).category?.name ||
              (typeof (it as any).category === "string" ? (it as any).category : undefined) ||
              categories.find((c) => c.id === (it as any).categoryId)?.name,
            taxRate: it.taxRate,
            retailPrice: it.retailPrice ?? it.purchasePrice ?? 0,
            purchasePrice: Number((it as any).purchaseRate ?? it.purchasePrice ?? it.retailPrice ?? 0),
            stockQuantity: Number((it as any).currentStock ?? it.stockQuantity ?? 0),
            unit: it.primaryUom?.symbol || (it as any).unit || "PCS",
          }))}
          onAddSelectedItems={(selectedList) => {
            setRows((prev) => {
              const cleanRows = prev.filter((r) => r.itemId || r.itemName);
              const newRows: PurchaseRow[] = selectedList.map((sel) => ({
                itemId: sel.item.id,
                itemName: sel.item.name,
                description: "",
                hsnCode: sel.item.hsnCode || "",
                mrp: sel.item.retailPrice ?? "",
                unit: sel.item.unit || "PCS",
                quantity: sel.quantity,
                freeQuantity: "",
                showFreeQty: false,
                unitPrice: sel.unitPrice,
                discountValue: "",
                discountType: "%",
                taxRate: sel.item.taxRate ?? 18,
              }));
              return [...cleanRows, ...newRows];
            });
            setIsAddItemsCatalogOpen(false);
          }}
          onCreateNewItem={() => {
            setIsAddItemsCatalogOpen(false);
            setIsAddItemModalOpen(true);
          }}
        />
      )}

      {/* Create Item Step Modal */}
      {isAddItemModalOpen && (
        <ItemStepModal
          isOpen={isAddItemModalOpen}
          onClose={() => {
            setIsAddItemModalOpen(false);
            setActiveItemRowIdx(null);
          }}
          onSubmit={handleCreateItemStep}
          initialData={
            activeItemRowIdx !== null && rows[activeItemRowIdx]
              ? {
                name: rows[activeItemRowIdx].itemName || "",
                purchaseRate: rows[activeItemRowIdx].unitPrice || "",
                retailPrice: rows[activeItemRowIdx].unitPrice || "",
                taxRate: rows[activeItemRowIdx].taxRate || 18,
                hsnCode: rows[activeItemRowIdx].hsnCode || "1001",
              }
              : undefined
          }
          units={units}
          categories={categories}
          warehouses={warehouses}
          parties={suppliers as any}
          companyName={companyProfile?.tradeName || companyProfile?.legalName || currentCompany?.tradeName || "myownbillbook"}
          lang={lang}
          onAddCategory={handleAddNewCategory}
        />
      )}

      {/* Edit Party Modal */}
      {isEditSupplierModalOpen && selectedSupplier && (
        <Modal
          isOpen={isEditSupplierModalOpen}
          onClose={() => setIsEditSupplierModalOpen(false)}
          title="Edit Supplier Details"
        >
          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Party Name</label>
              <input
                type="text"
                value={selectedSupplier.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setSuppliers((prev) =>
                    prev.map((s) => (s.id === selectedSupplier.id ? { ...s, name: val } : s))
                  );
                }}
                className="w-full p-2 border border-slate-300 rounded-lg font-normal text-[13px] font-normal h-10"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={selectedSupplier.phone || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSuppliers((prev) =>
                      prev.map((s) => (s.id === selectedSupplier.id ? { ...s, phone: val } : s))
                    );
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg tabular-nums text-[13px] font-normal h-10"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  value={selectedSupplier.gstin || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSuppliers((prev) =>
                      prev.map((s) => (s.id === selectedSupplier.id ? { ...s, gstin: val } : s))
                    );
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg tabular-nums uppercase text-[13px] font-normal h-10"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Billing Address</label>
              <input
                type="text"
                value={selectedSupplier.billingAddress?.line1 || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setSuppliers((prev) =>
                    prev.map((s) =>
                      s.id === selectedSupplier.id
                        ? { ...s, billingAddress: { ...s.billingAddress, line1: val } }
                        : s
                    )
                  );
                }}
                className="w-full p-2 border border-slate-300 rounded-lg text-[13px] font-normal h-10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsEditSupplierModalOpen(false)}
                className="h-9 px-3 bg-[#0F172A] text-white font-medium rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function NewPurchaseInvoicePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#0F172A] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-500">Loading purchase bill editor...</p>
          </div>
        </div>
      }
    >
      <NewPurchaseInvoiceContent />
    </React.Suspense>
  );
}
