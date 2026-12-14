"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../../context/auth-context";
import { apiClient, extractList } from "../../../lib/api-client";
import { Modal } from "../../../components/ui/modal";
import { Badge } from "../../../components/ui/badge";
import { DataTable, ColumnDef } from "../../../components/ui/data-table";
import { StockQuantityDisplay } from "../../../components/inventory/stock-quantity-display";
import {
  Pencil,
  SlidersHorizontal,
  Tag,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Sparkles,
  BarChart2,
  Gift,
  X,
  Check,
  Package,
  Library,
  Layers,
  ChevronDown,
  ShieldAlert,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { CustomCombobox } from "@/components/ui/dropdown-system";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import { Calendar } from "lucide-react";
import { ItemStepModal, ItemFormData, PartyOption } from "./components/item-step-modal";
import { ItemBarcodeModal } from "./components/item-barcode-modal";
import { AdjustStockModal } from "./components/adjust-stock-modal";
import { getItemPartyPrices, setItemPartyPrices } from "../../../lib/party-item-pricing";
import { ImportWizardModal } from "../../../components/imports/import-wizard-modal";
import { ImportModuleType } from "@billing/shared-types";
import { ItemDetailView } from "./components/item-detail-view";

interface Item {
  id: string;
  type: "PRODUCT" | "SERVICE";
  name: string;
  nameGujarati?: string;
  sku?: string;
  barcode?: string;
  hsnCode: string;
  taxRate: number;
  retailPrice: number;
  mrp?: number;
  purchaseRate?: number;
  wholesalePrice?: number;
  minStockLevel?: number;
  currentStock?: number;
  trackBatches?: boolean;
  trackSerialNo?: boolean;
  isActive: boolean;
  openingBatchNumber?: string;
  openingMfgDate?: string;
  openingExpiryDate?: string;
  batches?: Array<{
    id: string;
    batchNumber: string;
    mfgDate?: string;
    expiryDate?: string;
  }>;
  categoryId?: string | null;
  primaryUomId?: string;
  secondaryUomId?: string | null;
  conversionFactor?: number | null;
  primaryUom?: {
    id: string;
    name: string;
    code: string;
    symbol?: string;
  };
}

interface Unit {
  id: string;
  name: string;
  code: string;
}

interface Category {
  id: string;
  name: string;
}

interface Warehouse {
  id: string;
  name: string;
  isDefault?: boolean;
}

const QUICK_UNIT_PRESETS = [
  { name: "Pieces", code: "PCS", decimalPlaces: 0 },
  { name: "Numbers", code: "NOS", decimalPlaces: 0 },
  { name: "Boxes", code: "BOX", decimalPlaces: 0 },
  { name: "Kilograms", code: "KGS", decimalPlaces: 2 },
  { name: "Grams", code: "GMS", decimalPlaces: 2 },
  { name: "Meters", code: "MTR", decimalPlaces: 2 },
  { name: "Litres", code: "LTR", decimalPlaces: 2 },
  { name: "Bags", code: "BAG", decimalPlaces: 0 },
  { name: "Packs", code: "PAC", decimalPlaces: 0 },
  { name: "Dozens", code: "DOZ", decimalPlaces: 0 },
];

type DateRangePreset =
  | "ALL"
  | "TODAY"
  | "YESTERDAY"
  | "THIS_WEEK"
  | "LAST_WEEK"
  | "THIS_MONTH"
  | "PREV_MONTH"
  | "THIS_QUARTER"
  | "PREV_QUARTER"
  | "CURRENT_FY"
  | "PREV_FY"
  | "LAST_30_DAYS"
  | "LAST_365_DAYS"
  | "CUSTOM";

const DATE_PRESET_LABELS: Record<DateRangePreset, string> = {
  ALL: "All Time",
  TODAY: "Today",
  YESTERDAY: "Yesterday",
  THIS_WEEK: "This Week",
  LAST_WEEK: "Last Week",
  THIS_MONTH: "This Month",
  PREV_MONTH: "Previous Month",
  THIS_QUARTER: "This Quarter",
  PREV_QUARTER: "Previous Quarter",
  CURRENT_FY: "Current Fiscal Year",
  PREV_FY: "Previous Fiscal Year",
  LAST_30_DAYS: "Last 30 Days",
  LAST_365_DAYS: "Last 365 Days",
  CUSTOM: "Custom Range",
};

function toIsoDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function rangeForPreset(
  preset: DateRangePreset,
  customStart: string,
  customEnd: string
): { startDate?: string; endDate?: string } {
  if (preset === "ALL") return {};
  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (preset === "TODAY") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (preset === "YESTERDAY") {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    start = new Date(y.getFullYear(), y.getMonth(), y.getDate());
    end = start;
  } else if (preset === "THIS_WEEK") {
    const d = new Date(now);
    const day = d.getDay() || 7;
    d.setDate(d.getDate() - day + 1);
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  } else if (preset === "LAST_WEEK") {
    const d = new Date(now);
    const day = d.getDay() || 7;
    d.setDate(d.getDate() - day - 6);
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const e = new Date(start);
    e.setDate(e.getDate() + 6);
    end = e;
  } else if (preset === "THIS_MONTH") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (preset === "PREV_MONTH") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    end = new Date(now.getFullYear(), now.getMonth(), 0);
  } else if (preset === "THIS_QUARTER") {
    const q = Math.floor(now.getMonth() / 3);
    start = new Date(now.getFullYear(), q * 3, 1);
  } else if (preset === "PREV_QUARTER") {
    const q = Math.floor(now.getMonth() / 3);
    const pq = q === 0 ? 3 : q - 1;
    const py = q === 0 ? now.getFullYear() - 1 : now.getFullYear();
    start = new Date(py, pq * 3, 1);
    end = new Date(py, pq * 3 + 3, 0);
  } else if (preset === "LAST_30_DAYS") {
    const d = new Date(now);
    d.setDate(d.getDate() - 30);
    start = d;
  } else if (preset === "LAST_365_DAYS") {
    const d = new Date(now);
    d.setDate(d.getDate() - 365);
    start = d;
  } else if (preset === "CURRENT_FY") {
    const yr = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    start = new Date(yr, 3, 1);
  } else if (preset === "PREV_FY") {
    const yr = now.getMonth() >= 3 ? now.getFullYear() - 1 : now.getFullYear() - 2;
    start = new Date(yr, 3, 1);
    end = new Date(yr + 1, 2, 31);
  } else if (preset === "CUSTOM") {
    return {
      startDate: customStart || undefined,
      endDate: customEnd || undefined,
    };
  }

  return {
    startDate: start ? toIsoDateStr(start) : undefined,
    endDate: end ? toIsoDateStr(end) : undefined,
  };
}

