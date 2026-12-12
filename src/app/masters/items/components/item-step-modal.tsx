"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { HsnSelector } from "../../../../components/ui/hsn-selector";
import { ItemBarcodeModal } from "./item-barcode-modal";
import { apiClient, extractList } from "../../../../lib/api-client";
import { PartyWisePriceRule, setItemPartyPrices } from "../../../../lib/party-item-pricing";
import { AlertTriangle, X, Check, Info, RefreshCw, Globe, User, ChevronDown, Plus } from "lucide-react";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";

export type ItemTab = "basic" | "stock" | "pricing" | "party_pricing" | "custom";

export interface UnitOption {
  id: string;
  name: string;
  code?: string;
  symbol?: string;
  uqcCode?: string;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export interface WarehouseOption {
  id: string;
  name: string;
  isDefault?: boolean;
}

export interface PartyOption {
  id: string;
  name: string;
  phone?: string;
  type?: string;
}

export interface ItemFormData {
  id?: string;
  type: "PRODUCT" | "SERVICE";
  name: string;
  nameGujarati: string;
  sku: string;
  barcode: string;
  hsnCode: string;
  primaryUomId: string;
  secondaryUomId?: string;
  conversionFactor?: number | string;
  categoryId: string;
  taxRate: number | string;
  isTaxInclusive: boolean;
  retailPrice: number | string;
  purchaseRate: number | string;
  isPurchaseTaxInclusive: boolean;
  mrp: number | string;
  discountPercent?: number | string;
  discountType?: "%" | "₹";
  discountAmount?: number | string;
  wholesalePrice?: number | string;
  minWholesaleQty?: number | string;
  openingStock: number | string;
  openingStockValue?: number | string;
  asOfDate?: string;
  warehouseId: string;
  minStockLevel: number | string;
  enableLowStockWarning: boolean;
  trackBatches: boolean;
  trackSerialNo: boolean;
  showInOnlineStore: boolean;
  openingBatchNumber?: string;
  openingMfgDate?: string;
  openingExpiryDate?: string;
  brand?: string;
  model?: string;
  sizeColor?: string;
  description?: string;
  imageUrl?: string;
  tags?: string;
  isActive: boolean;
  partyWisePrices?: PartyWisePriceRule[];
}

interface ItemStepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ItemFormData) => Promise<void>;
  initialData?: Partial<ItemFormData>;
  isEditMode?: boolean;
  units: UnitOption[];
  categories: CategoryOption[];
  warehouses: WarehouseOption[];
  companyName?: string;
  lang?: "en" | "gu";
  onAddCategory?: (name: string) => Promise<CategoryOption | null>;
  onAddUnit?: (data: {
    name: string;
    code: string;
    decimalPlaces?: number;
  }) => Promise<UnitOption | null>;
  parties?: PartyOption[];
}