function ItemActionMenu({
  item,
  isOpen,
  menuPosition,
  onToggle,
  onClose,
  lang,
  onEdit,
  onAdjustStock,
  onBarcode,
  onDelete,
  canEdit = true,
  canAdjustStock = true,
  canDelete = true,
}: {
  item: Item;
  isOpen: boolean;
  menuPosition: { openUp: boolean; top?: number; bottom?: number; right: number } | null;
  onToggle: (pos: { openUp: boolean; top?: number; bottom?: number; right: number }) => void;
  onClose: () => void;
  lang: "en" | "gu";
  onEdit: () => void;
  onAdjustStock: () => void;
  onBarcode: () => void;
  onDelete: () => void;
  canEdit?: boolean;
  canAdjustStock?: boolean;
  canDelete?: boolean;
}) {
  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isOpen) {
      onClose();
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const spaceBelowViewport = window.innerHeight - rect.bottom;
      const spaceAboveViewport = rect.top;

      // Menu is ~180px tall. Open upward only when viewport space below is tight and space above is sufficient.
      const shouldOpenUp = spaceBelowViewport < 200 && spaceAboveViewport > 200;
      const right = Math.max(8, window.innerWidth - rect.right);

      onToggle(
        shouldOpenUp
          ? { openUp: true, bottom: window.innerHeight - rect.top + 4, right }
          : { openUp: false, top: rect.bottom + 4, right }
      );
    }
  };

  const dropdownContent =
    isOpen && menuPosition ? (
      <div
        data-action-menu="true"
        style={{
          position: "fixed",
          top: menuPosition.top,
          bottom: menuPosition.bottom,
          right: menuPosition.right,
          zIndex: 9999,
        }}
        className={`${menuPosition.openUp ? "origin-bottom-right" : "origin-top-right"
          } w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-1 text-xs divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-100`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="py-1">
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit();
              }}
              className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
            >
              <Pencil className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.75} />
              <span>{lang === "gu" ? "સુધારો (Edit)" : "Edit Item"}</span>
            </button>
          )}
          {canAdjustStock && item.type === "PRODUCT" && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onAdjustStock();
              }}
              className="w-full text-left h-9 px-3 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-indigo-600 shrink-0" strokeWidth={1.75} />
              <span>{lang === "gu" ? "સ્ટોક એડજસ્ટ કરો" : "Adjust Stock"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onBarcode();
            }}
            className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
          >
            <Tag className="w-4 h-4 text-slate-500 shrink-0" strokeWidth={1.75} />
            <span>{lang === "gu" ? "બારકોડ સ્ટીકર" : "Barcode Sticker"}</span>
          </button>
        </div>
        {canDelete && (
          <div className="py-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete();
              }}
              className="w-full text-left h-9 px-3 hover:bg-rose-50 text-rose-600 flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4 text-rose-500 shrink-0" strokeWidth={1.75} />
              <span>{lang === "gu" ? "કાઢી નાખો" : "Delete"}</span>
            </button>
          </div>
        )}
      </div>
    ) : null;

  return (
    <div
      data-action-menu="true"
      className={`relative inline-block text-left ${isOpen ? "z-30" : ""}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={handleToggle}
        className={`w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer text-base font-bold ${isOpen ? "bg-slate-100 text-slate-800 shadow-2xs" : ""
          }`}
        title="Options"
      >
        ⋮
      </button>

      {typeof document !== "undefined" && dropdownContent
        ? createPortal(dropdownContent, document.body)
        : dropdownContent}
    </div>
  );
}


export default function ItemsPage({ initialItemId }: { initialItemId?: string } = {}) {
  const { lang, tenantContext, currentCompany, hasPermission } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [openingStockValueCache, setOpeningStockValueCache] = useState<
    Record<string, { qty: number; value: number }>
  >({});
  const [openingStockMap, setOpeningStockMap] = useState<
    Record<string, { qty: number; value: number }>
  >({});
  const [stockSummaryValuationMap, setStockSummaryValuationMap] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    if (!tenantContext.companyId || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(
        `item_opening_stock_val_${tenantContext.companyId}`
      );
      if (raw) {
        setOpeningStockValueCache(JSON.parse(raw));
      }
    } catch {
      // ignore storage errors
    }
  }, [tenantContext.companyId]);

  const persistOpeningStockValue = useCallback(
    (itemId: string, qty: number, value: number | null) => {
      setOpeningStockValueCache((prev) => {
        const next = { ...prev };
        if (value === null || Number.isNaN(value)) {
          delete next[itemId];
        } else {
          next[itemId] = { qty, value };
        }
        if (tenantContext.companyId && typeof window !== "undefined") {
          try {
            localStorage.setItem(
              `item_opening_stock_val_${tenantContext.companyId}`,
              JSON.stringify(next)
            );
          } catch {
            // ignore storage errors
          }
        }
        return next;
      });
    },
    [tenantContext.companyId]
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initialItemId || null);
  const [directItem, setDirectItem] = useState<Item | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [parties, setParties] = useState<PartyOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialItemId) {
      setSelectedItemId(initialItemId);
    } else if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sel = params.get("selectedId");
      if (sel) {
        setSelectedItemId(sel);
      }
    }
  }, [initialItemId]);

  useEffect(() => {
    if (!selectedItemId) {
      setDirectItem(null);
      return;
    }
    const found = items.find((i) => i.id === selectedItemId);
    if (found) {
      setDirectItem(found);
    } else {
      apiClient
        .get<Item>(`/masters/items/${selectedItemId}`)
        .then((res) => setDirectItem(res))
        .catch(() => setDirectItem(null));
    }
  }, [selectedItemId, items]);

  const activeSelectedItem = directItem || items.find((i) => i.id === selectedItemId) || null;

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const [showPromoBanner, setShowPromoBanner] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [uomFilter, setUomFilter] = useState<string>("ALL");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [isBulkMenuOpen, setIsBulkMenuOpen] = useState(false);
  const [dateRangePreset, setDateRangePreset] = useState<DateRangePreset>("ALL");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isReportsMenuOpen, setIsReportsMenuOpen] = useState(false);
  const [dateFilteredItemIds, setDateFilteredItemIds] = useState<Set<string> | null>(null);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const dateRange = useMemo(
    () => rangeForPreset(dateRangePreset, customStartDate, customEndDate),
    [dateRangePreset, customStartDate, customEndDate]
  );

  // Modals & Action States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [adjustStockItem, setAdjustStockItem] = useState<Item | null>(null);
  const [barcodeModalItem, setBarcodeModalItem] = useState<Item | null>(null);

  // Quick Add Category & Unit (UOM) Shortcut Modals
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameGu, setNewCategoryNameGu] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryModalError, setCategoryModalError] = useState<string | null>(null);

  const [isAddUnitModalOpen, setIsAddUnitModalOpen] = useState(false);
  const [newUnitForm, setNewUnitForm] = useState({ name: "", code: "", decimalPlaces: 0 });
  const [isCreatingUnit, setIsCreatingUnit] = useState(false);
  const [unitModalError, setUnitModalError] = useState<string | null>(null);
  const [activeActionMenu, setActiveActionMenu] = useState<{
    id: string;
    openUp: boolean;
    top?: number;
    bottom?: number;
    right: number;
  } | null>(null);

  // Multi-Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Single Delete Confirmation Modal
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Success Notification
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Close row action dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-action-menu="true"]')) {
        return;
      }
      setActiveActionMenu(null);
      setIsBulkMenuOpen(false);
      setIsReportsMenuOpen(false);
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setIsDatePickerOpen(false);
      }
    };
    const handleScroll = () => {
      setActiveActionMenu(null);
    };
    window.addEventListener("click", handleClickOutside);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("click", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, []);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Units, categories, warehouses, and parties do not depend on the search box.
  // Reloading them on every keystroke was a second full round of API calls.
  const catalogCompanyRef = useRef<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const companyId = tenantContext.companyId || "";
    const shouldLoadCatalog = catalogCompanyRef.current !== companyId;
    try {
      const [itemsRes, summaryRes, movementRes, unitsRes, catsRes, whRes, partiesRes]: any = await Promise.all([
        apiClient.get("/masters/items", {
          search: searchTerm || undefined,
          type: typeFilter !== "ALL" ? typeFilter : undefined,
        }),
        apiClient
          .get(
            "/reports/stock-summary",
            dateRange.endDate ? { asOfDate: dateRange.endDate } : undefined
          )
          .catch(() => null),
        apiClient
          .get("/reports/stock-movement", {
            itemId: "all",
            fromDate: dateRange.startDate || "2020-01-01",
            ...(dateRange.endDate ? { toDate: dateRange.endDate } : {}),
          })
          .catch(() => null),
        shouldLoadCatalog ? apiClient.get("/masters/units") : Promise.resolve(null),
        shouldLoadCatalog ? apiClient.get("/masters/categories") : Promise.resolve(null),
        shouldLoadCatalog
          ? apiClient.get("/masters/warehouses").catch(() => [])
          : Promise.resolve(null),
        shouldLoadCatalog
          ? apiClient.get("/masters/parties").catch(() => [])
          : Promise.resolve(null),
      ]);

      setItems(extractList(itemsRes));

      // Tally-style Moving Average closing stock valuation from /reports/stock-summary
      const summaryRows: any[] = summaryRes?.items || (Array.isArray(summaryRes) ? summaryRes : []);
      if (summaryRows.length > 0) {
        const valMap: Record<string, number> = {};
        for (const r of summaryRows) {
          const id = r.itemId || r.id;
          if (id) {
            valMap[id] = Number(r.totalValuation ?? r.valuation ?? 0);
          }
        }
        setStockSummaryValuationMap(valMap);
      }

      // True Opening Stock Qty & Value from OPENING stock transactions
      const movementTxs: any[] = movementRes?.transactions || movementRes?.entries || [];
      const activeIdsInRange = new Set<string>();
      const opMap: Record<string, { qty: number; value: number }> = {};
      for (const tx of movementTxs) {
        const id = tx.itemId || tx.item?.id;
        if (!id) continue;
        activeIdsInRange.add(id);
        if (String(tx.transactionType || tx.type || "").toUpperCase() !== "OPENING") continue;
        const q = Number(tx.quantity || 0);
        const v = Number(tx.valuation ?? tx.totalValuation ?? q * Number(tx.rate ?? tx.valuationRate ?? 0));
        if (!opMap[id]) {
          opMap[id] = { qty: 0, value: 0 };
        }
        opMap[id].qty += q;
        opMap[id].value += v;
      }
      setOpeningStockMap(opMap);
      setDateFilteredItemIds(dateRangePreset === "ALL" ? null : activeIdsInRange);
      if (shouldLoadCatalog) {
        setUnits(
          extractList(unitsRes).map((u: any) => ({
            ...u,
            code: u.symbol || u.code || u.uqcCode || "",
            symbol: u.symbol || u.code || u.uqcCode || "",
          }))
        );
        setCategories(extractList(catsRes));
        setWarehouses(extractList(whRes));
        setParties(extractList(partiesRes));
        catalogCompanyRef.current = companyId;
      }
    } catch (err: any) {
      setError(err.message || "Failed to load item catalog.");
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, typeFilter, tenantContext.companyId, dateRange.startDate, dateRange.endDate, dateRangePreset]);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchData();
    }
  }, [tenantContext.companyId, fetchData]);

  const handleOpenCreateModal = () => {
    setIsModalOpen(true);
  };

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
      retailPrice: Number(data.retailPrice) || 0,
      salesPrice: Number(data.retailPrice) || 0,
      mrp: Number(data.mrp) || Number(data.retailPrice) || 0,
      purchaseRate: Number(data.purchaseRate) || 0,
      purchasePrice: Number(data.purchaseRate) || 0,
      wholesalePrice: data.wholesalePrice ? Number(data.wholesalePrice) : undefined,
      minStockLevel: data.enableLowStockWarning ? (Number(data.minStockLevel) || 0) : 0,
      openingStock: data.type === "PRODUCT" ? Number(data.openingStock) || 0 : 0,
      openingStockValue:
        data.type === "PRODUCT" && data.openingStockValue !== "" && data.openingStockValue !== undefined
          ? Number(data.openingStockValue)
          : undefined,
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
    if (createdItem?.id && data.type === "PRODUCT") {
      const hasVal =
        data.openingStockValue !== "" && data.openingStockValue !== undefined;
      persistOpeningStockValue(
        createdItem.id,
        Number(data.openingStock) || 0,
        hasVal ? Number(data.openingStockValue) : null
      );
    }
    if (createdItem?.id && data.partyWisePrices && data.partyWisePrices.length > 0) {
      setItemPartyPrices(createdItem.id, data.partyWisePrices, data.name);
    }

    setIsModalOpen(false);
    setSuccessMessage(
      lang === "gu"
        ? "આઇટમ સફળતાપૂર્વક સાચવવામાં આવી છે!"
        : "Item created successfully!"
    );
    await fetchData();
  };

  const handleOpenEditModal = async (item: Item) => {
    try {
      const res: any = await apiClient.get(`/masters/items/${item.id}`);
      if (res && (res.data || res.id)) {
        const fullItem = res.data || res;
        setEditingItem(fullItem);
        setIsEditModalOpen(true);
        return;
      }
    } catch (err) {
      console.warn("Could not fetch full item details, using item from list:", err);
    }
    setEditingItem(item);
    setIsEditModalOpen(true);
  };

  const editInitialData = useMemo<Partial<ItemFormData> | undefined>(() => {
    if (!editingItem) return undefined;
    const defaultWh =
      warehouses.find((w) => w.isDefault)?.id || warehouses[0]?.id || "";
    const firstBatch = (editingItem.batches && editingItem.batches[0]) || null;
    const batchNum = editingItem.openingBatchNumber || firstBatch?.batchNumber || "";
    const mfg = (editingItem.openingMfgDate || firstBatch?.mfgDate || "").split("T")[0];
    const exp = (editingItem.openingExpiryDate || firstBatch?.expiryDate || "").split("T")[0];

    const cachedOpening = openingStockValueCache[editingItem.id];
    const backendOpening = openingStockMap[editingItem.id];
    const openingQty =
      cachedOpening !== undefined
        ? cachedOpening.qty
        : backendOpening !== undefined
          ? backendOpening.qty
          : editingItem.currentStock !== undefined
            ? Number(editingItem.currentStock)
            : 0;
    const apiOpeningVal = (editingItem as any).openingStockValue;
    const purchaseRateVal = Number(
      editingItem.purchaseRate ?? (editingItem as any).purchasePrice ?? 0
    );
    const resolvedOpeningStockValue =
      apiOpeningVal !== undefined && apiOpeningVal !== null && apiOpeningVal !== ""
        ? Number(apiOpeningVal)
        : cachedOpening !== undefined
          ? cachedOpening.value
          : backendOpening !== undefined
            ? Number(backendOpening.value.toFixed(2))
            : openingQty > 0 && purchaseRateVal > 0
              ? Number((openingQty * purchaseRateVal).toFixed(2))
              : "";

    return {
      id: editingItem.id,
      type: editingItem.type,
      name: editingItem.name,
      nameGujarati: editingItem.nameGujarati || "",
      sku: editingItem.sku || "",
      barcode: editingItem.barcode || "",
      hsnCode: editingItem.hsnCode || "1006",
      primaryUomId:
        editingItem.primaryUomId || editingItem.primaryUom?.id || units[0]?.id || "",
      secondaryUomId: editingItem.secondaryUomId || "",
      conversionFactor: Number(editingItem.conversionFactor) || 1,
      categoryId: editingItem.categoryId || "",
      taxRate: Number(editingItem.taxRate) || 0,
      retailPrice: Number(editingItem.retailPrice ?? (editingItem as any).salesPrice ?? "") || "",
      mrp: Number(editingItem.mrp ?? editingItem.retailPrice ?? (editingItem as any).salesPrice ?? "") || "",
      purchaseRate: Number(editingItem.purchaseRate ?? (editingItem as any).purchasePrice ?? "") || "",
      wholesalePrice: Number(editingItem.wholesalePrice ?? "") || "",
      openingStock: openingQty,
      openingStockValue: resolvedOpeningStockValue,
      asOfDate: new Date().toISOString().split("T")[0],
      warehouseId: defaultWh,
      minStockLevel: Number(editingItem.minStockLevel ?? 10),
      enableLowStockWarning: Number(editingItem.minStockLevel || 0) > 0,
      trackBatches: Boolean(editingItem.trackBatches || batchNum || mfg || exp),
      trackSerialNo: Boolean(editingItem.trackSerialNo),
      openingBatchNumber: batchNum,
      openingMfgDate: mfg,
      openingExpiryDate: exp,
      isActive: editingItem.isActive !== false,
      partyWisePrices: getItemPartyPrices(editingItem.id),
    };
  }, [editingItem, units, warehouses, openingStockValueCache, openingStockMap]);

  const handleUpdateItemStep = async (data: ItemFormData) => {
    if (!editingItem) return;

    await apiClient.put(`/masters/items/${editingItem.id}`, {
      type: data.type,
      name: data.name.trim(),
      nameGujarati: data.nameGujarati?.trim() || undefined,
      sku: data.sku?.trim() || undefined,
      barcode: data.barcode?.trim() || undefined,
      hsnCode: data.hsnCode.trim(),
      primaryUomId: data.primaryUomId || undefined,
      secondaryUomId: data.secondaryUomId || undefined,
      conversionFactor: data.conversionFactor ? Number(data.conversionFactor) : undefined,
      categoryId: data.categoryId || undefined,
      taxRate: Number(data.taxRate) || 0,
      retailPrice: Number(data.retailPrice) || 0,
      salesPrice: Number(data.retailPrice) || 0,
      mrp: Number(data.mrp) || Number(data.retailPrice) || 0,
      purchaseRate: Number(data.purchaseRate) || 0,
      purchasePrice: Number(data.purchaseRate) || 0,
      wholesalePrice: data.wholesalePrice ? Number(data.wholesalePrice) : undefined,
      openingStock:
        data.openingStock !== undefined && data.openingStock !== ""
          ? Number(data.openingStock)
          : undefined,
      openingStockValue:
        data.type === "PRODUCT" && data.openingStockValue !== "" && data.openingStockValue !== undefined
          ? Number(data.openingStockValue)
          : undefined,
      openingStockDate: data.asOfDate || undefined,
      warehouseId: data.warehouseId || undefined,
      minStockLevel: data.enableLowStockWarning ? (Number(data.minStockLevel) || 0) : 0,
      openingBatchNumber: data.openingBatchNumber ? data.openingBatchNumber.trim() : undefined,
      openingMfgDate: data.openingMfgDate || undefined,
      openingExpiryDate: data.openingExpiryDate || undefined,
      trackBatches:
        data.type === "PRODUCT"
          ? Boolean(data.trackBatches || data.openingBatchNumber || data.openingMfgDate || data.openingExpiryDate)
          : false,
      trackSerialNo: Boolean(data.trackSerialNo),
      isActive: Boolean(data.isActive),
    });

    if (data.type === "PRODUCT") {
      const hasVal =
        data.openingStockValue !== "" && data.openingStockValue !== undefined;
      persistOpeningStockValue(
        editingItem.id,
        Number(data.openingStock) || 0,
        hasVal ? Number(data.openingStockValue) : null
      );
    }

    if (data.partyWisePrices) {
      setItemPartyPrices(editingItem.id, data.partyWisePrices, editingItem.name);
    }

    setIsEditModalOpen(false);
    setEditingItem(null);
    setSuccessMessage(
      lang === "gu"
        ? "આઇટમ અને સ્ટોક સફળતાપૂર્વક સુધારવામાં આવી છે!"
        : "Item and stock updated successfully!"
    );
    await fetchData();
  };

  const handleAddNewCategory = async (catName: string, catNameGu?: string) => {
    const res: any = await apiClient.post("/masters/categories", {
      name: catName.trim(),
      nameGujarati: catNameGu?.trim() || undefined,
    });
    const newCat = res?.data || res;
    const catItem: Category = {
      id: newCat.id,
      name: newCat.name,
    };
    setCategories((prev) =>
      prev.some((c) => c.id === catItem.id) ? prev : [...prev, catItem]
    );
    return catItem;
  };

  const handleAddNewUnit = async (unitData: {
    name: string;
    code: string;
    decimalPlaces?: number;
  }) => {
    const normalizedCode = unitData.code.trim().toUpperCase();
    const res: any = await apiClient.post("/masters/units", {
      name: unitData.name.trim(),
      code: normalizedCode,
      symbol: normalizedCode,
      uqcCode: normalizedCode,
      decimalPlaces: Number(unitData.decimalPlaces) || 0,
    });
    const newUom = res?.data || res;
    const unitItem: Unit = {
      id: newUom.id,
      name: newUom.name,
      code: newUom.symbol || newUom.code || newUom.uqcCode || normalizedCode,
    };
    setUnits((prev) =>
      prev.some((u) => u.id === unitItem.id) ? prev : [...prev, unitItem]
    );
    return unitItem;
  };

  const handleCreateCategoryShortcut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setCategoryModalError(null);
    setIsCreatingCategory(true);
    try {
      const created = await handleAddNewCategory(newCategoryName, newCategoryNameGu);
      setIsAddCategoryModalOpen(false);
      setNewCategoryName("");
      setNewCategoryNameGu("");
      setSuccessMessage(
        lang === "gu"
          ? `શ્રેણી "${created.name}" સફળતાપૂર્વક ઉમેરાઈ!`
          : `Category "${created.name}" added successfully!`
      );
    } catch (err: any) {
      setCategoryModalError(
        lang === "gu" && err.messageGujarati
          ? err.messageGujarati
          : err.message || "Failed to create category."
      );
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const handleCreateUnitShortcut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitForm.name.trim() || !newUnitForm.code.trim()) return;
    setUnitModalError(null);
    setIsCreatingUnit(true);
    try {
      const created = await handleAddNewUnit(newUnitForm);
      setIsAddUnitModalOpen(false);
      setNewUnitForm({ name: "", code: "", decimalPlaces: 0 });
      setSuccessMessage(
        lang === "gu"
          ? `એકમ "${created.name} (${created.code})" સફળતાપૂર્વક ઉમેરાયો!`
          : `Unit "${created.name} (${created.code})" added successfully!`
      );
    } catch (err: any) {
      setUnitModalError(
        lang === "gu" && err.messageGujarati
          ? err.messageGujarati
          : err.message || "Failed to create unit."
      );
    } finally {
      setIsCreatingUnit(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res: any = await apiClient.delete(
        `/items/${itemToDelete.id}?force=true`
      );

      setItems((prev) => prev.filter((it) => it.id !== itemToDelete.id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(itemToDelete.id);
        return next;
      });

      const msg =
        lang === "gu" && res?.messageGujarati
          ? res.messageGujarati
          : res?.message ||
          (lang === "gu"
            ? "આઇટમ સફળતાપૂર્વક કાઢી નાખવામાં આવી."
            : "Item deleted successfully.");

      setSuccessMessage(msg);
      if (selectedItemId === itemToDelete.id) {
        setSelectedItemId(null);
      }
      setItemToDelete(null);
      await fetchData();
    } catch (err: any) {
      setDeleteError(
        lang === "gu" && err.messageGujarati
          ? err.messageGujarati
          : err.message || "Failed to delete item."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleting(true);
    setDeleteError(null);
    try {
      const idsArray = Array.from(selectedIds);
      const res: any = await apiClient.post("/masters/items/bulk-delete", {
        ids: idsArray,
        force: true,
      });

      const deletedSet = new Set(idsArray);
      setItems((prev) => prev.filter((it) => !deletedSet.has(it.id)));
      setSelectedIds(new Set());
      setIsBulkDeleteModalOpen(false);

      const msg =
        lang === "gu" && res?.messageGujarati
          ? res.messageGujarati
          : res?.message ||
          (lang === "gu"
            ? `${idsArray.length} વસ્તુઓ સફળતાપૂર્વક કાઢી નાખવામાં આવી.`
            : `${idsArray.length} items deleted successfully.`);

      setSuccessMessage(msg);
      await fetchData();
    } catch (err: any) {
      setDeleteError(
        lang === "gu" && err.messageGujarati
          ? err.messageGujarati
          : err.message || "Failed to delete selected items."
      );
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const getItemOpeningStock = useCallback(
    (it: Item): { qty: number; value: number } => {
      if (it.type !== "PRODUCT") return { qty: 0, value: 0 };
      const cached = openingStockValueCache[it.id];
      if (cached) return cached;
      const backendOpening = openingStockMap[it.id];
      if (backendOpening) return backendOpening;
      const qty = Number(it.currentStock || 0);
      const rate = Number(
        it.purchaseRate ??
        (it as any).purchasePrice ??
        (it as any).costPrice ??
        (it as any).lastPurchasePrice ??
        it.retailPrice ??
        0
      );
      return { qty, value: qty * rate };
    },
    [openingStockValueCache, openingStockMap]
  );

  const getItemStockValue = useCallback((it: Item): number => {
    if (it.type !== "PRODUCT") return 0;
    const qty = Number(it.currentStock || 0);
    if (qty <= 0) return 0;

    // If Opening Stock Value was just saved and stock hasn't moved since opening
    const cached = openingStockValueCache[it.id];
    if (cached && qty === cached.qty) {
      return cached.value;
    }

    // Tally-style Moving Average valuation from /reports/stock-summary
    if (stockSummaryValuationMap[it.id] !== undefined) {
      return stockSummaryValuationMap[it.id];
    }

    const backendOpening = openingStockMap[it.id];
    if (backendOpening && qty === backendOpening.qty) {
      return backendOpening.value;
    }

    const rate = Number(
      it.purchaseRate ??
      (it as any).purchasePrice ??
      (it as any).costPrice ??
      (it as any).lastPurchasePrice ??
      it.retailPrice ??
      0
    );
    return qty * rate;
  }, [openingStockValueCache, stockSummaryValuationMap, openingStockMap]);

  const totalStockValue = useMemo(() => {
    return items.reduce((acc, it) => acc + getItemStockValue(it), 0);
  }, [items, getItemStockValue]);

  const lowStockCount = useMemo(() => {
    return items.filter(
      (it) =>
        it.type === "PRODUCT" &&
        Number(it.minStockLevel || 0) > 0 &&
        Number(it.currentStock || 0) <= Number(it.minStockLevel || 0)
    ).length;
  }, [items]);

  const displayItems = useMemo(() => {
    return items.filter((it) => {
      if (typeFilter !== "ALL" && it.type !== typeFilter) return false;
      if (statusFilter === "ACTIVE" && !it.isActive) return false;
      if (statusFilter === "INACTIVE" && it.isActive) return false;
      if (categoryFilter !== "ALL" && it.categoryId !== categoryFilter) return false;
      if (uomFilter !== "ALL" && it.primaryUomId !== uomFilter && it.primaryUom?.id !== uomFilter) return false;
      if (
        lowStockOnly &&
        (it.type !== "PRODUCT" ||
          Number(it.minStockLevel || 0) === 0 ||
          Number(it.currentStock || 0) > Number(it.minStockLevel || 0))
      ) {
        return false;
      }
      if (dateRangePreset !== "ALL" && dateFilteredItemIds) {
        const hasMovement = dateFilteredItemIds.has(it.id);
        const createdRaw = (it as any).createdAt || (it as any).updatedAt;
        let inCreatedRange = false;
        if (createdRaw) {
          const dStr = String(createdRaw).slice(0, 10);
          const afterStart = !dateRange.startDate || dStr >= dateRange.startDate;
          const beforeEnd = !dateRange.endDate || dStr <= dateRange.endDate;
          inCreatedRange = afterStart && beforeEnd;
        }
        if (!hasMovement && !inCreatedRange) {
          return false;
        }
      }
      return true;
    });
  }, [items, typeFilter, statusFilter, categoryFilter, uomFilter, lowStockOnly, dateRangePreset, dateFilteredItemIds, dateRange.startDate, dateRange.endDate]);

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(displayItems.map((it) => it.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const isAllSelected =
    displayItems.length > 0 &&
    displayItems.every((it) => selectedIds.has(it.id));
  const isSomeSelected = selectedIds.size > 0 && !isAllSelected;

  const itemColumns = useMemo<ColumnDef<Item>[]>(
    () => [
      {
        id: "select",
        header: (
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={isAllSelected}
              ref={(el) => {
                if (el) el.indeterminate = isSomeSelected;
              }}
              onChange={(e) => handleSelectAll(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
              title={lang === "gu" ? "બધા પસંદ કરો" : "Select All"}
            />
          </div>
        ),
        className: "w-10 text-center",
        cell: (it) => (
          <div
            className="flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={selectedIds.has(it.id)}
              onChange={() => handleToggleSelect(it.id)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
            />
          </div>
        ),
      },
      {
        id: "name",
        header: lang === "gu" ? "વસ્તુનું નામ" : "Item Name",
        accessorKey: "name",
        sortable: true,
        cell: (it) => (
          <div
            className="cursor-pointer group py-1"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedItemId(it.id);
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.set("selectedId", it.id);
                window.history.pushState({}, "", url.toString());
              }
            }}
          >
            <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {it.name}
            </div>
            {lang === "gu" && it.nameGujarati && (
              <div className="text-[11px] font-normal text-slate-500">
                {it.nameGujarati}
              </div>
            )}
          </div>
        ),
      },
      {
        id: "sku",
        header: lang === "gu" ? "આઇટમ કોડ" : "Item Code",
        accessorFn: (it) => it.sku || it.barcode || "-",
        sortable: true,
        className: "typo-invoice-no text-slate-600",
        cell: (it) => {
          const code = it.sku || it.barcode;
          if (!code) return <span className="text-slate-400">-</span>;
          return <span className="typo-invoice-no text-slate-700">{code}</span>;
        },
      },
      {
        id: "hsnCode",
        header: lang === "gu" ? "HSN કોડ" : "HSN Code",
        accessorKey: "hsnCode",
        sortable: true,
        className: "typo-invoice-no text-slate-600 whitespace-nowrap",
        cell: (it) => {
          if (!it.hsnCode) return <span className="text-slate-400">-</span>;
          return <span className="typo-invoice-no text-slate-700 whitespace-nowrap">{it.hsnCode}</span>;
        },
      },
      {
        id: "uom",
        header: lang === "gu" ? "એકમ (UOM)" : "Unit (UOM)",
        sortable: true,
        accessorFn: (it) =>
          it.primaryUom?.symbol ||
          it.primaryUom?.code ||
          it.primaryUom?.name ||
          (it as any).unit ||
          "",
        className: "whitespace-nowrap",
        cell: (it) => {
          const uom =
            it.primaryUom?.symbol ||
            it.primaryUom?.code ||
            it.primaryUom?.name ||
            (it as any).unit;
          if (!uom) return <span className="text-slate-400">-</span>;
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 whitespace-nowrap">
              {uom}
            </span>
          );
        },
      },
      {
        id: "openingStock",
        header: lang === "gu" ? "પ્રારંભિક સ્ટોક" : "Opening Stock",
        sortable: true,
        accessorFn: (it) => (it.type === "PRODUCT" ? getItemOpeningStock(it).qty : -1),
        cell: (it) => {
          if (it.type !== "PRODUCT") return <span className="text-slate-400">-</span>;
          const opening = getItemOpeningStock(it);
          return (
            <div className="whitespace-nowrap">
              <span className="font-medium text-slate-800 tabular-nums">
                {opening.qty.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </span>
              {opening.value > 0 && (
                <span className="ml-1.5 text-[11px] text-slate-500 tabular-nums">
                  (₹ {opening.value.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })})
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "stock",
        header: lang === "gu" ? "સ્ટોક જથ્થો" : "Stock QTY",
        sortable: true,
        accessorFn: (it) => (it.type === "PRODUCT" ? Number(it.currentStock || 0) : -1),
        cell: (it) => (
          <StockQuantityDisplay
            quantity={it.currentStock}
            uom={it.primaryUom?.code || it.primaryUom?.symbol || (it as any).unit || "PCS"}
            minStockLevel={it.minStockLevel}
            isService={it.type === "SERVICE"}
            lang={lang}
            hideUom
          />
        ),
      },
      {
        id: "retailPrice",
        header: lang === "gu" ? "વેચાણ ભાવ" : "Selling Price",
        accessorKey: "retailPrice",
        sortable: true,
        cell: (it) => {
          const price = Number(it.retailPrice);
          if (!price) return <span className="text-slate-400">-</span>;
          return (
            <span className="typo-table-amount text-slate-800">
              ₹ {price.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </span>
          );
        },
      },
      {
        id: "purchaseRate",
        header: lang === "gu" ? "ખરીદ ભાવ" : "Purchase Price",
        accessorKey: "purchaseRate",
        sortable: true,
        cell: (it) => {
          const price = Number(it.purchaseRate ?? (it as any).purchasePrice ?? (it as any).costPrice ?? (it as any).lastPurchasePrice ?? 0);
          if (!price) return <span className="text-slate-400">-</span>;
          return (
            <span className="typo-table-amount text-slate-800 whitespace-nowrap">
              ₹ {price.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </span>
          );
        },
      },
      {
        id: "stockValue",
        header: lang === "gu" ? "સ્ટોક કિંમત" : "Stock Value",
        sortable: true,
        accessorFn: (it) => (it.type === "PRODUCT" ? getItemStockValue(it) : -1),
        cell: (it) => {
          if (it.type !== "PRODUCT") return <span className="text-slate-400">-</span>;
          const val = getItemStockValue(it);
          return (
            <span className="typo-table-amount font-semibold text-slate-900 whitespace-nowrap">
              ₹ {val.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "w-12 text-center",
        cell: (it) => {
          const isOpen = activeActionMenu?.id === it.id;
          return (
            <ItemActionMenu
              item={it}
              isOpen={isOpen}
              menuPosition={isOpen ? activeActionMenu : null}
              onToggle={(pos) =>
                setActiveActionMenu(isOpen ? null : { id: it.id, ...pos })
              }
              onClose={() => setActiveActionMenu(null)}
              lang={lang}
              onEdit={() => handleOpenEditModal(it)}
              onAdjustStock={() => setAdjustStockItem(it)}
              onBarcode={() => setBarcodeModalItem(it)}
              onDelete={() => setItemToDelete(it)}
              canEdit={hasPermission("items", "edit")}
              canAdjustStock={hasPermission("items", "adjust_stock")}
              canDelete={hasPermission("items", "delete")}
            />
          );
        },
      },
    ],
    [
      lang,
      selectedIds,
      isAllSelected,
      isSomeSelected,
      activeActionMenu,
      getItemOpeningStock,
      getItemStockValue,
    ]
  );

  if (!hasPermission("items", "view")) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[50vh] bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center mb-4 shadow-xs">
          <ShieldAlert className="w-7 h-7" strokeWidth={1.8} />
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-1">
          {lang === "gu" ? "પ્રવેશ પ્રતિબંધિત છે" : "Access Restricted"}
        </h2>
        <p className="text-sm text-slate-500 max-w-md mb-6">
          {lang === "gu"
            ? "તમારી પાસે માલસામાન (Items / Inventory) જોવાની પરવાનગી નથી. કૃપા કરીને તમારા વ્યવસાય એડમિનિસ્ટ્રેટરનો સંપર્ક કરો."
            : "You do not have permission to view Items & Inventory. Please contact your organization administrator."}
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 bg-[#1677E8] hover:bg-[#1268D3] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          {lang === "gu" ? "ડેશબોર્ડ પર પાછા જાઓ" : "Return to Dashboard"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activeSelectedItem ? (
        <ItemDetailView
          item={activeSelectedItem as any}
          allItems={items as any}
          onSelectItem={(id) => {
            setSelectedItemId(id);
            if (typeof window !== "undefined") {
              const url = new URL(window.location.href);
              url.searchParams.set("selectedId", id);
              window.history.pushState({}, "", url.toString());
            }
          }}
          onBack={() => {
            setSelectedItemId(null);
            if (typeof window !== "undefined") {
              const url = new URL(window.location.href);
              url.searchParams.delete("selectedId");
              window.history.pushState({}, "", url.toString());
            }
          }}
          onEdit={(it) => handleOpenEditModal(it as Item)}
          onAdjustStock={(it) => setAdjustStockItem(it as Item)}
          onBarcode={(it) => setBarcodeModalItem(it as Item)}
          onDelete={(it) => setItemToDelete(it as Item)}
          onCreateItem={handleOpenCreateModal}
          parties={parties}
          categories={categories}
          lang={lang}
        />
      ) : (
        <>
          {/* ============================================================ */}
          {/* 1. TOP HEADER BAR matching myownBillBook                        */}
          {/* ============================================================ */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="typo-page-title text-[#182230]">
              {lang === "gu" ? "વસ્તુઓ (Items)" : "Items"}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              {/* Bulk Actions Dropdown */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setIsBulkMenuOpen(!isBulkMenuOpen)}
                  className="h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5 text-slate-600 shrink-0" strokeWidth={1.75} />
                  <span>Bulk Actions</span>
                  {selectedIds.size > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 bg-purple-100 text-purple-700 rounded-full text-[10px] font-bold">
                      {selectedIds.size}
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" strokeWidth={2} />
                </button>
                {isBulkMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-xs divide-y divide-slate-100">
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsBulkMenuOpen(false);
                          handleSelectAll(true);
                        }}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <Check className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={2} /> Select All Items
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsBulkMenuOpen(false);
                          handleSelectAll(false);
                        }}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <X className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={2} /> Deselect All
                      </button>
                    </div>
                    <div className="py-1">
                      {hasPermission("items", "delete") && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsBulkMenuOpen(false);
                            if (selectedIds.size === 0) {
                              alert(lang === "gu" ? "કૃપા કરીને પહેલાં વસ્તુઓ પસંદ કરો" : "Please select items first");
                              return;
                            }
                            setIsBulkDeleteModalOpen(true);
                          }}
                          className="w-full text-left h-9 px-3 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" strokeWidth={1.75} /> Delete Selected ({selectedIds.size})
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Import Excel Button */}
              {hasPermission("items", "create") && (
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="h-9 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-medium rounded-lg shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>{lang === "gu" ? "એક્સેલ ઈમ્પોર્ટ" : "Import Excel"}</span>
                </button>
              )}

              {/* Reports Dropdown */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setIsBulkMenuOpen(false);
                    setIsReportsMenuOpen((prev) => !prev);
                  }}
                  className="h-9 px-3 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <BarChart2 className="w-3.5 h-3.5 text-slate-600 shrink-0" strokeWidth={1.75} />
                  <span>{lang === "gu" ? "રિપોર્ટ્સ" : "Reports"}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" strokeWidth={2} />
                </button>
                {isReportsMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-xs divide-y divide-slate-100">
                    <div className="py-1">
                      <Link
                        href="/reports?tab=stock-summary"
                        onClick={() => setIsReportsMenuOpen(false)}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-medium"
                      >
                        <BarChart2 className="w-3.5 h-3.5 text-purple-600 shrink-0" strokeWidth={1.75} />
                        <span>{lang === "gu" ? "સ્ટોક સિલક રિપોર્ટ" : "Stock Summary"}</span>
                      </Link>
                      <Link
                        href="/reports?tab=item-sales-report"
                        onClick={() => setIsReportsMenuOpen(false)}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-medium"
                      >
                        <BarChart2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" strokeWidth={1.75} />
                        <span>{lang === "gu" ? "આઇટમ મુજબ વેચાણ" : "Item-Wise Sales"}</span>
                      </Link>
                      <Link
                        href="/reports?tab=low-stock-alert"
                        onClick={() => setIsReportsMenuOpen(false)}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-medium"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" strokeWidth={1.75} />
                        <span>{lang === "gu" ? "ઓછા સ્ટોકની ચેતવણી" : "Low Stock Report"}</span>
                      </Link>
                      <Link
                        href="/reports?tab=stock-movement"
                        onClick={() => setIsReportsMenuOpen(false)}
                        className="w-full text-left h-9 px-3 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-medium"
                      >
                        <Package className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={1.75} />
                        <span>{lang === "gu" ? "સ્ટોક હિલચાલ" : "Stock Movements"}</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Create Item Primary CTA */}
              {hasPermission("items", "create") && (
                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="h-9 px-4 bg-[#5c56df] hover:bg-[#4d47d4] text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>+ {lang === "gu" ? "નવી વસ્તુ" : "Create Item"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Success Banner */}
          {successMessage && (
            <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 typo-card-desc text-emerald-800 font-medium rounded-xl shadow-xs">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2} />
                <span>{successMessage}</span>
              </div>
              <button
                onClick={() => setSuccessMessage(null)}
                className="text-emerald-600 hover:text-emerald-800 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 typo-card-desc text-rose-700 font-medium rounded-xl">
              {error}
            </div>
          )}

          {/* Promo Offer Banner */}
          {showPromoBanner && (
            <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <Gift className="w-6 h-6 text-amber-600 shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="typo-card-heading text-slate-900">
                    {lang === "gu" ? "તમારા માલ પર ઑફર્સ અને ડિસ્કાઉન્ટ સ્કીમ શરૂ કરો" : "Launch Offers on Your Items"}
                  </p>
                  <p className="typo-card-desc text-slate-600">
                    {lang === "gu" ? "ગ્રાહકોને આકર્ષવા માટે જથ્થાબંધ ડિસ્કાઉન્ટ અને સ્કીમ ભાવ સેટ કરો" : "Boost sales with volume discounts, seasonal prices and wholesale customer rates"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleOpenCreateModal()}
                  className="h-9 px-3 bg-white hover:bg-slate-50 text-slate-800 typo-btn-secondary rounded-lg border border-slate-200 shadow-2xs transition-all cursor-pointer"
                >
                  Create Offer Now
                </button>
                <button
                  onClick={() => setShowPromoBanner(false)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* 2. TOP STOCK KPI CARDS matching myownBillBook                  */}
          {/* ============================================================ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Stock Value Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 typo-card-heading text-slate-600">
                  <svg className="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span>{lang === "gu" ? "સ્ટોક કિંમત" : "Stock Value"}</span>
                  <span className="cursor-help text-slate-400" title="Total stock valuation based on purchase rates">ⓘ</span>
                </div>
                <p className="typo-kpi text-slate-900 mt-2">
                  ₹ {totalStockValue.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                </p>
              </div>
              <span className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer text-sm">↗</span>
            </div>

            {/* Low Stock Card */}
            <div
              onClick={() => setLowStockOnly(!lowStockOnly)}
              className={`p-5 rounded-xl border shadow-xs flex items-center justify-between cursor-pointer transition-all ${lowStockOnly
                  ? "bg-amber-50/60 border-amber-300 ring-2 ring-amber-400/40"
                  : "bg-white border-slate-200 hover:border-slate-300"
                }`}
            >
              <div>
                <div className="flex items-center gap-1.5 typo-card-heading text-amber-700">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" strokeWidth={1.75} />
                  <span>{lang === "gu" ? "ઓછો સ્ટોક (Low Stock)" : "Low Stock"}</span>
                </div>
                <p className={`typo-kpi mt-2 ${lowStockCount > 0 ? "text-amber-600" : "text-slate-900"}`}>
                  {lowStockCount}
                </p>
              </div>
              <span className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer text-sm">↗</span>
            </div>
          </div>

          {/* ============================================================ */}
          {/* 3. ITEMS CATALOG DATA TABLE matching myownBillBookUI           */}
          {/* ============================================================ */}
          <DataTable<Item>
            data={displayItems}
            columns={itemColumns}
            keyExtractor={(it) => it.id}
            searchPlaceholder={
              lang === "gu"
                ? "સીરીયલ નંબર અથવા નામ દ્વારા શોધો..."
                : "Search by Serial No."
            }
            searchKeys={["name", "sku", "barcode", "hsnCode"]}
            customSearchFn={(it, q) =>
              Boolean(
                it.name.toLowerCase().includes(q) ||
                (it.nameGujarati && it.nameGujarati.toLowerCase().includes(q)) ||
                (it.sku && it.sku.toLowerCase().includes(q)) ||
                (it.barcode && it.barcode.toLowerCase().includes(q)) ||
                (it.hsnCode && it.hsnCode.includes(q))
              )
            }
            isLoading={isLoading}
            lang={lang}
            onRowClick={(it) => {
              setSelectedItemId(it.id);
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.set("selectedId", it.id);
                window.history.pushState({}, "", url.toString());
              }
            }}
            themeColor="purple"
            exportable
            exportFileName="items_catalog"
            filtersSlot={
              <div className="flex items-center gap-2 flex-wrap">
                {/* Category Dropdown with Direct + Add Category Shortcut */}
                <div className="w-44 sm:w-48">
                  <CustomCombobox
                    size="sm"
                    value={categoryFilter}
                    clearable={categoryFilter !== "ALL"}
                    onChange={(val: any) => setCategoryFilter(val || "ALL")}
                    options={[
                      { value: "ALL", label: lang === "gu" ? "બધી કેટેગરી" : "Search Categories" },
                      ...categories.map((c) => ({
                        value: c.id,
                        label: c.name,
                      })),
                    ]}
                    placeholder={lang === "gu" ? "કેટેગરી શોધો" : "Search Categories"}
                    searchPlaceholder={lang === "gu" ? "કેટેગરી શોધો..." : "Search categories..."}
                    triggerClassName="rounded-lg border-slate-300 bg-white text-slate-700 font-medium h-9"
                    panelFooter={
                      hasPermission("items", "create")
                        ? (close) => (
                          <button
                            type="button"
                            onClick={() => {
                              close();
                              setNewCategoryName("");
                              setNewCategoryNameGu("");
                              setCategoryModalError(null);
                              setIsAddCategoryModalOpen(true);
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
                </div>

                {/* Unit (UOM) Dropdown with Direct + Add Unit Shortcut */}
                <div className="w-40 sm:w-44">
                  <CustomCombobox
                    size="sm"
                    value={uomFilter}
                    clearable={uomFilter !== "ALL"}
                    onChange={(val: any) => setUomFilter(val || "ALL")}
                    options={[
                      { value: "ALL", label: lang === "gu" ? "બધા એકમો (UOM)" : "Search Units (UOM)" },
                      ...units.map((u) => ({
                        value: u.id,
                        label: u.code ? `${u.name} (${u.code})` : u.name,
                      })),
                    ]}
                    placeholder={lang === "gu" ? "એકમ શોધો (UOM)" : "Search Units (UOM)"}
                    searchPlaceholder={lang === "gu" ? "એકમ શોધો..." : "Search units..."}
                    triggerClassName="rounded-lg border-slate-300 bg-white text-slate-700 font-medium h-9"
                    panelFooter={
                      hasPermission("items", "create")
                        ? (close) => (
                          <button
                            type="button"
                            onClick={() => {
                              close();
                              setNewUnitForm({ name: "", code: "", decimalPlaces: 0 });
                              setUnitModalError(null);
                              setIsAddUnitModalOpen(true);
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
                </div>

                {/* Date Range Filter Dropdown */}
                <div className="relative" ref={datePickerRef}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDatePickerOpen((prev) => !prev);
                    }}
                    className={`flex items-center gap-2 rounded-lg border h-9 px-3 text-xs font-medium transition-colors shadow-2xs cursor-pointer ${dateRangePreset !== "ALL"
                        ? "border-purple-300 bg-purple-50 text-purple-900 font-semibold"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-purple-600 shrink-0" strokeWidth={1.75} />
                    <span className="whitespace-nowrap">
                      {dateRangePreset === "CUSTOM" && (customStartDate || customEndDate)
                        ? `${customStartDate || "..."} → ${customEndDate || "..."}`
                        : DATE_PRESET_LABELS[dateRangePreset]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>

                  {isDatePickerOpen && (
                    <div
                      className="absolute right-0 sm:left-0 z-30 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="max-h-56 overflow-y-auto py-1">
                        {Object.entries(DATE_PRESET_LABELS)
                          .filter(([key]) => key !== "CUSTOM")
                          .map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                setDateRangePreset(key as DateRangePreset);
                                setIsDatePickerOpen(false);
                              }}
                              className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${dateRangePreset === key
                                  ? "font-bold text-purple-900 bg-purple-50"
                                  : "text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                              <span>{label}</span>
                              {dateRangePreset === key && <Check className="w-3.5 h-3.5 text-purple-600" />}
                            </button>
                          ))}
                      </div>

                      {/* Pinned Custom Range Option (always visible without scrolling) */}
                      <div className="border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          onClick={() => setDateRangePreset("CUSTOM")}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${dateRangePreset === "CUSTOM"
                              ? "font-bold text-purple-900 bg-purple-50"
                              : "text-purple-700 font-medium hover:bg-purple-50/60"
                            }`}
                        >
                          <span>{DATE_PRESET_LABELS.CUSTOM}</span>
                          {dateRangePreset === "CUSTOM" && <Check className="w-3.5 h-3.5 text-purple-600" />}
                        </button>
                      </div>

                      {dateRangePreset === "CUSTOM" && (
                        <div className="border-t border-slate-200 p-3 space-y-2 bg-slate-50 rounded-b-xl">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                              Start Date
                            </label>
                            <CustomDatePicker
                              value={customStartDate}
                              onChange={(val) => setCustomStartDate(val)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                              End Date
                            </label>
                            <CustomDatePicker
                              value={customEndDate}
                              onChange={(val) => setCustomEndDate(val)}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsDatePickerOpen(false)}
                            className="w-full h-8 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Apply Range
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Low Stock Toggle Pill */}
                <button
                  type="button"
                  onClick={() => setLowStockOnly(!lowStockOnly)}
                  className={`h-9 text-xs px-3 rounded-lg border font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs whitespace-nowrap ${lowStockOnly
                      ? "bg-amber-100 text-amber-900 border-amber-300 font-semibold"
                      : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                    }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" strokeWidth={1.75} />
                  <span>Low Stock</span>
                </button>
              </div>
            }
            mobileCardRender={(it) => (
              <div key={it.id} className="p-3.5 hover:bg-slate-50 transition-colors space-y-2 border-b border-slate-100 last:border-b-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(it.id)}
                      onChange={() => handleToggleSelect(it.id)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0 accent-indigo-600"
                    />
                    <span
                      onClick={() => {
                        setSelectedItemId(it.id);
                        if (typeof window !== "undefined") {
                          const url = new URL(window.location.href);
                          url.searchParams.set("selectedId", it.id);
                          window.history.pushState({}, "", url.toString());
                        }
                      }}
                      className="font-semibold text-slate-900 text-sm truncate cursor-pointer hover:text-indigo-600"
                    >
                      {it.name}
                    </span>
                  </div>
                  <Badge variant={it.type === "PRODUCT" ? "info" : "purple"}>{it.type}</Badge>
                </div>
                {lang === "gu" && it.nameGujarati && <p className="text-xs text-slate-500">{it.nameGujarati}</p>}
                <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>Code: {it.sku || it.barcode || "—"}</span>
                  <span>HSN: {it.hsnCode}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">
                      {lang === "gu" ? "વેચાણ ભાવ" : "Selling Price"}
                    </span>
                    <span className="tabular-nums font-bold text-slate-900">
                      ₹{Number(it.retailPrice).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase block">
                      {lang === "gu" ? "સ્ટોક" : "Stock"}
                    </span>
                    <StockQuantityDisplay
                      quantity={it.currentStock}
                      uom={it.primaryUom?.code || it.primaryUom?.symbol || (it as any).unit || "PCS"}
                      minStockLevel={it.minStockLevel}
                      isService={it.type === "SERVICE"}
                      layout="compact"
                      lang={lang}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  {it.type === "PRODUCT" && (
                    <button
                      type="button"
                      onClick={() => setAdjustStockItem(it)}
                      className="px-2.5 py-1 text-[13px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg cursor-pointer flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 shrink-0" strokeWidth={1.75} />
                      <span>Adjust</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(it)}
                    className="px-2.5 py-1 text-[13px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer"
                  >
                    {lang === "gu" ? "સુધારો" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemToDelete(it)}
                    className="px-2.5 py-1 text-[13px] font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg cursor-pointer"
                  >
                    {lang === "gu" ? "કાઢી નાખો" : "Delete"}
                  </button>
                </div>
              </div>
            )}
          />

          {/* ============================================================ */}
          {/* 4. BOTTOM MIGRATION & BULK UPLOAD BANNER                     */}
          {/* ============================================================ */}
          <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50 border border-blue-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 shadow-xs">
                <Package className="w-6 h-6 text-blue-600" strokeWidth={1.75} />
              </div>
              <div>

                <p className="text-xs text-slate-600 mt-0.5">
                  {lang === "gu"
                    ? "પ્રોડક્ટ લાયબ્રેરી અથવા વ્યાપાર, ટેલી, માર્ગ અને બીઝી સોફ્ટવેર માંથી સીધો ડેટા ઇમ્પોર્ટ કરો"
                    : "Bulk Upload items from Product Library or Other Software like Vyapar, Tally, Marg & Busy"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => alert("Product Library: 50,000+ FMCG, Grocery, Hardware & Pharmacy items ready to import!")}
                className="h-9 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[13px] font-medium rounded-xl shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Library className="w-4 h-4 text-slate-600 shrink-0" strokeWidth={1.75} />
                <span>Product Library</span>
              </button>
              <button
                onClick={() => setIsImportModalOpen(true)}
                className="h-9 px-3 bg-[#1677E8] hover:bg-[#1268D3] text-white text-[13px] font-medium rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span>{lang === "gu" ? "એક્સેલ થી અપલોડ કરો" : "Upload Excel / CSV"}</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* ============================================================ */}
      {/* 5. CREATE ITEM STEP MODAL                                    */}
      {/* ============================================================ */}
      <ItemStepModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateItemStep}
        units={units}
        categories={categories}
        warehouses={warehouses}
        parties={parties}
        companyName={currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook"}
        lang={lang}
        onAddCategory={handleAddNewCategory}
        onAddUnit={handleAddNewUnit}
      />

      {/* ============================================================ */}
      {/* 6. EDIT ITEM STEP MODAL (Live Stock Sync)                    */}
      {/* ============================================================ */}
      <ItemStepModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleUpdateItemStep}
        initialData={editInitialData}
        isEditMode={true}
        units={units}
        categories={categories}
        warehouses={warehouses}
        parties={parties}
        companyName={currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook"}
        lang={lang}
        onAddCategory={handleAddNewCategory}
        onAddUnit={handleAddNewUnit}
      />

      {/* ============================================================ */}
      {/* 7. ADJUST STOCK MODAL matching myownBillBook                   */}
      {/* ============================================================ */}
      <AdjustStockModal
        isOpen={!!adjustStockItem}
        onClose={() => setAdjustStockItem(null)}
        item={adjustStockItem}
        warehouses={warehouses}
        onSuccess={async () => {
          await fetchData();
          setSuccessMessage(
            lang === "gu"
              ? "સ્ટોક જથ્થો સફળતાપૂર્વક સુધારવામાં આવ્યો છે!"
              : "Stock quantity adjusted successfully!"
          );
        }}
        lang={lang}
      />

      {/* ============================================================ */}
      {/* 8. BARCODE STICKER PREVIEW MODAL                             */}
      {/* ============================================================ */}
      <ItemBarcodeModal
        isOpen={!!barcodeModalItem}
        onClose={() => setBarcodeModalItem(null)}
        barcode={barcodeModalItem?.barcode || barcodeModalItem?.sku || ""}
        itemName={
          (lang === "gu" && barcodeModalItem?.nameGujarati)
            ? barcodeModalItem.nameGujarati
            : barcodeModalItem?.name || ""
        }
        salesPrice={Number(barcodeModalItem?.retailPrice) || 0}
        companyName={currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook"}
        lang={lang}
      />

      {/* ============================================================ */}
      {/* 9. DELETE ITEM CONFIRMATION MODAL                            */}
      {/* ============================================================ */}
      <Modal
        isOpen={!!itemToDelete}
        onClose={() => {
          if (!isDeleting) {
            setItemToDelete(null);
            setDeleteError(null);
          }
        }}
        title={lang === "gu" ? "વસ્તુ કાઢી નાખવાની ખાતરી" : "Confirm Delete Item"}
        titleGujarati={itemToDelete ? `${itemToDelete.name}` : ""}
        maxWidth="sm"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium rounded-xl">
              {deleteError}
            </div>
          )}

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">{itemToDelete?.name}</span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${itemToDelete?.isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                  }`}
              >
                {itemToDelete?.isActive ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>
            {lang === "gu" && itemToDelete?.nameGujarati && (
              <p className="text-[11px] text-slate-500">{itemToDelete.nameGujarati}</p>
            )}
            <div className="text-[11px] text-slate-500 tabular-nums flex gap-3">
              <span>{itemToDelete?.type}</span>
              {itemToDelete?.sku && <span>SKU: {itemToDelete.sku}</span>}
              {itemToDelete?.hsnCode && <span>HSN: {itemToDelete.hsnCode}</span>}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {lang === "gu"
              ? `શું તમે ખરેખર "${itemToDelete?.name}" વસ્તુને કાઢી નાખવા માંગો છો? આ ક્રિયાથી વસ્તુ ડેટાબેઝમાંથી કાયમ માટે કાઢી નાખવામાં આવશે.`
              : `Are you sure you want to delete "${itemToDelete?.name}"? This item will be permanently removed from the system.`}
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                setItemToDelete(null);
                setDeleteError(null);
              }}
              className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteItem}
              disabled={isDeleting}
              className="h-9 px-3.5 text-[13px] font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 rounded-lg shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{lang === "gu" ? "કાઢી રહ્યું છે..." : "Deleting..."}</span>
                </>
              ) : (
                <span>{lang === "gu" ? "હા, કાઢી નાખો" : "Confirm Delete"}</span>
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* ============================================================ */}
      {/* 10. BULK DELETE CONFIRMATION MODAL                           */}
      {/* ============================================================ */}
      <Modal
        isOpen={isBulkDeleteModalOpen}
        onClose={() => {
          if (!isBulkDeleting) {
            setIsBulkDeleteModalOpen(false);
            setDeleteError(null);
          }
        }}
        title={lang === "gu" ? "પસંદ કરેલ વસ્તુઓ કાઢી નાખવાની ખાતરી" : "Confirm Bulk Delete Items"}
        maxWidth="sm"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium rounded-xl">
              {deleteError}
            </div>
          )}

          <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <svg className="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>
                {lang === "gu"
                  ? `તમે ${selectedIds.size} વસ્તુઓ કાઢી નાખવા માટે પસંદ કરી છે.`
                  : `You have selected ${selectedIds.size} item${selectedIds.size > 1 ? "s" : ""} to delete.`}
              </span>
            </div>
            <p className="text-xs text-rose-700/90 leading-relaxed pl-7">
              {lang === "gu"
                ? `પસંદ કરેલી ${selectedIds.size} આઇટમ્સ ડેટાબેઝમાંથી કાયમ માટે કાઢી નાખવામાં આવશે.`
                : `Selected ${selectedIds.size} item${selectedIds.size > 1 ? "s" : ""} will be permanently removed from the database.`}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={isBulkDeleting}
              onClick={() => {
                setIsBulkDeleteModalOpen(false);
                setDeleteError(null);
              }}
              className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={isBulkDeleting}
              className="h-9 px-3.5 text-[13px] font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 rounded-lg shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isBulkDeleting ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{lang === "gu" ? "કાઢી રહ્યું છે..." : "Deleting..."}</span>
                </>
              ) : (
                <span>
                  {lang === "gu"
                    ? `હા, પસંદ કરેલ ${selectedIds.size} કાઢી નાખો`
                    : `Confirm Delete (${selectedIds.size})`}
                </span>
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Excel / CSV Import Wizard Modal */}
      <ImportWizardModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        preselectedModule={ImportModuleType.ITEMS}
        onSuccess={fetchData}
      />

      {/* Quick Create Category Modal (from Search Categories shortcut) */}
      <Modal
        isOpen={isAddCategoryModalOpen}
        onClose={() => {
          if (!isCreatingCategory) {
            setIsAddCategoryModalOpen(false);
            setCategoryModalError(null);
          }
        }}
        title={lang === "gu" ? "નવી શ્રેણી બનાવો" : "Create New Category"}
        maxWidth="sm"
      >
        <form onSubmit={handleCreateCategoryShortcut} className="space-y-4">
          {categoryModalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
              {categoryModalError}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
              {lang === "gu" ? "શ્રેણીનું નામ *" : "Category Name"}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={lang === "gu" ? "દા.ત. કરિયાણું, ઈલેક્ટ્રોનિક્સ" : "Ex: Electronics, Groceries"}
              className="w-full h-10 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5c56df]/25 focus:border-[#5c56df] text-slate-900"
            />
          </div>

          {lang === "gu" && (
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                નામ ગુજરાતીમાં (વૈકલ્પિક)
              </label>
              <input
                type="text"
                value={newCategoryNameGu}
                onChange={(e) => setNewCategoryNameGu(e.target.value)}
                placeholder="દા.ત. ઈલેક્ટ્રોનિક્સ"
                className="w-full h-10 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5c56df]/25 focus:border-[#5c56df] text-slate-900"
              />
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isCreatingCategory}
              onClick={() => {
                setIsAddCategoryModalOpen(false);
                setCategoryModalError(null);
              }}
              className="h-9 px-4 text-[13px] font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {lang === "gu" ? "રદ કરો" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isCreatingCategory || !newCategoryName.trim()}
              className="h-9 px-5 text-[13px] font-semibold text-white bg-[#5c56df] hover:bg-[#4d47d4] disabled:opacity-50 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              {isCreatingCategory
                ? lang === "gu"
                  ? "ઉમેરાય છે..."
                  : "Adding..."
                : lang === "gu"
                  ? "ઉમેરો (Add)"
                  : "Add"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Create Unit (UOM) Modal (from Search Units shortcut) */}
      <Modal
        isOpen={isAddUnitModalOpen}
        onClose={() => {
          if (!isCreatingUnit) {
            setIsAddUnitModalOpen(false);
            setUnitModalError(null);
          }
        }}
        title={lang === "gu" ? "નવો એકમ (UOM) બનાવો" : "Create New Unit (UOM)"}
        maxWidth="md"
      >
        <form onSubmit={handleCreateUnitShortcut} className="space-y-4">
          {unitModalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
              {unitModalError}
            </div>
          )}

          {/* Quick 1-Click GST Presets */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              {lang === "gu" ? "ઝડપી GST પ્રીસેટ્સ" : "Quick GST Presets"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_UNIT_PRESETS.map((preset) => {
                const alreadyAdded = units.some(
                  (u) => (u.code || "").toUpperCase() === preset.code
                );
                const isSelected = newUnitForm.code.toUpperCase() === preset.code;
                return (
                  <button
                    key={preset.code}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() =>
                      setNewUnitForm({
                        name: preset.name,
                        code: preset.code,
                        decimalPlaces: preset.decimalPlaces,
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${alreadyAdded
                        ? "bg-emerald-50/70 text-emerald-700 border-emerald-200 cursor-default opacity-75"
                        : isSelected
                          ? "bg-[#5c56df] text-white border-[#5c56df] shadow-2xs cursor-pointer"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 cursor-pointer"
                      }`}
                  >
                    {preset.name} ({preset.code}){alreadyAdded ? " ✓" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                {lang === "gu" ? "એકમનું નામ *" : "Unit Name *"}
              </label>
              <input
                type="text"
                required
                autoFocus
                value={newUnitForm.name}
                onChange={(e) => setNewUnitForm({ ...newUnitForm, name: e.target.value })}
                placeholder="Ex: Kilograms, Boxes, Pieces"
                className="w-full h-10 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5c56df]/25 focus:border-[#5c56df] text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
                {lang === "gu" ? "કોડ / સિમ્બોલ *" : "UQC / Symbol Code *"}
              </label>
              <input
                type="text"
                required
                maxLength={10}
                value={newUnitForm.code}
                onChange={(e) =>
                  setNewUnitForm({ ...newUnitForm, code: e.target.value.toUpperCase() })
                }
                placeholder="Ex: KGS, BOX, PCS"
                className="w-full h-10 px-3 text-[13px] font-mono uppercase bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5c56df]/25 focus:border-[#5c56df] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-600 mb-1.5">
              {lang === "gu" ? "દશાંશ અંકો (Decimal Places)" : "Decimal Places"}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((dp) => (
                <button
                  key={dp}
                  type="button"
                  onClick={() => setNewUnitForm({ ...newUnitForm, decimalPlaces: dp })}
                  className={`py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${newUnitForm.decimalPlaces === dp
                      ? "border-[#5c56df] bg-indigo-50 text-[#5c56df]"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                >
                  {dp} {dp === 1 ? "Decimal" : "Decimals"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={isCreatingUnit}
              onClick={() => {
                setIsAddUnitModalOpen(false);
                setUnitModalError(null);
              }}
              className="h-9 px-4 text-[13px] font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {lang === "gu" ? "રદ કરો" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isCreatingUnit || !newUnitForm.name.trim() || !newUnitForm.code.trim()}
              className="h-9 px-5 text-[13px] font-semibold text-white bg-[#5c56df] hover:bg-[#4d47d4] disabled:opacity-50 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              {isCreatingUnit
                ? lang === "gu"
                  ? "ઉમેરાય છે..."
                  : "Adding..."
                : lang === "gu"
                  ? "ઉમેરો (Add)"
                  : "Add"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