function GstRateInput({
  value,
  onChange,
  lang = "en",
}: {
  value: number | string;
  onChange: (val: string) => void;
  lang?: "en" | "gu";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const rates = [
    { value: "0", label: lang === "gu" ? "0% (કર મુક્ત / None)" : "0% (None / Exempt)" },
    { value: "0.1", label: "0.1%" },
    { value: "0.25", label: "0.25%" },
    { value: "3", label: "3%" },
    { value: "5", label: lang === "gu" ? "5% (સ્ટાન્ડર્ડ એસેન્શિયલ)" : "5% (Standard Essential)" },
    { value: "12", label: lang === "gu" ? "12% (સ્ટાન્ડર્ડ)" : "12% (Standard)" },
    { value: "18", label: lang === "gu" ? "18% (સામાન્ય સેવાઓ/માલ)" : "18% (Standard Services/Goods)" },
    { value: "28", label: lang === "gu" ? "28% (લક્ઝરી)" : "28% (Luxury / Sin)" },
  ];

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 focus-within:bg-white focus-within:ring-2 focus-within:ring-purple-500 overflow-hidden h-10 transition-all">
        <input
          type="text"
          inputMode="decimal"
          value={value === "" || value === undefined ? "" : value}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9.]/g, "");
            onChange(raw);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setIsOpen(false);
            }
          }}
          placeholder="ex: 5, 12, 18, 28"
          className="flex-1 min-w-0 px-3 text-[13px] bg-transparent focus:outline-none font-normal text-slate-900 h-full"
        />
        <div className="flex items-center pr-2 gap-1.5 shrink-0">
          <span className="text-xs font-bold text-slate-400 select-none">%</span>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-1 hover:bg-slate-200/60 rounded text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title={lang === "gu" ? "જીએસટી સ્લેબ પસંદ કરો" : "Select GST Slab"}
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? "rotate-180 text-purple-600" : ""}`} />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg py-1 max-h-56 overflow-y-auto divide-y divide-slate-100">
          {rates.map((r) => {
            const isSelected = String(value) === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => {
                  onChange(r.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-purple-50 transition-colors cursor-pointer ${
                  isSelected ? "bg-purple-50/70 text-purple-700 font-semibold" : "text-slate-700"
                }`}
              >
                <span>{r.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ItemStepModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isEditMode = false,
  units,
  categories,
  warehouses,
  companyName = "myownbillbook",
  lang = "en",
  onAddCategory,
  onAddUnit,
  parties,
}: ItemStepModalProps) {
  const [activeTab, setActiveTab] = useState<ItemTab>("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [showAlternativeUnit, setShowAlternativeUnit] = useState(false);
  const [showWholesaleRate, setShowWholesaleRate] = useState(false);
  const [showHsnFinder, setShowHsnFinder] = useState(false);

  // New Category & Unit inline creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [isCreatingUnit, setIsCreatingUnit] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitCode, setNewUnitCode] = useState("");

  // Party Wise Pricing state
  const [partiesList, setPartiesList] = useState<PartyOption[]>(parties || []);
  const [selectedPartyId, setSelectedPartyId] = useState("");
  const [partyDiscountInput, setPartyDiscountInput] = useState("");
  const [discountType, setDiscountType] = useState<"%" | "₹">("%");
  const [discountAmountInput, setDiscountAmountInput] = useState("");

  // Load parties if not supplied
  useEffect(() => {
    if (parties && parties.length > 0) {
      setPartiesList(parties);
    } else if (isOpen) {
      apiClient
        .get("/parties", { type: "CUSTOMER" })
        .then((res: any) => {
          const list = extractList(res);
          setPartiesList(list);
        })
        .catch(() => {});
    }
  }, [parties, isOpen]);

  const defaultWh = warehouses.find((w) => w.isDefault)?.id || warehouses[0]?.id || "";
  const defaultUom = units[0]?.id || "";
  const defaultCat = categories[0]?.id || "";

  // Initialize today's date formatted as YYYY-MM-DD
  const todayFormatted = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState<ItemFormData>({
    type: "PRODUCT",
    name: "",
    nameGujarati: "",
    sku: "",
    barcode: "",
    hsnCode: "1006",
    primaryUomId: defaultUom,
    secondaryUomId: "",
    conversionFactor: 1,
    categoryId: defaultCat,
    taxRate: 5,
    isTaxInclusive: true,
    retailPrice: "",
    purchaseRate: "",
    isPurchaseTaxInclusive: false,
    mrp: "",
    discountPercent: "",
    wholesalePrice: "",
    minWholesaleQty: "",
    openingStock: "",
    openingStockValue: "",
    asOfDate: todayFormatted,
    warehouseId: defaultWh,
    minStockLevel: 10,
    enableLowStockWarning: true,
    trackBatches: false,
    trackSerialNo: false,
    showInOnlineStore: false,
    openingBatchNumber: "",
    openingMfgDate: "",
    openingExpiryDate: "",
    brand: "",
    model: "",
    sizeColor: "",
    description: "",
    isActive: true,
    partyWisePrices: [],
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          type: initialData.type || "PRODUCT",
          name: initialData.name || "",
          nameGujarati: initialData.nameGujarati || "",
          sku: initialData.sku || "",
          barcode: initialData.barcode || "",
          hsnCode: initialData.hsnCode || (initialData.type === "SERVICE" ? "998314" : "1006"),
          primaryUomId: initialData.primaryUomId || defaultUom,
          secondaryUomId: initialData.secondaryUomId || "",
          conversionFactor: initialData.conversionFactor || 1,
          categoryId: initialData.categoryId || defaultCat,
          taxRate: initialData.taxRate ?? 5,
          isTaxInclusive: initialData.isTaxInclusive ?? true,
          retailPrice: initialData.retailPrice ?? "",
          purchaseRate: initialData.purchaseRate ?? "",
          isPurchaseTaxInclusive: initialData.isPurchaseTaxInclusive ?? false,
          mrp: initialData.mrp ?? "",
          discountPercent: initialData.discountPercent ?? "",
          wholesalePrice: initialData.wholesalePrice ?? "",
          minWholesaleQty: initialData.minWholesaleQty ?? "",
          openingStock: initialData.openingStock ?? "",
          openingStockValue: initialData.openingStockValue ?? "",
          asOfDate: initialData.asOfDate || todayFormatted,
          warehouseId: initialData.warehouseId || defaultWh,
          minStockLevel: initialData.minStockLevel ?? 10,
          enableLowStockWarning: initialData.enableLowStockWarning ?? true,
          trackBatches: initialData.trackBatches ?? false,
          trackSerialNo: initialData.trackSerialNo ?? false,
          showInOnlineStore: initialData.showInOnlineStore ?? false,
          openingBatchNumber: initialData.openingBatchNumber || "",
          openingMfgDate: initialData.openingMfgDate || "",
          openingExpiryDate: initialData.openingExpiryDate || "",
          brand: initialData.brand || "",
          model: initialData.model || "",
          sizeColor: initialData.sizeColor || "",
          description: initialData.description || "",
          isActive: initialData.isActive ?? true,
          partyWisePrices: initialData.partyWisePrices || [],
        });
        if (initialData.secondaryUomId) {
          setShowAlternativeUnit(true);
        }
        if (initialData.wholesalePrice) {
          setShowWholesaleRate(true);
        }
      } else {
        // Reset to empty clean state with auto-generated Item Code / Barcode
        const autoItemCode = `63${Math.floor(100000000 + Math.random() * 900000000)}`;
        setForm({
          type: "PRODUCT",
          name: "",
          nameGujarati: "",
          sku: autoItemCode,
          barcode: autoItemCode,
          hsnCode: "1006",
          primaryUomId: defaultUom,
          secondaryUomId: "",
          conversionFactor: 1,
          categoryId: defaultCat,
          taxRate: 5,
          isTaxInclusive: true,
          retailPrice: "",
          purchaseRate: "",
          isPurchaseTaxInclusive: false,
          mrp: "",
          discountPercent: "",
          wholesalePrice: "",
          minWholesaleQty: "",
          openingStock: "",
          openingStockValue: "",
          asOfDate: todayFormatted,
          warehouseId: defaultWh,
          minStockLevel: 10,
          enableLowStockWarning: true,
          trackBatches: false,
          trackSerialNo: false,
          showInOnlineStore: false,
          openingBatchNumber: "",
          openingMfgDate: "",
          openingExpiryDate: "",
          brand: "",
          model: "",
          sizeColor: "",
          description: "",
          isActive: true,
        });
        setShowAlternativeUnit(false);
        setShowWholesaleRate(false);
      }
      setActiveTab("basic");
      setErrorMsg(null);
    }
  }, [isOpen, initialData, defaultUom, defaultCat, defaultWh, todayFormatted]);

  // Auto-fill primary unit if not yet set when units catalog is ready
  useEffect(() => {
    if (!form.primaryUomId && units.length > 0) {
      setForm((prev) => ({ ...prev, primaryUomId: units[0].id }));
    }
  }, [units, form.primaryUomId]);

  // If switched to SERVICE while on stock tab, automatically switch to basic tab
  useEffect(() => {
    if (form.type === "SERVICE" && activeTab === "stock") {
      setActiveTab("basic");
    }
  }, [form.type, activeTab]);

  if (!isOpen) return null;

  // Generate unique 11-digit Barcode
  const handleGenerateBarcode = () => {
    // Generate an 11-digit unique barcode e.g. 63611559163
    const prefix = "63";
    const randomDigits = Math.floor(100000000 + Math.random() * 900000000).toString();
    const generated = `${prefix}${randomDigits}`;
    setForm((prev) => ({
      ...prev,
      barcode: generated,
      sku: prev.sku ? prev.sku : generated,
    }));
  };

  const handleCreateNewCategory = async () => {
    if (!newCatName.trim() || !onAddCategory) return;
    try {
      const created = await onAddCategory(newCatName.trim());
      if (created) {
        setForm((prev) => ({ ...prev, categoryId: created.id }));
        setNewCatName("");
        setIsCreatingCategory(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create category");
    }
  };

  const handleCreateNewUnit = async () => {
    if (!newUnitName.trim() || !newUnitCode.trim() || !onAddUnit) return;
    try {
      const created = await onAddUnit({
        name: newUnitName.trim(),
        code: newUnitCode.trim().toUpperCase(),
        decimalPlaces: 0,
      });
      if (created) {
        setForm((prev) => ({ ...prev, primaryUomId: created.id }));
        setNewUnitName("");
        setNewUnitCode("");
        setIsCreatingUnit(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create unit");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setActiveTab("basic");
      setErrorMsg(lang === "gu" ? "આઇટમનું નામ દાખલ કરો." : "Please enter the Item Name.");
      return;
    }
    if (form.type === "PRODUCT" && !form.primaryUomId) {
      setActiveTab("basic");
      setErrorMsg(lang === "gu" ? "માપન એકમ (Unit) પસંદ કરો." : "Please select a Measuring Unit.");
      return;
    }
    if (!form.hsnCode.trim()) {
      if (form.type === "SERVICE") {
        form.hsnCode = "9999";
      } else {
        setActiveTab("stock");
        setErrorMsg(lang === "gu" ? "HSN/SAC કોડ જરૂરી છે." : "HSN/SAC code is required.");
        return;
      }
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        ...form,
        primaryUomId: form.primaryUomId || defaultUom || units[0]?.id || "",
        taxRate: form.taxRate === "" ? 0 : Number(form.taxRate) || 0,
        conversionFactor: form.conversionFactor === "" ? 1 : Number(form.conversionFactor) || 1,
        openingStock: form.type === "SERVICE" ? "0" : form.openingStock,
        openingStockValue: form.type === "SERVICE" ? "0" : form.openingStockValue,
        minStockLevel: form.type === "SERVICE" ? 0 : form.minStockLevel,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate discount percentage on MRP if both MRP and retailPrice exist
  const mrpNum = Number(form.mrp) || 0;
  const retailNum = Number(form.retailPrice) || 0;
  let mrpDiscountText = "--";
  if (mrpNum > 0 && retailNum > 0 && mrpNum >= retailNum) {
    const disc = ((mrpNum - retailNum) / mrpNum) * 100;
    mrpDiscountText = `${disc.toFixed(1)}%`;
  }

  const STANDARD_UOM_SYMBOLS: Record<string, string> = {
    boxes: "BOX",
    box: "BOX",
    kilograms: "KGS",
    kilogram: "KGS",
    kg: "KGS",
    kgs: "KGS",
    meters: "MTR",
    meter: "MTR",
    mtr: "MTR",
    numbers: "NOS",
    number: "NOS",
    nos: "NOS",
    pieces: "PCS",
    piece: "PCS",
    pcs: "PCS",
    quintal: "QTL",
    qtl: "QTL",
    litres: "LTR",
    litre: "LTR",
    ltr: "LTR",
    packs: "PAC",
    pack: "PAC",
    bags: "BAG",
    bag: "BAG",
    rolls: "ROL",
    roll: "ROL",
    pairs: "PRS",
    pair: "PRS",
    tons: "TON",
    ton: "TON",
  };

  const getUnitOptionLabel = (u: UnitOption) => {
    const normName = (u.name || "").toLowerCase().trim();
    const rawCode = u.code || u.symbol || u.uqcCode || STANDARD_UOM_SYMBOLS[normName] || "";
    const cleanCode =
      rawCode &&
      rawCode !== "undefined" &&
      rawCode !== "null" &&
      String(rawCode).toLowerCase() !== "undefined"
        ? String(rawCode).trim().toUpperCase()
        : STANDARD_UOM_SYMBOLS[normName] || "";
    return cleanCode ? `${u.name} (${cleanCode})` : u.name;
  };

  const selectedPrimaryUom = units.find((u) => u.id === form.primaryUomId);
  const uomCode =
    (selectedPrimaryUom?.code && selectedPrimaryUom.code !== "undefined"
      ? selectedPrimaryUom.code
      : null) ||
    (selectedPrimaryUom?.symbol && selectedPrimaryUom.symbol !== "undefined"
      ? selectedPrimaryUom.symbol
      : null) ||
    (selectedPrimaryUom?.uqcCode && selectedPrimaryUom.uqcCode !== "undefined"
      ? selectedPrimaryUom.uqcCode
      : null) ||
    STANDARD_UOM_SYMBOLS[(selectedPrimaryUom?.name || "").toLowerCase().trim()] ||
    selectedPrimaryUom?.name ||
    "PCS";

  // Tab definitions (Dynamically hide Stock Details when item is a SERVICE)
  const isService = form.type === "SERVICE";
  const tabs: { id: ItemTab; label: string; labelGu: string; icon: React.ReactNode; isRequired?: boolean }[] = [
    {
      id: "basic",
      label: "Basic Details",
      labelGu: "મૂળભૂત વિગતો",
      isRequired: true,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    ...(!isService
      ? [
          {
            id: "stock" as ItemTab,
            label: "Stock Details",
            labelGu: "સ્ટોક વિગતો",
            icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            ),
          },
        ]
      : []),
    {
      id: "pricing",
      label: "Pricing Details",
      labelGu: "ભાવ અને કર વિગતો",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: "party_pricing",
      label: "Party Wise Prices",
      labelGu: "પાર્ટી મુજબ ભાવ",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      id: "custom",
      label: "Custom Fields",
      labelGu: "કસ્ટમ ફીલ્ડ્સ",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        </svg>
      ),
    },
  ];

  const currentTabIndex = tabs.findIndex((t) => t.id === activeTab);

  const modalContent = (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh] animate-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 bg-white gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 font-bold shadow-xs">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-[#182230] tracking-tight">
                  {isEditMode
                    ? lang === "gu"
                      ? "વસ્તુ સુધારો (Edit Item)"
                      : "Edit Item"
                    : lang === "gu"
                    ? "નવી વસ્તુ બનાવો (Create New Item)"
                    : "Create New Item"}
                </h2>
                <p className="text-xs text-slate-500 font-normal">
                  {lang === "gu"
                    ? "ઉત્પાદન, સ્ટોક, બારકોડ અને ભાવ વિગતો સેટ કરો"
                    : "Step-wise configuration with instant barcode creation & stock tracking"}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Close Modal"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="px-6 py-2.5 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 font-medium flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-rose-500 hover:text-rose-700 p-0.5 rounded cursor-pointer"
                aria-label="Dismiss error"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Body: Left Sidebar + Form Area */}
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-slate-50/50">
            {/* Left Step Sidebar matching Screencast Video */}
            <div className="w-full md:w-48 lg:w-56 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-2.5 sm:p-3.5 lg:p-4 shrink-0 flex md:flex-col gap-1.5 md:gap-1 overflow-x-auto md:overflow-x-visible">
              {/* Tab 1: Basic Details */}
              <button
                type="button"
                onClick={() => setActiveTab("basic")}
                className={`w-auto shrink-0 md:w-full text-left px-3 md:px-3.5 py-2 md:py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer whitespace-nowrap md:whitespace-normal ${
                  activeTab === "basic"
                    ? "bg-purple-50 text-purple-700 border border-purple-200 shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={activeTab === "basic" ? "text-purple-600" : "text-slate-400"}>
                    {tabs[0].icon}
                  </span>
                  <span className="truncate">
                    {lang === "gu" ? tabs[0].labelGu : tabs[0].label} <span className="text-purple-500 font-bold">*</span>
                  </span>
                </div>
                {form.name.trim() && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Filled" />
                )}
              </button>

              {/* Section Header: Advance Details */}
              <div className="hidden md:block pt-4 pb-1.5 px-3.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {lang === "gu" ? "અદ્યતન વિગતો" : "Advance Details"}
              </div>

              {/* Tabs 2, 3, 4 */}
              {tabs.slice(1).map((t) => {
                const isActive = activeTab === t.id;
                let isFilled = false;
                if (t.id === "stock" && (form.barcode || form.openingStock)) isFilled = true;
                if (t.id === "pricing" && (form.retailPrice || form.purchaseRate)) isFilled = true;
                if (t.id === "custom" && (form.brand || form.description)) isFilled = true;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`w-auto shrink-0 md:w-full text-left px-3 md:px-3.5 py-2 md:py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer whitespace-nowrap md:whitespace-normal ${
                      isActive
                        ? "bg-purple-50 text-purple-700 border border-purple-200 shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? "text-purple-600" : "text-slate-400"}>
                        {t.icon}
                      </span>
                      <span className="truncate">{lang === "gu" ? t.labelGu : t.label}</span>
                    </div>
                    {isFilled && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </button>
                );
              })}

              {/* Quick Barcode Preview badge in sidebar if barcode generated */}
              {form.barcode && (
                <div className="hidden md:block mt-auto pt-4">
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-center">
                    <span className="text-[10px] uppercase font-bold text-indigo-700 block tracking-wider mb-1">
                      {lang === "gu" ? "તૈયાર બારકોડ" : "Active Barcode"}
                    </span>
                    <span className="tabular-nums text-xs font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-indigo-200 inline-block">
                      {form.barcode}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsBarcodeModalOpen(true)}
                      className="mt-2 w-full text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 underline block cursor-pointer"
                    >
                      {lang === "gu" ? "સ્ટીકર પ્રીવ્યૂ" : "View Sticker"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Content Area: Form Tab Screens */}
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white">
                {/* ============================================================ */}
                {/* TAB 1: BASIC DETAILS                                         */}
                {/* ============================================================ */}
                {activeTab === "basic" && (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    {/* Item Type & Category Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Item Type Radio */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "વસ્તુનો પ્રકાર *" : "Item Type *"}
                        </label>
                        <div className="flex items-center gap-3">
                          <label className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            form.type === "PRODUCT"
                              ? "bg-purple-50 text-purple-700 border-purple-300 ring-1 ring-purple-400"
                              : "bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100"
                          }`}>
                            <input
                              type="radio"
                              name="itemType"
                              value="PRODUCT"
                              checked={form.type === "PRODUCT"}
                              onChange={() =>
                                setForm({
                                  ...form,
                                  type: "PRODUCT",
                                  hsnCode: !form.hsnCode || form.hsnCode === "998314" ? "1006" : form.hsnCode,
                                })
                              }
                              className="accent-purple-600 w-3.5 h-3.5"
                            />
                            <span>{lang === "gu" ? "ઉત્પાદન (Product)" : "Product"}</span>
                          </label>

                          <label className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            form.type === "SERVICE"
                              ? "bg-purple-50 text-purple-700 border-purple-300 ring-1 ring-purple-400"
                              : "bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100"
                          }`}>
                            <input
                              type="radio"
                              name="itemType"
                              value="SERVICE"
                              checked={form.type === "SERVICE"}
                              onChange={() =>
                                setForm({
                                  ...form,
                                  type: "SERVICE",
                                  openingStock: "0",
                                  hsnCode: !form.hsnCode || form.hsnCode === "1006" ? "998314" : form.hsnCode,
                                })
                              }
                              className="accent-purple-600 w-3.5 h-3.5"
                            />
                            <span>{lang === "gu" ? "સેવા (Service)" : "Service"}</span>
                          </label>
                        </div>
                      </div>

                      {/* Category Selection */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wide">
                            {lang === "gu" ? "કેટેગરી" : "Category"}
                          </label>
                          {onAddCategory && !isCreatingCategory && (
                            <button
                              type="button"
                              onClick={() => setIsCreatingCategory(true)}
                              className="text-[11px] font-semibold text-purple-600 hover:text-purple-800 cursor-pointer"
                            >
                              + {lang === "gu" ? "નવી કેટેગરી" : "New Category"}
                            </button>
                          )}
                        </div>

                        {isCreatingCategory ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={newCatName}
                              onChange={(e) => setNewCatName(e.target.value)}
                              placeholder="e.g. Clothing, Groceries"
                              className="flex-1 text-[13px] p-2 bg-white border border-purple-300 rounded-lg focus:ring-1 focus:ring-purple-500 h-10"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={handleCreateNewCategory}
                              className="px-2.5 py-2 bg-purple-600 text-white rounded-lg text-[13px] font-medium hover:bg-purple-700 cursor-pointer flex items-center justify-center"
                              title="Save category"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCreatingCategory(false);
                                setNewCatName("");
                              }}
                              className="px-2 py-2 bg-slate-200 text-slate-600 rounded-lg text-[13px] hover:bg-slate-300 cursor-pointer flex items-center justify-center"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <CustomCombobox
                            value={form.categoryId}
                            onChange={(val: any) => setForm({ ...form, categoryId: val })}
                            options={[
                              { value: "", label: lang === "gu" ? "-- કેટેગરી પસંદ કરો --" : "Search Categories..." },
                              ...categories.map((c) => ({
                                value: c.id,
                                label: c.name,
                              })),
                            ]}
                            placeholder={lang === "gu" ? "-- કેટેગરી પસંદ કરો --" : "Search Categories..."}
                            triggerClassName="rounded-xl border-slate-300 bg-slate-50 font-medium text-slate-800"
                            panelFooter={
                              onAddCategory
                                ? (close) => (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        close();
                                        setIsCreatingCategory(true);
                                      }}
                                      className="w-full h-9 rounded-lg border border-dashed border-[#5c56df]/60 bg-indigo-50/40 hover:bg-indigo-50 text-[#5c56df] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                                      <span>{lang === "gu" ? "નવી કેટેગરી ઉમેરો" : "Add Category"}</span>
                                    </button>
                                  )
                                : undefined
                            }
                          />
                        )}
                      </div>
                    </div>

                    {/* Item Name & Gujarati Name */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wide">
                            {lang === "gu" ? "વસ્તુનું નામ (અંગ્રેજી) *" : "Item Name *"}
                          </label>
                          {/* Hidden for now as requested:
                          <label className="flex items-center gap-2 cursor-pointer text-[12px] text-slate-600">
                            <input
                              type="checkbox"
                              checked={form.showInOnlineStore}
                              onChange={(e) => setForm({ ...form, showInOnlineStore: e.target.checked })}
                              className="accent-purple-600 rounded"
                            />
                            <span className="text-[11px] font-medium text-slate-600">
                              {lang === "gu" ? "ઓનલાઇન સ્ટોરમાં બતાવો" : "Show Item in Online Store"}
                            </span>
                          </label>
                          */}
                        </div>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder={lang === "gu" ? "દા.ત. Pants, Basmati Rice 25kg Bag" : "e.g. Pants, Basmati Rice 25kg"}
                          className="w-full text-[13px] sm:text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-900 h-10"
                        />
                      </div>

                      {lang === "gu" && (
                        <div>
                          <label className="block text-[12px] font-medium text-slate-600 mb-1.5 uppercase tracking-wide">
                            નામ ગુજરાતીમાં (વૈકલ્પિક)
                          </label>
                          <input
                            type="text"
                            value={form.nameGujarati}
                            onChange={(e) => setForm({ ...form, nameGujarati: e.target.value })}
                            placeholder="દા.ત. પેન્ટ્સ, બાસમતી ચોખા ૨૫ કિલો"
                            className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                          />
                        </div>
                      )}
                    </div>

                    {/* Sales Price & GST Tax Rate Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Sales Price */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "વેચાણ ભાવ *" : "Sales Price"}
                        </label>
                        <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                          <span className="px-3 py-2 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-300 flex items-center">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            value={form.retailPrice}
                            onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                            placeholder="ex: 1500"
                            className="flex-1 text-[13px] p-2 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                          />
                          <div className="w-32">
                            <CustomSelect
                              size="sm"
                              value={form.isTaxInclusive ? "WITH" : "WITHOUT"}
                              onChange={(val: any) =>
                                setForm({ ...form, isTaxInclusive: val === "WITH" })
                              }
                              options={[
                                { value: "WITH", label: lang === "gu" ? "કર સહિત (With Tax)" : "With Tax" },
                                { value: "WITHOUT", label: lang === "gu" ? "કર વગર (Without Tax)" : "Without Tax" },
                              ]}
                              triggerClassName="rounded-none border-0 border-l border-slate-300 bg-slate-100 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* GST Tax Rate */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "જીએસટી કર દર (%) *" : "GST Tax Rate (%)"}
                        </label>
                        <GstRateInput
                          value={form.taxRate}
                          onChange={(val) => setForm({ ...form, taxRate: val })}
                          lang={lang}
                        />
                      </div>
                    </div>

                    {/* Measuring Unit & Opening Stock Row - Shown ONLY for PRODUCT */}
                    {form.type === "PRODUCT" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                            {lang === "gu" ? "માપન એકમ (Unit) *" : "Measuring Unit *"}
                          </label>
                          <CustomCombobox
                            value={form.primaryUomId}
                            onChange={(val: any) => setForm({ ...form, primaryUomId: val })}
                            options={units.map((u) => ({
                              value: u.id,
                              label: getUnitOptionLabel(u),
                            }))}
                            placeholder="Select Unit..."
                            triggerClassName="rounded-xl border-slate-300 bg-slate-50 font-normal text-slate-800"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                            {lang === "gu" ? "પ્રારંભિક સ્ટોક (Opening Stock)" : "Opening Stock"}
                          </label>
                          <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                            <input
                              type="number"
                              step="any"
                              value={form.openingStock}
                              onChange={(e) => {
                                const val = e.target.value;
                                const qty = Number(val);
                                const rate = Number(form.purchaseRate);
                                setForm((prev) => ({
                                  ...prev,
                                  openingStock: val,
                                  openingStockValue:
                                    prev.openingStockValue === "" || Number(prev.openingStockValue) === Number(prev.openingStock || 0) * (Number(prev.purchaseRate) || 0)
                                      ? val && qty > 0 && rate > 0
                                        ? (qty * rate).toFixed(2)
                                        : ""
                                      : prev.openingStockValue,
                                }));
                              }}
                              placeholder="ex: 150"
                              className="flex-1 text-[13px] p-2.5 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                            />
                            <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-l border-slate-300 flex items-center">
                              {uomCode}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                            {lang === "gu" ? "પ્રારંભિક સ્ટોક મૂલ્ય (Opening Stock Value)" : "Opening Stock Value"}
                          </label>
                          <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                            <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-300 flex items-center">
                              ₹
                            </span>
                            <input
                              type="number"
                              step="any"
                              min="0"
                              value={form.openingStockValue ?? ""}
                              onChange={(e) => setForm({ ...form, openingStockValue: e.target.value })}
                              placeholder="ex: 15000"
                              className="flex-1 text-[13px] p-2.5 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Batching & Serialisation Toggles matching Video Screenshot */}
                    {form.type === "PRODUCT" && (
                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                              {lang === "gu" ? "બેચ ટ્રેકિંગ સક્રિય કરો" : "Enable Batching"}
                              <span title="Track batch numbers and expiry dates">
                                <Info className="w-3.5 h-3.5 text-slate-400" />
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-500 block">
                              {lang === "gu" ? "બેચ નંબર, ઉત્પાદન અને એક્સપાયરી તારીખ" : "Track Batch #, Mfg & Expiry dates"}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={form.trackBatches}
                            onChange={(e) => setForm({ ...form, trackBatches: e.target.checked })}
                            className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                          />
                        </div>

                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                              {lang === "gu" ? "સીરીયલ નંબર ટ્રેકિંગ" : "Enable Serialisation"}
                              <span title="Track individual serial numbers per unit">
                                <Info className="w-3.5 h-3.5 text-slate-400" />
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-500 block">
                              {lang === "gu" ? "ઇલેક્ટ્રોનિક્સ અને મશીનરી માટે" : "For electronics & unique IMEI / Serials"}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={form.trackSerialNo}
                            onChange={(e) => setForm({ ...form, trackSerialNo: e.target.checked })}
                            className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 2: STOCK DETAILS (Barcode Creation + HSN + Godown)         */}
                {/* ============================================================ */}
                {activeTab === "stock" && (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    {/* Item Code (Barcode) & HSN Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Item Code / Barcode Input with Generate & View Buttons */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wide">
                            {lang === "gu" ? "આઇટમ કોડ / બારકોડ" : "Item Code / Barcode"}
                          </label>
                        </div>

                        <div className="relative flex items-center">
                          <input
                            type="text"
                            value={form.barcode}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                barcode: e.target.value,
                                sku: form.sku ? form.sku : e.target.value,
                              })
                            }
                            placeholder="ex: 63611559163"
                            className="w-full text-[13px] p-2.5 pr-28 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 tabular-nums font-normal text-slate-800 h-10"
                          />

                          {/* Action Button inside / right of input matching Video (Generate Barcode / View Barcode) */}
                          <div className="absolute right-1.5 flex items-center gap-1">
                            {form.barcode ? (
                              <>
                                <button
                                  type="button"
                                  id="view-barcode-btn"
                                  onClick={() => setIsBarcodeModalOpen(true)}
                                  className="px-2.5 py-1 text-[13px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                                  title="View and print scannable barcode sticker"
                                >
                                  {lang === "gu" ? "બારકોડ જુઓ" : "View Barcode"}
                                </button>
                                <button
                                  type="button"
                                  id="regenerate-barcode-btn"
                                  onClick={handleGenerateBarcode}
                                  className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                                  title="Regenerate new barcode"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                id="generate-barcode-btn"
                                onClick={handleGenerateBarcode}
                                className="px-2.5 py-1 text-[13px] font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                                title="Auto generate unique barcode number"
                              >
                                {lang === "gu" ? "બારકોડ બનાવો" : "Generate Barcode"}
                              </button>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {lang === "gu"
                            ? "બારકોડ સ્કેનર અને પ્રિન્ટીંગ માટે સ્કેનેબલ Code-128"
                            : "Click 'Generate Barcode' to instantly create a ready scannable Code-128 barcode"}
                        </span>
                      </div>

                      {/* HSN Code & Finder */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wide">
                            {lang === "gu" ? "એચએસએન કોડ (HSN/SAC) *" : "HSN code *"}
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowHsnFinder(!showHsnFinder)}
                            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                          >
                            {showHsnFinder ? "Close Finder" : (lang === "gu" ? "HSN કોડ શોધો" : "Find HSN Code")}
                          </button>
                        </div>

                        {showHsnFinder ? (
                          <div className="p-2.5 bg-indigo-50/50 border border-indigo-200 rounded-xl">
                            <HsnSelector
                              value={form.hsnCode}
                              onChange={(code, opt) => {
                                setForm((prev) => ({
                                  ...prev,
                                  hsnCode: code,
                                  taxRate: opt ? Number(opt.gstRate) : prev.taxRate,
                                }));
                                setShowHsnFinder(false);
                              }}
                              required
                            />
                          </div>
                        ) : (
                          <input
                            type="text"
                            required
                            value={form.hsnCode}
                            onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
                            placeholder="ex: 1006 or 2443"
                            className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 tabular-nums font-normal text-slate-800 h-10"
                          />
                        )}
                      </div>
                    </div>

                    {/* Measuring Unit & Alternative Unit Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wide">
                            {lang === "gu" ? "પ્રાથમિક માપન એકમ *" : "Measuring Unit *"}
                          </label>
                          {onAddUnit && !isCreatingUnit && (
                            <button
                              type="button"
                              onClick={() => setIsCreatingUnit(true)}
                              className="text-[11px] font-semibold text-purple-600 hover:text-purple-800 cursor-pointer"
                            >
                              + {lang === "gu" ? "નવો એકમ" : "New Unit"}
                            </button>
                          )}
                        </div>

                        {isCreatingUnit ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={newUnitName}
                              onChange={(e) => setNewUnitName(e.target.value)}
                              placeholder="Name (e.g. Pieces)"
                              className="flex-1 min-w-0 text-[13px] p-2 bg-white border border-purple-300 rounded-lg focus:ring-1 focus:ring-purple-500 h-10"
                              autoFocus
                            />
                            <input
                              type="text"
                              maxLength={10}
                              value={newUnitCode}
                              onChange={(e) => setNewUnitCode(e.target.value.toUpperCase())}
                              placeholder="Code (PCS)"
                              className="w-24 text-[13px] p-2 bg-white border border-purple-300 rounded-lg font-mono uppercase focus:ring-1 focus:ring-purple-500 h-10"
                            />
                            <button
                              type="button"
                              onClick={handleCreateNewUnit}
                              className="px-2.5 py-2 bg-purple-600 text-white rounded-lg text-[13px] font-medium hover:bg-purple-700 cursor-pointer flex items-center justify-center h-10"
                              title="Save unit"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCreatingUnit(false);
                                setNewUnitName("");
                                setNewUnitCode("");
                              }}
                              className="px-2 py-2 bg-slate-200 text-slate-600 rounded-lg text-[13px] hover:bg-slate-300 cursor-pointer flex items-center justify-center h-10"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <CustomCombobox
                            value={form.primaryUomId}
                            onChange={(val: any) => setForm({ ...form, primaryUomId: val })}
                            options={units.map((u) => ({
                              value: u.id,
                              label: getUnitOptionLabel(u),
                            }))}
                            placeholder="Select Unit..."
                            triggerClassName="rounded-xl border-slate-300 bg-slate-50 font-normal text-slate-800"
                            panelFooter={
                              onAddUnit
                                ? (close) => (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        close();
                                        setIsCreatingUnit(true);
                                      }}
                                      className="w-full h-9 rounded-lg border border-dashed border-[#5c56df]/60 bg-indigo-50/40 hover:bg-indigo-50 text-[#5c56df] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                                      <span>{lang === "gu" ? "નવો એકમ (UOM) ઉમેરો" : "Add Unit (UOM)"}</span>
                                    </button>
                                  )
                                : undefined
                            }
                          />
                        )}
                      </div>

                      <div className="flex flex-col justify-end">
                        {!showAlternativeUnit ? (
                          <button
                            type="button"
                            onClick={() => setShowAlternativeUnit(true)}
                            className="text-left text-[13px] font-medium text-indigo-600 hover:text-indigo-800 py-2.5 flex items-center gap-1 cursor-pointer"
                          >
                            <span>+</span>
                            <span>{lang === "gu" ? "વૈકલ્પિક એકમ ઉમેરો (Alternative Unit)" : "Alternative Unit"}</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <CustomCombobox
                                value={form.secondaryUomId}
                                onChange={(val: any) => setForm({ ...form, secondaryUomId: val })}
                                options={[
                                  { value: "", label: `-- ${lang === "gu" ? "ગૌણ એકમ" : "Select Secondary Unit"} --` },
                                  ...units
                                    .filter((u) => u.id !== form.primaryUomId)
                                    .map((u) => ({
                                      value: u.id,
                                      label: getUnitOptionLabel(u),
                                    })),
                                ]}
                                placeholder={`-- ${lang === "gu" ? "ગૌણ એકમ" : "Select Secondary Unit"} --`}
                                triggerClassName="rounded-lg border-slate-300 bg-slate-50 text-[13px]"
                              />
                            </div>
                            <input
                              type="number"
                              placeholder="Conversion e.g. 10"
                              value={form.conversionFactor ?? ""}
                              onChange={(e) =>
                                setForm({ ...form, conversionFactor: e.target.value })
                              }
                              className="w-24 text-[13px] p-2 bg-slate-50 border border-slate-300 rounded-lg h-10"
                              title="Conversion factor: 1 Primary UOM = X Secondary UOM"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setShowAlternativeUnit(false);
                                setForm({ ...form, secondaryUomId: "", conversionFactor: 1 });
                              }}
                              className="text-slate-400 hover:text-rose-500 p-1 rounded transition-colors"
                              aria-label="Remove alternative unit"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Godowns / Warehouses Stock Table matching Video Frame 060 */}
                    {form.type === "PRODUCT" && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                              {lang === "gu" ? "ગોડાઉન / વેરહાઉસ" : "Godowns"}
                            </label>
                            <CustomCombobox
                              value={form.warehouseId}
                              onChange={(val: any) => setForm({ ...form, warehouseId: val })}
                              options={warehouses.map((w) => ({
                                value: w.id,
                                label: `${w.name} ${w.isDefault ? "(Default)" : ""}`.trim(),
                              }))}
                              placeholder="Select Godown..."
                              triggerClassName="rounded-lg border-slate-300 bg-white font-medium text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                              {lang === "gu" ? "પ્રારંભિક સ્ટોક" : "Opening Stock"}
                            </label>
                            <div className="flex rounded-lg border border-slate-300 bg-white overflow-hidden">
                              <input
                                type="number"
                                step="any"
                                value={form.openingStock}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const qty = Number(val);
                                  const rate = Number(form.purchaseRate);
                                  setForm((prev) => ({
                                    ...prev,
                                    openingStock: val,
                                    openingStockValue:
                                      prev.openingStockValue === "" || Number(prev.openingStockValue) === Number(prev.openingStock || 0) * (Number(prev.purchaseRate) || 0)
                                        ? val && qty > 0 && rate > 0
                                          ? (qty * rate).toFixed(2)
                                          : ""
                                        : prev.openingStockValue,
                                  }));
                                }}
                                placeholder="ex: 150 PCS"
                                className="flex-1 text-[13px] p-2 focus:outline-none font-normal text-slate-900 h-10"
                              />
                              <span className="px-2.5 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 border-l border-slate-300 flex items-center">
                                {uomCode}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                              {lang === "gu" ? "પ્રારંભિક સ્ટોક મૂલ્ય (₹)" : "Opening Stock Value (₹)"}
                            </label>
                            <div className="flex rounded-lg border border-slate-300 bg-white overflow-hidden">
                              <span className="px-2.5 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-300 flex items-center">
                                ₹
                              </span>
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={form.openingStockValue ?? ""}
                                onChange={(e) => setForm({ ...form, openingStockValue: e.target.value })}
                                placeholder="ex: 15000"
                                className="flex-1 text-[13px] p-2 focus:outline-none font-normal text-slate-900 h-10"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                              {lang === "gu" ? "તારીખ અનુસાર (As of Date)" : "As of Date"}
                            </label>
                            <input
                              type="date"
                              value={form.asOfDate}
                              onChange={(e) => setForm({ ...form, asOfDate: e.target.value })}
                              className="w-full text-[13px] p-2 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 h-10"
                            />
                          </div>
                        </div>

                        {/* Batch Details if Batching Enabled */}
                        {form.trackBatches && (
                          <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                                {lang === "gu" ? "બેચ નંબર" : "Batch Number"}
                              </label>
                              <input
                                type="text"
                                value={form.openingBatchNumber}
                                onChange={(e) => setForm({ ...form, openingBatchNumber: e.target.value })}
                                placeholder="e.g. BATCH-01"
                                className="w-full text-[13px] p-2 bg-white border border-slate-300 rounded-lg tabular-nums font-medium h-10"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                                {lang === "gu" ? "ઉત્પાદન તારીખ (Mfg Date)" : "Mfg Date"}
                              </label>
                              <input
                                type="date"
                                value={form.openingMfgDate}
                                onChange={(e) => setForm({ ...form, openingMfgDate: e.target.value })}
                                className="w-full text-[13px] p-2 bg-white border border-slate-300 rounded-lg h-10"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                                {lang === "gu" ? "એક્સપાયરી તારીખ (Expiry Date)" : "Expiry Date"}
                              </label>
                              <input
                                type="date"
                                value={form.openingExpiryDate}
                                onChange={(e) => setForm({ ...form, openingExpiryDate: e.target.value })}
                                className="w-full text-[13px] p-2 bg-white border border-slate-300 rounded-lg h-10"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Low Stock Quantity Warning Toggle & Level */}
                    {form.type === "PRODUCT" && (
                      <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.enableLowStockWarning}
                            onChange={(e) =>
                              setForm({ ...form, enableLowStockWarning: e.target.checked })
                            }
                            className="w-4 h-4 accent-amber-600 rounded"
                          />
                          <div>
                            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                              {lang === "gu"
                                ? "ઓછા સ્ટોક માટે ચેતવણી સક્રિય કરો"
                                : "+ Enable Low stock quantity warning"}
                              <Info className="w-3.5 h-3.5 text-amber-500" />
                            </span>
                            <span className="text-[11px] text-amber-700 block">
                              {lang === "gu"
                                ? "જ્યારે સ્ટોક લઘુત્તમ સ્તરથી નીચે જશે ત્યારે એલર્ટ મળશે"
                                : "Get notified when available stock falls below safety threshold"}
                            </span>
                          </div>
                        </label>

                        {form.enableLowStockWarning && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-amber-900">
                              {lang === "gu" ? "લઘુત્તમ જથ્થો:" : "Min Level:"}
                            </span>
                            <input
                              type="number"
                              value={form.minStockLevel}
                              onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })}
                              className="w-20 text-[13px] p-1.5 bg-white border border-amber-300 rounded-lg font-normal text-center h-10"
                            />
                            <span className="text-xs font-bold text-amber-800">{uomCode}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 3: PRICING DETAILS (Sales Price + Purchase Price + MRP)   */}
                {/* ============================================================ */}
                {activeTab === "pricing" && (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    {/* Sales Price & Purchase Price Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Sales Price */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "વેચાણ ભાવ (Sales Price)" : "Sales Price"}
                        </label>
                        <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                          <span className="px-3 py-2 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-300 flex items-center">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            value={form.retailPrice}
                            onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                            placeholder="ex: 1500"
                            className="flex-1 text-[13px] p-2 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                          />
                          <div className="w-32">
                            <CustomSelect
                              size="sm"
                              value={form.isTaxInclusive ? "WITH" : "WITHOUT"}
                              onChange={(val: any) =>
                                setForm({ ...form, isTaxInclusive: val === "WITH" })
                              }
                              options={[
                                { value: "WITHOUT", label: lang === "gu" ? "Without Tax" : "Without Tax" },
                                { value: "WITH", label: lang === "gu" ? "With Tax" : "With Tax" },
                              ]}
                              triggerClassName="rounded-none border-0 border-l border-slate-300 bg-slate-100 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Purchase Price */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "ખરીદ ભાવ (Purchase Price)" : "Purchase Price"}
                        </label>
                        <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                          <span className="px-3 py-2 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-300 flex items-center">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            value={form.purchaseRate}
                            onChange={(e) => setForm({ ...form, purchaseRate: e.target.value })}
                            placeholder="ex: 1200"
                            className="flex-1 text-[13px] p-2 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                          />
                          <div className="w-32">
                            <CustomSelect
                              size="sm"
                              value={form.isPurchaseTaxInclusive ? "WITH" : "WITHOUT"}
                              onChange={(val: any) =>
                                setForm({
                                  ...form,
                                  isPurchaseTaxInclusive: val === "WITH",
                                })
                              }
                              options={[
                                { value: "WITHOUT", label: lang === "gu" ? "Without Tax" : "Without Tax" },
                                { value: "WITH", label: lang === "gu" ? "With Tax" : "With Tax" },
                              ]}
                              triggerClassName="rounded-none border-0 border-l border-slate-300 bg-slate-100 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MRP & GST Tax Rate Row matching Video Frame 065 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Maximum Retail Price (MRP) */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                          <span>
                            {lang === "gu" ? "મહત્તમ છૂટક કિંમત (MRP)" : "Maximum Retail Price (MRP)"}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                            Disc. on MRP: {mrpDiscountText}
                          </span>
                        </label>
                        <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                          <span className="px-3 py-2 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-300 flex items-center">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            value={form.mrp}
                            onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                            placeholder="ex: 2000"
                            className="flex-1 text-[13px] p-2 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                          />
                        </div>
                      </div>

                      {/* GST Tax Rate */}
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "જીએસટી દર (%)" : "GST Tax Rate(%)"}
                        </label>
                        <GstRateInput
                          value={form.taxRate}
                          onChange={(val) => setForm({ ...form, taxRate: val })}
                          lang={lang}
                        />
                      </div>
                    </div>

                    {/* Discount on Sales Price Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "વેચાણ ભાવ પર ડિસ્કાઉન્ટ" : "Discount on Sales Price"}
                        </label>
                        <div className="flex rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:bg-white">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={discountType === "%" ? (form.discountPercent ?? "") : discountAmountInput}
                            onChange={(e) => {
                              const rawVal = e.target.value;
                              const numVal = Number(rawVal) || 0;
                              const salesNum = Number(form.retailPrice) || 0;
                              if (discountType === "%") {
                                const clampedPct = Math.min(100, Math.max(0, numVal));
                                const amt = salesNum > 0 ? ((salesNum * clampedPct) / 100).toFixed(2) : "";
                                setDiscountAmountInput(rawVal === "" ? "" : amt);
                                setForm({ ...form, discountPercent: rawVal, discountType: "%", discountAmount: amt });
                              } else {
                                setDiscountAmountInput(rawVal);
                                const pct = salesNum > 0 ? ((numVal / salesNum) * 100).toFixed(2) : "0";
                                setForm({ ...form, discountPercent: rawVal === "" ? "" : pct, discountType: "₹", discountAmount: rawVal });
                              }
                            }}
                            placeholder={discountType === "%" ? "ex: 10" : "ex: 500"}
                            className="flex-1 text-[13px] p-2 bg-transparent focus:outline-none font-normal text-slate-900 h-10"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextType = discountType === "%" ? "₹" : "%";
                              const salesNum = Number(form.retailPrice) || 0;
                              if (nextType === "₹") {
                                const pct = Number(form.discountPercent) || 0;
                                const amt = salesNum > 0 && pct > 0 ? ((salesNum * pct) / 100).toFixed(2) : "";
                                setDiscountAmountInput(amt);
                              }
                              setDiscountType(nextType);
                              setForm({ ...form, discountType: nextType });
                            }}
                            className="px-3 py-2 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border-l border-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
                            title="Switch between % and ₹ discount"
                          >
                            <span>{discountType}</span>
                          </button>
                        </div>
                        {Number(form.retailPrice) > 0 && (Number(form.discountPercent) > 0 || Number(discountAmountInput) > 0) && (() => {
                          const salesNum = Number(form.retailPrice) || 0;
                          const discAmt = discountType === "₹"
                            ? Number(discountAmountInput) || 0
                            : (salesNum * (Number(form.discountPercent) || 0)) / 100;
                          const finalRate = Math.max(0, salesNum - discAmt);
                          return (
                            <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                              {lang === "gu" ? "ડિસ્કાઉન્ટ પછીનો ભાવ:" : "Rate after discount:"}{" "}
                              <span className="font-bold tabular-nums">
                                ₹ {finalRate.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                              {discountType === "%" && discAmt > 0 && (
                                <span className="text-slate-500 ml-1.5">
                                  (-₹ {discAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                </span>
                              )}
                            </p>
                          );
                        })()}
                      </div>

                      {/* Wholesale Rate Action / Section */}
                      <div className="flex flex-col justify-end">
                        {!showWholesaleRate ? (
                          <button
                            type="button"
                            onClick={() => setShowWholesaleRate(true)}
                            className="text-left text-[13px] font-medium text-indigo-600 hover:text-indigo-800 py-2.5 flex items-center gap-1 cursor-pointer"
                          >
                            <span>+</span>
                            <span>{lang === "gu" ? "જથ્થાબંધ ભાવ (Wholesale Rate)" : "Wholesale Rate"}</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="flex-1 flex rounded-lg border border-slate-300 bg-slate-50 overflow-hidden">
                              <span className="px-2 py-1 text-xs text-slate-500 bg-slate-100">₹</span>
                              <input
                                type="number"
                                step="0.01"
                                placeholder="Wholesale ₹"
                                value={form.wholesalePrice || ""}
                                onChange={(e) =>
                                  setForm({ ...form, wholesalePrice: e.target.value })
                                }
                                className="w-full text-[13px] p-1.5 bg-transparent focus:outline-none font-normal h-10"
                              />
                            </div>
                            <input
                              type="number"
                              placeholder="Min Qty e.g. 10"
                              value={form.minWholesaleQty || ""}
                              onChange={(e) =>
                                setForm({ ...form, minWholesaleQty: e.target.value })
                              }
                              className="w-24 text-[13px] p-1.5 bg-slate-50 border border-slate-300 rounded-lg h-10"
                              title="Minimum wholesale order quantity"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setShowWholesaleRate(false);
                                setForm({ ...form, wholesalePrice: "", minWholesaleQty: "" });
                              }}
                              className="text-slate-400 hover:text-rose-500 p-1 rounded transition-colors"
                              aria-label="Remove wholesale rate"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB: PARTY WISE DISCOUNT (%)                                 */}
                {/* ============================================================ */}
                {activeTab === "party_pricing" && (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    <h3 className="text-[15px] font-semibold text-slate-800">
                      {lang === "gu" ? "પાર્ટી મુજબ ડિસ્કાઉન્ટ (%) ઉમેરો" : "Add Party Wise Discount (%)"}
                    </h3>

                    {/* Top Inputs Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-3.5 bg-slate-50/80 border border-slate-200 rounded-xl">
                      {/* Select Party */}
                      <div className="sm:col-span-6">
                        <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                          {lang === "gu" ? "પાર્ટી પસંદ કરો" : "Select Party"}
                        </label>
                        <CustomCombobox
                          value={selectedPartyId}
                          onChange={(val: any) => setSelectedPartyId(val)}
                          options={[
                            { value: "", label: lang === "gu" ? "પાર્ટી શોધો..." : "Search Party" },
                            ...partiesList.map((p) => ({
                              value: p.id,
                              label: `${p.name} ${p.phone ? `(${p.phone})` : ""}`.trim(),
                            })),
                          ]}
                          placeholder={lang === "gu" ? "પાર્ટી શોધો..." : "Search Party"}
                          triggerClassName="rounded-lg border-slate-300 bg-white font-medium text-slate-700"
                        />
                      </div>

                      {/* Discount (%) */}
                      <div className="sm:col-span-4">
                        <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                          {lang === "gu" ? "ડિસ્કાઉન્ટ (%)" : "Discount (%)"}
                        </label>
                        <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden shadow-2xs focus-within:ring-1 focus-within:ring-purple-500">
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="100"
                            placeholder="ex: 10"
                            value={partyDiscountInput}
                            onChange={(e) => setPartyDiscountInput(e.target.value)}
                            className="w-full text-[13px] p-2 tabular-nums font-normal text-slate-800 focus:outline-none h-10"
                          />
                          <span className="px-3 py-2 text-xs text-purple-700 font-bold bg-purple-50 border-l border-slate-200 select-none">
                            %
                          </span>
                        </div>
                      </div>

                      {/* Add Button */}
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => {
                            const discPct = Number(partyDiscountInput);
                            if (!selectedPartyId || partyDiscountInput === "" || isNaN(discPct) || discPct < 0 || discPct > 100) return;
                            const pt = partiesList.find((p) => p.id === selectedPartyId);
                            if (!pt) return;

                            const baseSales = Number(form.retailPrice) || 0;
                            const effectivePrice = baseSales > 0 ? Number((baseSales * (1 - discPct / 100)).toFixed(2)) : undefined;

                            const newRule: PartyWisePriceRule = {
                              partyId: pt.id,
                              partyName: pt.name + (pt.phone ? ` (${pt.phone})` : ""),
                              discountPercent: discPct,
                              ...(effectivePrice !== undefined ? { price: effectivePrice } : {}),
                            };

                            const currentList = form.partyWisePrices || [];
                            const existingIndex = currentList.findIndex((r) => r.partyId === pt.id);
                            let updated: PartyWisePriceRule[];
                            if (existingIndex >= 0) {
                              updated = [...currentList];
                              updated[existingIndex] = newRule;
                            } else {
                              updated = [...currentList, newRule];
                            }

                            setForm({ ...form, partyWisePrices: updated });
                            if (initialData?.id) {
                              setItemPartyPrices(initialData.id, updated, form.name || initialData.name);
                            }
                            setSelectedPartyId("");
                            setPartyDiscountInput("");
                          }}
                          disabled={!selectedPartyId || partyDiscountInput === "" || Number(partyDiscountInput) < 0 || Number(partyDiscountInput) > 100}
                          className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-xs rounded-lg transition-all shadow-2xs cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-1 h-10"
                        >
                          <span>+</span>
                          <span>{lang === "gu" ? "ઉમેરો" : "Add"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white shadow-2xs">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#FAFBFD] border-b border-slate-200 text-slate-600 font-bold">
                          <tr>
                            <th className="py-2.5 px-4 font-medium text-slate-700">
                              {lang === "gu" ? "પાર્ટીનું નામ" : "Party Name"}
                            </th>
                            <th className="py-2.5 px-4 font-medium text-slate-700">
                              {lang === "gu" ? "ડિસ્કાઉન્ટ (%)" : "Discount (%)"}
                            </th>
                            <th className="py-2.5 px-4 font-medium text-slate-700">
                              {lang === "gu" ? "વેચાણ ભાવ" : "Effective Price"}
                            </th>
                            <th className="py-2.5 px-4 text-right w-16"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {/* Row 1: All Parties Default */}
                          <tr className="bg-slate-50/40">
                            <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                              <Globe className="w-3.5 h-3.5 text-slate-500" />
                              <span>{lang === "gu" ? "બધી પાર્ટીઓ (ડિફોલ્ટ)" : "All Parties (Default)"}</span>
                            </td>
                            <td className="py-3 px-4 tabular-nums font-medium text-slate-700">
                              {Number(form.discountPercent || 0)}%
                            </td>
                            <td className="py-3 px-4 tabular-nums font-medium text-slate-900">
                              ₹ {Number(form.retailPrice || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </td>
                            <td className="py-3 px-4 text-right text-[11px] text-slate-400 font-medium italic">
                              {lang === "gu" ? "ડિફોલ્ટ" : "Default"}
                            </td>
                          </tr>

                          {/* Dynamic rows: Specific Party Discounts */}
                          {(form.partyWisePrices || []).map((pp) => {
                            const baseSales = Number(form.retailPrice || 0);
                            const pct =
                              pp.discountPercent !== undefined
                                ? Number(pp.discountPercent)
                                : baseSales > 0 && pp.price !== undefined
                                  ? Number((((baseSales - Number(pp.price)) / baseSales) * 100).toFixed(2))
                                  : 0;
                            const effectiveAmt =
                              baseSales > 0
                                ? baseSales * (1 - pct / 100)
                                : Number(pp.price || 0);
                            return (
                            <tr key={pp.partyId} className="hover:bg-purple-50/30 transition-colors">
                              <td className="py-3 px-4 font-medium text-slate-800 flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-purple-600" />
                                <span>{pp.partyName}</span>
                              </td>
                              <td className="py-3 px-4 tabular-nums font-semibold text-purple-700">
                                {pct}%
                              </td>
                              <td className="py-3 px-4 tabular-nums font-medium text-slate-900">
                                ₹ {effectiveAmt.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const currentList = form.partyWisePrices || [];
                                    const updated = currentList.filter((r) => r.partyId !== pp.partyId);
                                    setForm({
                                      ...form,
                                      partyWisePrices: updated,
                                    });
                                    if (initialData?.id) {
                                      setItemPartyPrices(initialData.id, updated, form.name || initialData.name);
                                    }
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Delete party discount"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ============================================================ */}
                {/* TAB 4: CUSTOM FIELDS (Brand, Model, Size, Description)       */}
                {/* ============================================================ */}
                {activeTab === "custom" && (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "બ્રાન્ડ / ઉત્પાદક" : "Brand / Manufacturer"}
                        </label>
                        <input
                          type="text"
                          value={form.brand}
                          onChange={(e) => setForm({ ...form, brand: e.target.value })}
                          placeholder="e.g. Raymond, Tata, Amul, Samsung"
                          className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                          {lang === "gu" ? "મોડેલ / વેરિઅન્ટ" : "Model / Variant"}
                        </label>
                        <input
                          type="text"
                          value={form.model}
                          onChange={(e) => setForm({ ...form, model: e.target.value })}
                          placeholder="e.g. Slim Fit, Series 5, XL"
                          className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                        {lang === "gu" ? "કદ / રંગ / સ્પેસિફિકેશન" : "Size / Color / Specification"}
                      </label>
                      <input
                        type="text"
                        value={form.sizeColor}
                        onChange={(e) => setForm({ ...form, sizeColor: e.target.value })}
                        placeholder="e.g. Size: 32 / Color: Navy Blue"
                        className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                        Item Image URL &amp; Tags
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="url"
                          value={form.imageUrl || ""}
                          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                          placeholder="https://example.com/item-image.jpg"
                          className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                        />
                        <input
                          type="text"
                          value={form.tags || ""}
                          onChange={(e) => setForm({ ...form, tags: e.target.value })}
                          placeholder="Tags (comma-separated, e.g. Fast-Moving, Festive)"
                          className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800 h-10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1.5 uppercase tracking-wide">
                        {lang === "gu" ? "વર્ણન / નોંધ (Description / Bill Remarks)" : "Item Description / Bill Notes"}
                      </label>
                      <textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder={lang === "gu" ? "ઇન્વોઇસ પર દર્શાવવા માટે વિશેષ નોંધ..." : "Additional item specifications or bill notes..."}
                        className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 font-medium text-slate-800"
                      />
                    </div>

                    <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-purple-900 block">
                          {lang === "gu" ? "સક્રિય આઇટમ સ્થિતિ" : "Item Status"}
                        </span>
                        <span className="text-[11px] text-purple-700">
                          {lang === "gu" ? "ઇન્વોઇસ અને બિલિંગમાં આ આઇટમ પસંદ કરી શકાય" : "Item is active and available in billing and catalog"}
                        </span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isActive}
                          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                          className="w-4 h-4 accent-purple-600 rounded"
                        />
                        <span className="text-xs font-bold text-purple-900">
                          {form.isActive ? (lang === "gu" ? "સક્રિય (Active)" : "Active") : (lang === "gu" ? "નિષ્ક્રિય (Inactive)" : "Inactive")}
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer matching Screencast Video (Cancel on left, Navigation & Save on right) */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50/80 border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl border border-slate-300 transition-colors cursor-pointer"
                >
                  {lang === "gu" ? "રદ કરો (Cancel)" : "Cancel"}
                </button>

                <div className="flex items-center gap-2.5">
                  {/* Previous Tab button */}
                  {currentTabIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(tabs[currentTabIndex - 1].id)}
                      className="h-9 px-3 text-[13px] font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors cursor-pointer"
                    >
                      ← {lang === "gu" ? "પાછળ" : "Previous"}
                    </button>
                  )}

                  {/* Next Tab button */}
                  {currentTabIndex < tabs.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(tabs[currentTabIndex + 1].id)}
                      className="h-9 px-3 text-[13px] font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors cursor-pointer"
                    >
                      {lang === "gu" ? "આગળ" : "Next"} →
                    </button>
                  )}

                  {/* Save Item button with spinner matching video */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-9 px-3.5 text-[13px] font-medium text-white bg-purple-600 hover:bg-purple-700 active:bg-purple-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>{lang === "gu" ? "સાચવી રહ્યું છે..." : "Creating Item..."}</span>
                      </>
                    ) : (
                      <span>
                        {isEditMode
                          ? lang === "gu"
                            ? "સુધારો સાચવો"
                            : "Update Item"
                          : lang === "gu"
                          ? "વસ્તુ સાચવો"
                          : "Save Item"}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Barcode Sticker Preview Modal */}
      <ItemBarcodeModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        barcode={form.barcode || "63611559163"}
        itemName={form.name || (lang === "gu" ? "નવી આઇટમ" : "New Item")}
        salesPrice={Number(form.retailPrice) || 0}
        companyName={companyName}
        lang={lang}
      />
    </>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalContent, document.body);
}
