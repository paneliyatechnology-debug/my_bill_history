"use client";

import { DraggableReportTable } from "../../components/reports/draggable-report-table";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/auth-context";
import { apiClient } from "../../lib/api-client";
import { StatusBadge } from "../../components/ui/badge";
import { ReportEmptyState } from "../../components/ui/report-empty-state";
import { ReportsDashboard } from "./components/reports-dashboard";
import { CaSharingModal } from "./components/ca-sharing-modal";
import { EmailExcelModal } from "./components/email-excel-modal";
import { ExportDropdown } from "../../components/ui/export-dropdown";
import { ExportFormat } from "../../lib/export/export-types";
import {
  exportReportData,
  formatPartyLedgerNarration,
} from "./lib/report-export-adapter";
import { DataTablePagination } from "../../components/ui/data-table-pagination";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";
import { formatDate, formatDateForInput, getTodayDate } from "@/lib/date-utils";
import { ReportPrintHeader, ReportPrintFooter } from "@/components/ui/report-print-header";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import {
  ActivityDetailDrawer,
  ActivityEventDetail,
} from "../../components/audit/activity-detail-drawer";
import {
  Star,
  Search,
  X,
  Mail,
  Download,
  Printer,
  AlertTriangle,
  FileText,
  Package,
  Users,
  Tag,
  Warehouse,
  Scale,
  CreditCard,
  RefreshCw,
  Clock,
  TrendingUp,
  Info,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type ReportTab =
  | "sales-register"
  | "sales-summary"
  | "bill-wise-profit"
  | "item-sales-report"
  | "party-sales-report"
  | "sales-returns"
  | "quotations"
  | "delivery-challans"
  | "purchase-register"
  | "purchase-summary"
  | "item-purchase-report"
  | "party-purchase-report"
  | "purchase-returns"
  | "receipt-payment"
  | "outstanding"
  | "party-ledger"
  | "party-aging"
  | "trial-balance"
  | "profit-loss"
  | "balance-sheet"
  | "cash-flow"
  | "daybook"
  | "stock-summary"
  | "stock-movement"
  | "item-batch-report"
  | "low-stock-alert"
  | "expense-category"
  | "audit-trail"
  | "gstr-1"
  | "gstr-3b"
  | "gst-purchase-hsn"
  | "gst-sales-hsn"
  | "hsn-sales-summary";

export const ALL_REPORT_TABS: Array<{
  id: ReportTab;
  label: string;
  labelGu: string;
}> = [
  // Sales
  { id: "sales-register", label: "Sales Register", labelGu: "વેચાણ રજિસ્ટર" },
  { id: "sales-summary", label: "Sales Summary - Staff Wise", labelGu: "વેચાણ સારાંશ" },
  { id: "bill-wise-profit", label: "Bill Wise Profit & Margin", labelGu: "બીલ દીઠ નફો અને માર્જિન" },
  { id: "item-sales-report", label: "Item-Wise Sales", labelGu: "આઇટમ મુજબ વેચાણ" },
  { id: "party-sales-report", label: "Customer-Wise Sales", labelGu: "ગ્રાહક મુજબ વેચાણ" },
  { id: "sales-returns", label: "Sales Returns (Credit Notes)", labelGu: "વેચાણ પરત (ક્રેડિટ નોટ્સ)" },
  { id: "quotations", label: "Quotations & Estimates", labelGu: "અંદાજ / કોટેશન પત્રક" },
  { id: "delivery-challans", label: "Delivery Challans", labelGu: "ડિલિવરી ચલણ રજિસ્ટર" },

  // Purchases
  { id: "purchase-register", label: "Purchase Register", labelGu: "ખરીદ રજિસ્ટર" },
  { id: "purchase-summary", label: "Purchase Summary", labelGu: "ખરીદી સારાંશ પત્રક" },
  { id: "item-purchase-report", label: "Item-Wise Purchase", labelGu: "આઇટમ મુજબ ખરીદી" },
  { id: "party-purchase-report", label: "Supplier-Wise Purchase", labelGu: "વેપારી મુજબ ખરીદી" },
  { id: "purchase-returns", label: "Purchase Returns (Debit Notes)", labelGu: "ખરીદ પરત (ડેબિટ નોટ્સ)" },

  // Inventory / Items
  { id: "stock-summary", label: "Stock Summary", labelGu: "સ્ટોક સિલક રિપોર્ટ" },
  { id: "stock-movement", label: "Stock Movements", labelGu: "સ્ટોક હિલચાલ" },
  { id: "item-batch-report", label: "Item Batch & Expiry", labelGu: "આઇટમ બેચ અને એક્સપાયરી" },
  { id: "low-stock-alert", label: "Low Stock Alert", labelGu: "ઓછા સ્ટોકની ચેતવણી" },

  // Parties
  { id: "party-ledger", label: "Party Statement (Khata)", labelGu: "પાર્ટી ખાતાવહી (લેજર)" },
  { id: "party-aging", label: "Receivables Aging", labelGu: "ઉઘરાણી મુદત વિશ્લેષણ" },
  { id: "outstanding", label: "Outstanding Balances", labelGu: "બાકી સિલક (લેણાં-દેવાં)" },

  // Financial
  { id: "profit-loss", label: "Profit & Loss", labelGu: "નફા-નુકસાન ખાતું" },
  { id: "balance-sheet", label: "Balance Sheet", labelGu: "પાકું સરવૈયું" },
  { id: "trial-balance", label: "Trial Balance", labelGu: "કાચું સરવૈયું" },
  { id: "cash-flow", label: "Cash Flow Statement", labelGu: "રોકડ પ્રવાહ પત્રક" },
  { id: "daybook", label: "Day Book (Rojmel)", labelGu: "રોજમેળ / આવડ" },
  { id: "receipt-payment", label: "Receipt / Payment", labelGu: "આવક / જાવક રજિસ્ટર" },
  { id: "expense-category", label: "Expense Category Report", labelGu: "ખર્ચ કેટેગરી પત્રક" },
  { id: "audit-trail", label: "Audit Trail", labelGu: "ઓડિટ ટ્રેઇલ & ક્રિયા લોગ" },

  // GST
  { id: "gstr-1", label: "GSTR-1 Return Prep", labelGu: "જીએસટીઆર-૧ તૈયારી" },
  { id: "gstr-3b", label: "GSTR-3B Monthly Return", labelGu: "જીએસટીઆર-૩બી પત્રક" },
  { id: "gst-purchase-hsn", label: "GST Purchase (With HSN)", labelGu: "જીએસટી ખરીદી (HSN સાથે)" },
  { id: "gst-sales-hsn", label: "GST Sales (With HSN)", labelGu: "જીએસટી વેચાણ (HSN સાથે)" },
  { id: "hsn-sales-summary", label: "HSN Wise Sales Summary", labelGu: "HSN વાઈઝ વેચાણ સારાંશ" },
];

function formatDisplayDate(dateStr?: string): string {
  return formatDate(dateStr);
}

interface ReportPaginationProps {
  currentPage: number;
  pageSize: number;
  totalEntries: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  lang: "en" | "gu";
}

function ReportPagination({
  currentPage,
  pageSize,
  totalEntries,
  onPageChange,
  onPageSizeChange,
  lang,
}: ReportPaginationProps) {
  return (
    <div className="bg-white border-t border-[#E2E8F0] px-4 py-1 print:hidden" data-print-hide="true">
      <DataTablePagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalRecords={totalEntries}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 25, 50, 100]}
        lang={lang}
        showFirstLast
      />
    </div>
  );
}

export default function ReportsPage({
  defaultDashboard = false,
  initialTab,
}: {
  defaultDashboard?: boolean;
  initialTab?: ReportTab;
} = {}) {
  const router = useRouter();
  const { lang, tenantContext, currentFY, currentCompany, hasPermission } = useAuth();
  const [viewMode, setViewMode] = useState<"dashboard" | "report">(
    initialTab ? "report" : defaultDashboard ? "dashboard" : "dashboard"
  );
  const [isCaModalOpen, setIsCaModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [selectedAuditLog, setSelectedAuditLog] = useState<ActivityEventDetail | null>(null);
  const [isAuditDrawerOpen, setIsAuditDrawerOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([
    "balance-sheet",
    "gstr-1",
    "profit-loss",
    "sales-summary",
  ]);
  const [selectedDatePreset, setSelectedDatePreset] = useState<string>("This FY");
  const [filterPartyQuery, setFilterPartyQuery] = useState<string>("");
  const [filterStaff, setFilterStaff] = useState<string>("ALL");
  const [filterInvoiceType, setFilterInvoiceType] = useState<string>("ALL");
  const [filterInvoiceStatus, setFilterInvoiceStatus] = useState<string>("ALL");
  const [filterTransactionType, setFilterTransactionType] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<ReportTab>(initialTab || "sales-register");

  // Read tab parameter from URL if provided
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as ReportTab;
      if (tabParam) {
        setActiveTab(tabParam);
        setViewMode("report");
      }
    }
  }, []);
  const getEffectiveFyRange = () => {
    const todayStr = getTodayDate();
    const now = new Date();
    const fallbackYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const fyStart = currentFY?.startDate
      ? currentFY.startDate.split("T")[0]
      : `${fallbackYear}-04-01`;
    const fyEnd = currentFY?.endDate ? currentFY.endDate.split("T")[0] : todayStr;
    const effectiveEnd = fyEnd < todayStr ? fyEnd : todayStr;
    return { fyStart, effectiveEnd };
  };

  const [startDate, setStartDate] = useState(() => getEffectiveFyRange().fyStart);
  const [endDate, setEndDate] = useState(() => getEffectiveFyRange().effectiveEnd);

  // Reset pagination whenever report filters or tab changes
  useEffect(() => {
    setReportPage(1);
  }, [filterPartyQuery, filterInvoiceType, filterInvoiceStatus, filterTransactionType, activeTab]);

  const getSearchPlaceholder = (tab: ReportTab) => {
    switch (tab) {
      case "stock-summary":
      case "low-stock-alert":
        return lang === "gu" ? "આઇટમ, કેટેગરી, SKU શોધો..." : "Search Item, Category, SKU...";
      case "stock-movement":
        return lang === "gu" ? "આઇટમ, ગોડાઉન શોધો..." : "Search Item, Godown, Doc...";
      case "item-batch-report":
        return lang === "gu" ? "આઇટમ, બેચ નંબર શોધો..." : "Search Item, Batch #...";
      case "gst-purchase-hsn":
        return lang === "gu" ? "વેપારી, આઇટમ, HSN, બિલ શોધો..." : "Search Party, Item, HSN, Bill...";
      case "gst-sales-hsn":
        return lang === "gu" ? "ગ્રાહક, આઇટમ, HSN, ઇન્વોઇસ શોધો..." : "Search Customer, Item, HSN, Inv...";
      case "purchase-register":
      case "purchase-summary":
      case "party-purchase-report":
      case "purchase-returns":
        return lang === "gu" ? "વેપારી, બિલ નંબર, GSTIN શોધો..." : "Search Supplier, Bill #, GSTIN...";
      case "sales-register":
      case "sales-summary":
      case "bill-wise-profit":
      case "party-sales-report":
      case "quotations":
      case "sales-returns":
        return lang === "gu" ? "ગ્રાહક, ઇન્વોઇસ #, GSTIN શોધો..." : "Search Customer, Inv #, GSTIN...";
      case "item-sales-report":
      case "item-purchase-report":
        return lang === "gu" ? "આઇટમ નામ, કોડ, કેટેગરી શોધો..." : "Search Item Name, Code, Category...";
      case "outstanding":
        return lang === "gu" ? "પાર્ટી, ફોન, GSTIN શોધો..." : "Search Party, Phone, GSTIN...";
      case "daybook":
        return lang === "gu" ? "પાર્ટી, વિગત, વાઉચર શોધો..." : "Search Party, Narration, Voucher...";
      case "audit-trail":
        return lang === "gu" ? "વપરાશકર્તા, ક્રિયા શોધો..." : "Search User, Action, Entity...";
      case "hsn-sales-summary":
        return lang === "gu" ? "HSN કોડ, વર્ણન શોધો..." : "Search HSN Code, Description...";
      case "expense-category":
        return lang === "gu" ? "ખર્ચ કેટેગરી, ગ્રૂપ શોધો..." : "Search Expense Category, Group...";
      case "trial-balance":
        return lang === "gu" ? "ખાતું, ગ્રૂપ શોધો..." : "Search Account, Group...";
      default:
        return lang === "gu" ? "શોધો..." : "Search in report...";
    }
  };

  // Load favorites from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("mybill_favorite_reports");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setFavorites(parsed);
          }
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleFavorite = (tabId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(tabId) ? prev.filter((i) => i !== tabId) : [...prev, tabId];
      try {
        localStorage.setItem("mybill_favorite_reports", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSelectDatePreset = (preset: string) => {
    setSelectedDatePreset(preset);
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayStr = `${yyyy}-${mm}-${dd}`;

    if (preset === "Today") {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "Yesterday") {
      const yest = new Date(now);
      yest.setDate(now.getDate() - 1);
      const yStr = formatDateForInput(yest);
      setStartDate(yStr);
      setEndDate(yStr);
    } else if (preset === "This Week") {
      const d = new Date(now);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      setStartDate(formatDateForInput(monday));
      setEndDate(todayStr);
    } else if (preset === "This Month") {
      setStartDate(`${yyyy}-${mm}-01`);
      setEndDate(todayStr);
    } else if (preset === "Last Month") {
      const first = new Date(yyyy, now.getMonth() - 1, 1);
      const last = new Date(yyyy, now.getMonth(), 0);
      setStartDate(formatDateForInput(first));
      setEndDate(formatDateForInput(last));
    } else if (preset === "Last 30 Days") {
      const past = new Date(now);
      past.setDate(now.getDate() - 30);
      setStartDate(formatDateForInput(past));
      setEndDate(todayStr);
    } else if (preset === "This Quarter") {
      const qMonth = Math.floor(now.getMonth() / 3) * 3 + 1;
      setStartDate(`${yyyy}-${String(qMonth).padStart(2, "0")}-01`);
      setEndDate(todayStr);
    } else if (preset === "This FY") {
      const { fyStart, effectiveEnd } = getEffectiveFyRange();
      setStartDate(fyStart);
      setEndDate(effectiveEnd);
    } else if (preset === "Last FY") {
      const start = currentFY?.startDate ? new Date(currentFY.startDate) : new Date(yyyy, 3, 1);
      const lastStart = new Date(start);
      lastStart.setFullYear(lastStart.getFullYear() - 1);
      const lastEnd = new Date(start);
      lastEnd.setDate(lastEnd.getDate() - 1);
      const local = (date: Date) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      setStartDate(local(lastStart));
      setEndDate(local(lastEnd));
    }
  };

  const [selectedPartyId, setSelectedPartyId] = useState<string>("");
  const [partiesList, setPartiesList] = useState<any[]>([]);
  const [outstandingPartyFilter, setOutstandingPartyFilter] = useState<string>("ALL");
  const [gstr1SubTab, setGstr1SubTab] = useState<"sales" | "credit-notes" | "debit-notes">("sales");
  const [gstr1Page, setGstr1Page] = useState<number>(1);
  const [gstr1PageSize, setGstr1PageSize] = useState<number>(10);
  const [salesReturnsSubTab, setSalesReturnsSubTab] = useState<
    "all" | "item-wise" | "customer-wise" | "reason-wise" | "warehouse-wise" | "gst-schedule" | "credits-refunds"
  >("all");

  // General Report Pagination State
  const [reportPage, setReportPage] = useState<number>(1);
  const [reportPageSize, setReportPageSize] = useState<number>(10);

  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Sync print events to dynamically expand full lists for printing
  useEffect(() => {
    const handleBeforePrint = () => setIsPrinting(true);
    const handleAfterPrint = () => setIsPrinting(false);
    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  const handlePrintReport = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        setIsPrinting(false);
      }, 500);
    }, 120);
  };

  // Helper to slice lists and calculate pagination parameters
  const paginateList = (list: any[]) => {
    const arr = Array.isArray(list) ? list : [];
    const totalEntries = arr.length;
    if (isPrinting) {
      return { paginatedList: arr, safePage: 1, totalPages: 1, totalEntries };
    }
    const totalPages = Math.max(1, Math.ceil(totalEntries / reportPageSize));
    const safePage = Math.min(Math.max(1, reportPage), totalPages);
    const startIdx = (safePage - 1) * reportPageSize;
    const paginatedList = arr.slice(startIdx, startIdx + reportPageSize);
    return { paginatedList, safePage, totalPages, totalEntries };
  };

  // Validation
  const isDateRangeInvalid = startDate > endDate;

  const handleResetDates = () => {
    setStartDate(currentFY?.startDate ? formatDateForInput(currentFY.startDate) : "2026-04-01");
    setEndDate(getTodayDate());
    setReportPage(1);
  };

  // Read URL query params on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const tab = sp.get("tab") as ReportTab | null;
      const pid = sp.get("partyId");
      const ptype = sp.get("partyType");
      if (tab) {
        setActiveTab(tab);
        setReportPage(1);
        setViewMode("report");
      }
      if (pid) setSelectedPartyId(pid);
      if (ptype) setOutstandingPartyFilter(ptype.toUpperCase());
    }
  }, []);

  const tabs = ALL_REPORT_TABS;

  const [navToast, setNavToast] = useState<{
    title: string;
    index: number;
    total: number;
    dir: "next" | "prev";
  } | null>(null);

  useEffect(() => {
    if (!navToast) return;
    const timer = setTimeout(() => {
      setNavToast(null);
    }, 1800);
    return () => clearTimeout(timer);
  }, [navToast]);

  const handleSelectReport = useCallback(
    (tabId: string, extra?: Record<string, string>, replaceUrl = false) => {
      setActiveTab(tabId as ReportTab);
      setReportPage(1);
      if (extra?.partyId) setSelectedPartyId(extra.partyId);
      if (extra?.partyType) setOutstandingPartyFilter(extra.partyType);
      setViewMode("report");
      if (typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        sp.set("tab", tabId);
        if (extra?.partyId) sp.set("partyId", extra.partyId);
        if (extra?.partyType) sp.set("partyType", extra.partyType);
        const newUrl = `${window.location.pathname}?${sp.toString()}`;
        if (replaceUrl) {
          window.history.replaceState({}, "", newUrl);
        } else {
          window.history.pushState({}, "", newUrl);
        }
      }
    },
    []
  );

  const currentIndex = tabs.findIndex((t) => t.id === activeTab);
  const prevTab = tabs[(currentIndex - 1 + tabs.length) % tabs.length] || tabs[0];
  const nextTab = tabs[(currentIndex + 1) % tabs.length] || tabs[0];

  const handleNavigateReport = useCallback(
    (direction: "next" | "prev") => {
      const idx = tabs.findIndex((t) => t.id === activeTab);
      if (idx === -1) return;
      const targetIdx =
        direction === "next"
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
      const targetTab = tabs[targetIdx];
      handleSelectReport(targetTab.id, undefined, true);
      setNavToast({
        title: lang === "gu" && targetTab.labelGu ? targetTab.labelGu : targetTab.label,
        index: targetIdx + 1,
        total: tabs.length,
        dir: direction,
      });
    },
    [activeTab, tabs, handleSelectReport, lang]
  );

  // Keyboard shortcut listener: Left Arrow (Previous Report) and Right Arrow (Next Report)
  useEffect(() => {
    if (viewMode !== "report") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCaModalOpen || isEmailModalOpen) return;

      const target = e.target as HTMLElement | null;
      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (e.key === "ArrowLeft") {
        if (isInput && !e.altKey && !e.ctrlKey) return;
        e.preventDefault();
        handleNavigateReport("prev");
      } else if (e.key === "ArrowRight") {
        if (isInput && !e.altKey && !e.ctrlKey) return;
        e.preventDefault();
        handleNavigateReport("next");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [viewMode, handleNavigateReport, isCaModalOpen, isEmailModalOpen]);

  const handleBackToDashboard = () => {
    setViewMode("dashboard");
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      sp.delete("tab");
      sp.delete("partyId");
      sp.delete("partyType");
      const newQuery = sp.toString();
      window.history.pushState({}, "", newQuery ? `${window.location.pathname}?${newQuery}` : window.location.pathname);
    }
  };

  useEffect(() => {
    if (selectedDatePreset === "This FY" && currentFY?.startDate) {
      const { fyStart, effectiveEnd } = getEffectiveFyRange();
      setStartDate(fyStart);
      setEndDate(effectiveEnd);
    }
  }, [currentFY?.id, currentFY?.startDate, currentFY?.endDate, selectedDatePreset]);

  // Fetch parties if on party-ledger tab
  useEffect(() => {
    async function loadParties() {
      try {
        const res: any = await apiClient.get("/parties");
        const list = Array.isArray(res) ? res : res?.items || res?.data || [];
        setPartiesList(list);
        if (!selectedPartyId && list.length > 0) {
          setSelectedPartyId(list[0].id);
        }
      } catch {
        // ignore
      }
    }
    if (tenantContext.companyId && partiesList.length === 0) {
      loadParties();
    }
  }, [tenantContext.companyId, partiesList.length, selectedPartyId]);

  const fetchReport = useCallback(async () => {
    if (startDate > endDate) {
      setError(
        lang === "gu"
          ? "શરૂઆતની તારીખ અંતિમ તારીખ પછીની ન હોઈ શકે. કૃપા કરીને યોગ્ય તારીખ પસંદ કરો."
          : "Start date cannot be after End date. Please select a valid date range."
      );
      return;
    }

    setIsLoading(true);
    setError(null);
    setReportData(null);

    try {
      let data: any = null;
      const params = {
        startDate,
        endDate,
        fromDate: startDate,
        toDate: endDate,
      };

      switch (activeTab) {
        case "sales-register":
        case "sales-summary":
          data = await apiClient.get("/reports/sales-register", params);
          break;
        case "bill-wise-profit":
          data = await apiClient.get("/reports/bill-wise-profit", params);
          break;
        case "item-sales-report":
          data = await apiClient.get("/reports/item-sales-report", params);
          break;
        case "party-sales-report":
          data = await apiClient.get("/reports/party-sales-report", params);
          break;
        case "sales-returns":
          data = await apiClient.get("/reports/sales-returns", params);
          break;
        case "quotations":
          data = await apiClient.get("/reports/quotations-report", params);
          break;
        case "delivery-challans":
          data = await apiClient.get("/reports/delivery-challans-report", params);
          break;
        case "purchase-register":
        case "purchase-summary":
          data = await apiClient.get("/reports/purchase-register", params);
          break;
        case "item-purchase-report":
          data = await apiClient.get("/reports/item-purchase-report", params);
          break;
        case "party-purchase-report":
          data = await apiClient.get("/reports/party-purchase-report", params);
          break;
        case "purchase-returns":
          data = await apiClient.get("/reports/purchase-returns", params);
          break;
        case "receipt-payment":
          data = await apiClient.get("/reports/receipt-payment-register", params);
          break;
        case "outstanding":
          data = await apiClient.get("/reports/outstanding-balances", {
            asOfDate: endDate,
            partyType: outstandingPartyFilter !== "ALL" ? outstandingPartyFilter : undefined,
          });
          break;
        case "party-ledger":
          if (selectedPartyId) {
            data = await apiClient.get("/reports/party-ledger", {
              partyId: selectedPartyId,
              fromDate: startDate,
              toDate: endDate,
            });
            if (data?.party && !partiesList.some((p) => p.id === data.party.id)) {
              setPartiesList((prev) => [data.party, ...prev]);
            }
          }
          break;
        case "party-aging":
          data = await apiClient.get("/reports/party-aging", {
            asOfDate: endDate,
          });
          break;
        case "trial-balance":
          data = await apiClient.get("/reports/trial-balance", params);
          break;
        case "profit-loss":
          data = await apiClient.get("/reports/profit-and-loss", params);
          break;
        case "balance-sheet":
          data = await apiClient.get("/reports/balance-sheet", params);
          break;
        case "cash-flow":
          data = await apiClient.get("/reports/cash-flow", params);
          break;
        case "daybook":
          data = await apiClient.get("/reports/daybook", { date: endDate });
          break;
        case "stock-summary":
          data = await apiClient.get("/reports/stock-summary", params);
          break;
        case "stock-movement":
          data = await apiClient.get("/reports/stock-movement", params);
          break;
        case "item-batch-report":
          data = await apiClient.get("/reports/batch-expiry-report", params);
          break;
        case "low-stock-alert":
          data = await apiClient.get("/reports/low-stock-alert", params);
          break;
        case "expense-category":
          data = await apiClient.get("/reports/expense-category-report", params);
          break;
        case "audit-trail":
          data = await apiClient.get("/reports/audit-trail", params);
          break;
        case "gstr-1":
          data = await apiClient.get("/reports/gstr-1", params);
          break;
        case "gstr-3b":
          data = await apiClient.get("/reports/gstr-3b", {
            fromDate: startDate,
            toDate: endDate,
          });
          break;
        case "gst-purchase-hsn":
          data = await apiClient.get("/reports/gst-purchase-hsn", params);
          break;
        case "gst-sales-hsn":
          data = await apiClient.get("/reports/gst-sales-hsn", params);
          break;
        case "hsn-sales-summary":
          data = await apiClient.get("/reports/hsn-sales-summary", params);
          break;
        default:
          data = await apiClient.get("/reports/sales-register", params);
          break;
      }
      setReportData(data);
    } catch (err: any) {
      setError(err.message || "Failed to load report from server.");
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, startDate, endDate, selectedPartyId, outstandingPartyFilter, lang, tenantContext.financialYearId]);

  useEffect(() => {
    if (tenantContext.companyId && viewMode === "report") {
      fetchReport();
    }
  }, [tenantContext.companyId, viewMode, fetchReport]);

  // Reset GSTR-1 and Sales Returns pagination when tab or filters change
  useEffect(() => {
    setGstr1Page(1);
    setReportPage(1);
  }, [activeTab, gstr1SubTab, salesReturnsSubTab, startDate, endDate]);

  const handleExportReport = async (format: ExportFormat) => {
    if (!reportData) return;
    await exportReportData({
      tab: activeTab,
      reportData: activeTab === "gstr-1" ? { ...reportData, _activeSubTab: gstr1SubTab } : reportData,
      startDate,
      endDate,
      company: {
        legalName: currentCompany?.legalName,
        tradeName: currentCompany?.tradeName,
        gstin: currentCompany?.gstin,
        city: currentCompany?.city,
      },
      lang,
      format,
    });
  };

  const currentTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];

  if (!hasPermission("reports", "view")) {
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
            ? "તમારી પાસે આ મોડ્યુલ ઍક્સેસ કરવાની પરવાનગી નથી. કૃપા કરીને તમારા વ્યવસાય એડમિનિસ્ટ્રેટરનો સંપર્ક કરો."
            : "You do not have permission to access this module. Please contact your organization administrator."}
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
    <div className="space-y-6 w-full min-w-0 max-w-full pb-16">
      {viewMode === "dashboard" ? (
        <ReportsDashboard
          lang={lang}
          onSelectReport={handleSelectReport}
          onOpenCaSharing={() => setIsCaModalOpen(true)}
          startDate={startDate}
          endDate={endDate}
          preset={selectedDatePreset}
          onPreset={handleSelectDatePreset}
          onCustomRange={(from, to) => {
            setSelectedDatePreset("Custom");
            setStartDate(from);
            setEndDate(to);
          }}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || ""}
          financialYear={currentFY?.name || ""}
        />
      ) : (
        <>
          {/* Authoritative Corporate Print Header (Visible strictly on Print & PDF output) */}
          <ReportPrintHeader
            title={
              activeTab === "gst-purchase-hsn"
                ? "GST Purchase (With HSN)"
                : activeTab === "gst-sales-hsn"
                ? "GST Sales (With HSN)"
                : activeTab === "sales-summary"
                ? "Sales Summary - Staff wise"
                : activeTab === "balance-sheet"
                ? "Balance Sheet (As of Today)"
                : activeTab === "bill-wise-profit"
                ? "Bill Wise Profit"
                : activeTab === "party-ledger"
                ? "Party Statement (Ledger)"
                : activeTab === "daybook"
                ? "Daybook"
                : activeTab === "gstr-1"
                ? "GSTR-1 (Sales)"
                : activeTab === "stock-summary"
                ? "Stock Summary"
                : currentTabMeta.label
            }
            company={currentCompany}
            startDate={startDate}
            endDate={endDate}
            financialYear={currentFY?.name || "2026-27"}
            filterSummary={
              activeTab === "party-ledger" && selectedPartyId
                ? partiesList.find((p) => p.id === selectedPartyId)?.name
                : undefined
            }
          />

          {/* 1. Header matching MyBillBook Report Screen */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 pb-1 print:hidden">
            <div className="flex items-center gap-3 flex-wrap min-w-0">
              <button
                type="button"
                onClick={handleBackToDashboard}
                className="p-1 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                title="Back to Reports Dashboard"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>

              <div className="min-w-0">
              <p className="typo-breadcrumb text-[#64748B]">Reports / {currentTabMeta.label}</p>
              <h1 className="typo-page-title text-[#182230] truncate">
                {activeTab === "gst-purchase-hsn"
                  ? "GST Purchase (With HSN)"
                  : activeTab === "gst-sales-hsn"
                  ? "GST Sales (With HSN)"
                  : activeTab === "sales-summary"
                  ? "Sales Summary - Staff wise"
                  : activeTab === "balance-sheet"
                  ? "Balance Sheet (As of Today)"
                  : activeTab === "bill-wise-profit"
                  ? "Bill Wise Profit"
                  : activeTab === "party-ledger"
                  ? "Party Statement (Ledger)"
                  : activeTab === "daybook"
                  ? "Daybook"
                  : activeTab === "gstr-1"
                  ? "GSTR-1 (Sales)"
                  : activeTab === "stock-summary"
                  ? "Stock Summary"
                  : currentTabMeta.label}
              </h1>
              <p className="text-[12px] text-[#64748B]">{formatDate(startDate)} to {formatDate(endDate)}{currentCompany?.tradeName || currentCompany?.legalName ? ` · ${currentCompany.tradeName || currentCompany.legalName}` : ""}</p>
              </div>

              {/* Favourite Pill Button */}
              <button
                type="button"
                onClick={() => toggleFavorite(activeTab)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                  favorites.includes(activeTab)
                    ? "bg-[#FFFBEB] border-amber-300 text-amber-800"
                    : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    favorites.includes(activeTab)
                      ? "text-[#F59E0B] fill-amber-400"
                      : "text-slate-400"
                  }`}
                />
                <span>Favourite</span>
              </button>
            </div>

            {/* Quick Report Switcher Controls (Keyboard Arrow Left / Right) */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0 bg-white border border-slate-200/90 rounded-xl p-1 shadow-2xs">
              <div className="hidden lg:flex items-center gap-1 text-[11px] text-slate-500 font-medium px-2 py-0.5 border-r border-slate-200">
                <span className="text-slate-400 font-normal">{lang === "gu" ? "કીબોર્ડ:" : "Keys:"}</span>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-slate-100 border border-slate-300 rounded text-slate-600">←</kbd>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-slate-100 border border-slate-300 rounded text-slate-600">→</kbd>
              </div>

              <button
                type="button"
                onClick={() => handleNavigateReport("prev")}
                title={`Previous Report: ${prevTab.label} (Press ← or Alt+←)`}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/70 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === "gu" ? "પાછલું" : "Previous"}</span>
              </button>

              <span className="text-[11px] font-semibold text-slate-500 px-1.5 select-none tabular-nums border-x border-slate-200" title={`Report ${currentIndex + 1} of ${tabs.length}`}>
                {currentIndex + 1} / {tabs.length}
              </span>

              <button
                type="button"
                onClick={() => handleNavigateReport("next")}
                title={`Next Report: ${nextTab.label} (Press → or Alt+→)`}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/70 transition-all cursor-pointer"
              >
                <span className="hidden sm:inline">{lang === "gu" ? "આગલું" : "Next"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Contextual notice banner for Balance Sheet */}
          {activeTab === "balance-sheet" && (
            <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-amber-900 text-xs font-medium flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Balance sheet figures come from the accounting report for the selected period. Missing sections stay at zero instead of sample amounts.</span>
              </div>
            </div>
          )}

          {/* Contextual tabs for GSTR-1 */}
          {activeTab === "gstr-1" && (
            <div className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 pt-2 print:hidden">
              <button
                type="button"
                onClick={() => setGstr1SubTab("sales")}
                className={`pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  gstr1SubTab === "sales"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Sales
              </button>
              <button
                type="button"
                onClick={() => setGstr1SubTab("credit-notes")}
                className={`pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  gstr1SubTab === "credit-notes"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Sales Return/ Credit Note
              </button>
              <button
                type="button"
                onClick={() => setGstr1SubTab("debit-notes")}
                className={`pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  gstr1SubTab === "debit-notes"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Purchase Return/ Debit Note
              </button>
            </div>
          )}

          {/* 2. Responsive Action & Filter Bar matching MyBillBook */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 w-full min-w-0 py-1 print:hidden">
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto flex-1 min-w-0">
              {/* Date Preset Selector */}
              <div className="flex items-center gap-1.5">
                <div className="w-[140px]">
                  <CustomSelect
                    size="sm"
                    value={selectedDatePreset}
                    onChange={(val: any) => handleSelectDatePreset(val)}
                    options={[
                      { value: "Today", label: "Today" },
                      { value: "Yesterday", label: "Yesterday" },
                      { value: "This Week", label: "This Week" },
                      { value: "This Month", label: "This Month" },
                      { value: "Last Month", label: "Last Month" },
                      { value: "Last 30 Days", label: "Last 30 Days" },
                      { value: "This Quarter", label: "This Quarter" },
                      { value: "This FY", label: "This FY" },
                      { value: "Last FY", label: "Last FY" },
                      { value: "Custom", label: "Custom Range" },
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>

                {selectedDatePreset === "Custom" && (
                  <div className="flex items-center gap-1">
                    <div className="w-36">
                      <CustomDatePicker
                        size="sm"
                        value={startDate}
                        onChange={(val) => setStartDate(val)}
                      />
                    </div>
                    <span className="text-xs text-slate-400">-</span>
                    <div className="w-36">
                      <CustomDatePicker
                        size="sm"
                        value={endDate}
                        onChange={(val) => setEndDate(val)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Contextual filter: Unified Search Input */}
              {activeTab !== "profit-loss" &&
                activeTab !== "balance-sheet" &&
                activeTab !== "cash-flow" &&
                activeTab !== "gstr-3b" && (
                <div className="relative min-w-[160px] sm:min-w-[200px] max-w-[280px] flex-1 sm:flex-initial">
                  <input
                    type="text"
                    placeholder={getSearchPlaceholder(activeTab)}
                    value={filterPartyQuery}
                    onChange={(e) => setFilterPartyQuery(e.target.value)}
                    className="w-full pl-7 pr-6 py-1.5 text-[13px] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-1 focus:ring-slate-400 placeholder:text-slate-400 text-slate-700 shadow-2xs h-10"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  {filterPartyQuery && (
                    <button
                      type="button"
                      onClick={() => setFilterPartyQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Contextual filter: Staff Filter */}
              {activeTab === "sales-summary" && (
                <div className="w-[130px]">
                  <CustomSelect
                    size="sm"
                    value={filterStaff}
                    onChange={(val: any) => setFilterStaff(val)}
                    options={[
                      { value: "ALL", label: "All Staff" },
                      { value: "Admin", label: "Admin" },
                      { value: "Accountant", label: "Accountant" },
                      { value: "Sales Rep", label: "Sales Rep" },
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}

              {/* Contextual filter: Invoice Type */}
              {(activeTab === "sales-summary" || activeTab === "sales-register") && (
                <div className="w-[150px]">
                  <CustomSelect
                    size="sm"
                    value={filterInvoiceType}
                    onChange={(val: any) => setFilterInvoiceType(val)}
                    options={[
                      { value: "ALL", label: "Invoice Type: All" },
                      { value: "credit", label: "Credit" },
                      { value: "cash", label: "Cash" },
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}

              {/* Contextual filter: Invoice Status */}
              {(activeTab === "sales-summary" ||
                activeTab === "sales-register" ||
                activeTab === "purchase-register" ||
                activeTab === "purchase-summary" ||
                activeTab === "quotations") && (
                <div className="w-[140px]">
                  <CustomSelect
                    size="sm"
                    value={filterInvoiceStatus}
                    onChange={(val: any) => setFilterInvoiceStatus(val)}
                    options={[
                      { value: "ALL", label: "Status: All" },
                      { value: "Paid", label: activeTab === "quotations" ? "Accepted" : "Paid" },
                      { value: "Unpaid", label: activeTab === "quotations" ? "Pending / Open" : "Unpaid" },
                      ...(activeTab !== "quotations" ? [{ value: "Partially Paid", label: "Partially Paid" }] : []),
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}

              {/* Contextual filter: Daybook Transaction Type */}
              {activeTab === "daybook" && (
                <div className="w-[180px]">
                  <CustomSelect
                    size="sm"
                    value={filterTransactionType}
                    onChange={(val: any) => setFilterTransactionType(val)}
                    options={[
                      { value: "ALL", label: "All Transactions" },
                      { value: "Sales Invoices", label: "Sales Invoices" },
                      { value: "Purchase Invoices", label: "Purchase Invoices" },
                      { value: "Payment In", label: "Payment In" },
                      { value: "Payment Out", label: "Payment Out" },
                      { value: "Quotation / Estimate", label: "Quotation / Estimate" },
                      { value: "Sales Return", label: "Sales Return" },
                      { value: "Purchase Return", label: "Purchase Return" },
                      { value: "Purchase Orders", label: "Purchase Orders" },
                      { value: "Add Money", label: "Add Money" },
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}

              {/* Contextual filter: Party Selector for party-ledger */}
              {activeTab === "party-ledger" && (
                <div className="w-[220px]">
                  <CustomCombobox
                    size="sm"
                    value={selectedPartyId}
                    onChange={(val: any) => setSelectedPartyId(val)}
                    options={[
                      { value: "", label: "Select party by name..." },
                      ...partiesList.map((p) => ({
                        value: p.id,
                        label: `${lang === "gu" && p.nameGujarati ? p.nameGujarati : p.name} (${p.type})`,
                      })),
                    ]}
                    placeholder="Select party by name..."
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}

              {/* Contextual filter: Party Type for outstanding balances */}
              {activeTab === "outstanding" && (
                <div className="w-[200px]">
                  <CustomSelect
                    size="sm"
                    value={outstandingPartyFilter}
                    onChange={(val: any) => setOutstandingPartyFilter(val)}
                    options={[
                      { value: "ALL", label: "All (Debtors & Creditors)" },
                      { value: "CUSTOMER", label: "Customers Only (Debtors)" },
                      { value: "SUPPLIER", label: "Suppliers Only (Creditors)" },
                    ]}
                    triggerClassName="rounded-md border-[#CBD5E1] bg-white text-slate-700 font-medium"
                  />
                </div>
              )}
            </div>

            {/* Right: Email Excel, Download Excel, Print PDF (Matching MyBillBook) */}
            <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="h-9 px-3 text-[13px] font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-md shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>Email Excel</span>
              </button>

              {activeTab === "gstr-1" ? (
                <button
                  type="button"
                  onClick={() => handleExportReport("json" as any)}
                  className="h-9 px-3 text-[13px] font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-md shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download JSON</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleExportReport("xlsx")}
                  className="h-9 px-3 text-[13px] font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-md shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download Excel</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePrintReport}
                className="h-9 px-3 text-[13px] font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-md shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Print PDF</span>
              </button>
            </div>
          </div>

          {/* Date Range Validation Warning */}
          {isDateRangeInvalid && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="font-semibold">
                  {lang === "gu"
                    ? "શરૂઆતની તારીખ અંતિમ તારીખ પછીની ન હોઈ શકે. કૃપા કરીને યોગ્ય તારીખ પસંદ કરો."
                    : "Start date cannot be after End date. Please select a valid date range."}
                </span>
              </div>
              <button
                onClick={handleResetDates}
                className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded font-medium text-[13px]"
              >
                Reset
              </button>
            </div>
          )}

          {/* 3. Report Content Section */}
          <div className="w-full min-w-0 max-w-full min-h-[350px]">
            {/* Error State with Retry Button */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-semibold leading-relaxed">{error}</span>
                </div>
                <button
                  onClick={fetchReport}
                  className="h-9 px-3 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg transition-colors shrink-0 self-end sm:self-auto"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading State with Saffron Spinner */}
            {isLoading ? (
              <div className="py-24 text-center text-[#667085]">
                <div className="inline-block w-9 h-9 border-3 border-[#0F172A] border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm font-semibold text-[#202124]">
                  {lang === "gu" ? "અહેવાલ લોડ થઈ રહ્યો છે..." : "Computing authoritative report from backend database..."}
                </p>
                <p className="text-xs text-[#98A2B3] mt-1">
                  {lang === "gu" ? "કૃપા કરીને થોડીવાર રાહ જુઓ" : "Fetching transactions and ledger aggregates..."}
                </p>
              </div>
            ) : !reportData ? (
              <ReportEmptyState
                title="No report data loaded"
                titleGu="કોઈ અહેવાલ ડેટા મળ્યો નથી"
                description="Click 'Apply Date Filters' to retrieve statutory records."
                descriptionGu="રેકોર્ડ જોવા માટે 'ફિલ્ટર લાગુ કરો' પર ક્લિક કરો."
                secondaryAction={{ label: "Refresh", onClick: fetchReport }}
                lang={lang}
              />
            ) : activeTab === "sales-register" || activeTab === "sales-summary" ? (
              /* Sales Register / Summary */
              <div className="space-y-4">
                {(() => {
                  const rawList = reportData.items || reportData.invoices || [];
                  if (rawList.length === 0) {
                    return (
                      <ReportEmptyState
                        title="No sales records found"
                        titleGu="કોઈ વેચાણ રેકોર્ડ મળેલ નથી"
                        description="There are no sales invoices for the selected date range."
                        descriptionGu="પસંદ કરેલી તારીખ માટે કોઈ વેચાણ બિલ મળ્યા નથી."
                        secondaryAction={{ label: "Reset Date Range", onClick: handleResetDates }}
                        lang={lang}
                      />
                    );
                  }

                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const invoicesList = rawList.filter((inv: any) => {
                    if (q) {
                      const partyName = (inv.partyName || inv.party?.name || "Cash Sale").toLowerCase();
                      const invNum = (inv.invoiceNumber || "").toLowerCase();
                      const gstin = (inv.partyGstin || inv.party?.gstin || "").toLowerCase();
                      const phone = (inv.partyPhone || inv.party?.phone || "").toLowerCase();
                      if (!partyName.includes(q) && !invNum.includes(q) && !gstin.includes(q) && !phone.includes(q)) {
                        return false;
                      }
                    }
                    if (filterInvoiceStatus && filterInvoiceStatus !== "ALL") {
                      const st = (inv.status || "").toUpperCase();
                      if (filterInvoiceStatus === "Paid" && st !== "PAID") return false;
                      if (filterInvoiceStatus === "Unpaid" && st !== "UNPAID") return false;
                      if (filterInvoiceStatus === "Partially Paid" && st !== "PARTIALLY_PAID" && st !== "PARTIAL") return false;
                    }
                    if (filterInvoiceType && filterInvoiceType !== "ALL") {
                      const mode = (inv.paymentMode || "").toLowerCase();
                      const isCredit = mode === "credit" || Number(inv.balanceAmount || 0) > 0 || (Number(inv.paidAmount ?? 0) < Number(inv.grandTotal ?? 0));
                      if (filterInvoiceType === "credit" && !isCredit) return false;
                      if (filterInvoiceType === "cash" && isCredit) return false;
                    }
                    return true;
                  });

                  if (invoicesList.length === 0) {
                    return (
                      <div className="py-12 px-4 text-center bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                        <p className="text-sm font-semibold text-slate-800">
                          {lang === "gu" ? "ફિલ્ટર સાથે મેળ ખાતા કોઈ બિલ મળ્યા નથી" : "No sales invoices match your search or filters"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {lang === "gu" ? "કૃપા કરીને સર્ચ કીવર્ડ અથવા સ્ટેટસ ફિલ્ટર બદલો" : "Try clearing your search query or changing status filters."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterPartyQuery("");
                            setFilterInvoiceStatus("ALL");
                            setFilterInvoiceType("ALL");
                          }}
                          className="mt-3 h-9 px-3 text-[13px] font-medium text-[#0047BA] hover:text-[#00358A] bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    );
                  }

                  const { paginatedList, safePage, totalEntries } = paginateList(invoicesList);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full max-w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-1">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold uppercase tracking-wider">
                              <th className="py-3 px-3.5 whitespace-nowrap">DATE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">INVOICE NO</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">CUSTOMER NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">GSTIN</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">TAXABLE (₹)</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">CGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">SGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">IGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">TOTAL (₹)</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">STATUS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.map((inv: any, idx: number) => (
                              <tr
                                key={inv.id || `inv-${idx}`}
                                onClick={() => inv.id && router.push(`/sales/invoices/${inv.id}`)}
                                className={`hover:bg-[#F8FAFC] transition-colors ${inv.id ? "cursor-pointer" : ""}`}
                              >
                                <td className="py-3 px-3.5 text-[#1E293B] font-normal whitespace-nowrap">
                                  {formatDisplayDate(inv.invoiceDate)}
                                </td>
                                <td className="py-3 px-3.5 font-normal text-[#1E293B]">{inv.invoiceNumber}</td>
                                <td className="py-3 px-3.5 font-normal text-[#1E293B] uppercase">
                                  {inv.partyName || inv.party?.name || "Cash Sale"}
                                </td>
                                <td className="py-3 px-3.5 text-[#64748B] font-normal">
                                  {inv.partyGstin || inv.party?.gstin || "—"}
                                </td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(inv.taxableAmount || 0).toFixed(2)}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(inv.cgstAmount || 0).toFixed(2)}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(inv.sgstAmount || 0).toFixed(2)}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(inv.igstAmount || 0).toFixed(2)}</td>
                                <td className="py-3 px-3.5 text-right font-semibold text-[#1E293B]">
                                  ₹{Number(inv.grandTotal || 0).toFixed(2)}
                                </td>
                                <td className="py-3 px-3.5">
                                  <StatusBadge status={inv.status} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "bill-wise-profit" ? (
              /* Bill Wise Profit & Margin (Matching MyBillBook) */
              <div className="space-y-6">
                {(() => {
                  const rawInvoices = reportData.invoices || [];
                  const filteredInvoices = rawInvoices.filter((inv: any) => {
                    if (!filterPartyQuery.trim()) return true;
                    const q = filterPartyQuery.toLowerCase();
                    const pName = (inv.partyName || inv.party?.name || "").toLowerCase();
                    const invNo = (inv.invoiceNumber || "").toLowerCase();
                    return pName.includes(q) || invNo.includes(q);
                  });

                  const totalProfit = filteredInvoices.reduce(
                    (s: number, inv: any) => s + (Number(inv.grossProfit) || 0),
                    0
                  );

                  const { paginatedList, safePage, totalEntries } = paginateList(filteredInvoices);

                  return (
                    <>
                      {/* MyBillBook Clean Inline KPI Metric */}
                      <div className="py-1">
                        <span className="text-xs font-semibold text-slate-700">Net Profit: </span>
                        <span className="tabular-nums font-bold text-sm text-[#0F172A]">
                          {totalProfit < 0
                            ? `- ₹ ${Math.abs(totalProfit).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`
                            : `₹ ${totalProfit.toLocaleString("en-IN", { minimumFractionDigits: 0 })}`}
                        </span>
                      </div>

                      {/* MyBillBook Exact Column Table */}
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-2">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-bold tracking-wider">
                                <th className="py-2.5 px-3">{lang === "gu" ? "તારીખ" : "DATE"}</th>
                                <th className="py-2.5 px-3">{lang === "gu" ? "ઇનવોઇસ નં." : "INVOICE NO."}</th>
                                <th className="py-2.5 px-3">{lang === "gu" ? "પાર્ટીનું નામ" : "PARTY NAME"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "ઇનવોઇસ રકમ" : "INVOICE AMOUNT"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "વેચાણ રકમ" : "SALES AMOUNT"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "ખરીદી રકમ" : "PURCHASE AMOUNT"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "નફો" : "PROFIT"}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="py-8 text-center text-slate-400">
                                    {lang === "gu" ? "કોઈ રેકોર્ડ મળ્યો નથી" : "No invoices found for this selection"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((inv: any, idx: number) => {
                                  const profit = Number(
                                    inv.grossProfit !== undefined
                                      ? inv.grossProfit
                                      : Number(inv.invoiceTotal || 0) - Number(inv.costOfGoodsSold || 0)
                                  );
                                  return (
                                    <tr
                                      key={inv.id || `inv-profit-${idx}`}
                                      onClick={() => inv.id && router.push(`/sales/invoices/${inv.id}`)}
                                      className={`hover:bg-[#F8FAFC] transition-colors ${inv.id ? "cursor-pointer" : ""}`}
                                    >
                                      <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{inv.invoiceDate}</td>
                                      <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{inv.invoiceNumber}</td>
                                      <td className="py-2.5 px-3 font-medium text-[#0F172A]">{inv.partyName || inv.party?.name || "Cash Sale"}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                                        ₹{Number(inv.invoiceTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                        ₹{Number(inv.taxableAmount || inv.invoiceTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                        ₹{Number(inv.costOfGoodsSold || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                                        ₹{profit.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : activeTab === "item-sales-report" ? (
              /* Item Wise Sales */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Unique Items</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalUniqueItems || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Qty Sold</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalQuantity || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Tax (₹)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalTax || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Sales (₹)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalSales || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((it: any) => {
                    if (!q) return true;
                    const name = (it.itemName || it.name || "").toLowerCase();
                    const code = (it.itemCode || it.sku || "").toLowerCase();
                    const hsn = (it.hsnCode || "").toLowerCase();
                    const cat = (it.category || "").toLowerCase();
                    return name.includes(q) || code.includes(q) || hsn.includes(q) || cat.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-3">
<table className="w-full min-w-[800px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Item Name</th>
                              <th className="py-2.5 px-3">Code / HSN</th>
                              <th className="py-2.5 px-3">Category</th>
                              <th className="py-2.5 px-3">UOM</th>
                              <th className="py-2.5 px-3 text-right">Qty Sold</th>
                              <th className="py-2.5 px-3 text-right">Avg Rate (₹)</th>
                              <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                              <th className="py-2.5 px-3 text-right">Total Sales (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((it: any, idx: number) => (
                                <tr key={it.itemId || it.id || `item-sale-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{it.itemName || it.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{it.itemCode || it.sku} / {it.hsnCode || "—"}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{it.category || "—"}</td>
                                  <td className="py-2.5 px-3 tabular-nums">{it.uom || "PCS"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{it.totalQuantity}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{it.avgRate}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{it.totalTaxable}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{it.totalSales}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "party-sales-report" ? (
              /* Party Wise Sales */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Parties</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalParties || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Sales</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalSales || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Paid</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPaid || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Balance Due</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalBalance || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawParties = reportData.parties || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const parties = rawParties.filter((p: any) => {
                    if (!q) return true;
                    const name = (p.partyName || p.name || "").toLowerCase();
                    const phone = (p.phone || "").toLowerCase();
                    const gstin = (p.gstin || "").toLowerCase();
                    return name.includes(q) || phone.includes(q) || gstin.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(parties);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-4">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Party Name</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3">GSTIN</th>
                              <th className="py-2.5 px-3 text-right">Invoices</th>
                              <th className="py-2.5 px-3 text-right">Total Sales (₹)</th>
                              <th className="py-2.5 px-3 text-right">Paid Amount (₹)</th>
                              <th className="py-2.5 px-3 text-right">Balance Due (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ પાર્ટી મળી નથી" : "No parties match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((p: any, idx: number) => (
                                <tr key={p.partyId || p.id || `party-sale-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{p.partyName || p.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{p.phone || "—"}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{p.gstin || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{p.invoiceCount || 0}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{p.totalSales}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{p.totalPaid}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{p.balanceDue}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "sales-returns" ? (
              /* Sales Returns & Credit Notes Comprehensive Suite */
              <div className="space-y-6">
                {/* 1. Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Documents</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData?.summary?.totalReturns || 0}</p>
                    <span className="text-[10px] text-slate-400">Returns & Credit Notes</span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Taxable Reversal</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData?.summary?.totalTaxable || "0.00"}</p>
                    <span className="text-[10px] text-slate-400">Adjusted Turnover</span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">GST Reversal</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData?.summary?.totalTax || "0.00"}</p>
                    <span className="text-[10px] text-slate-400">CGST + SGST + IGST</span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Value</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData?.summary?.grandTotal || "0.00"}</p>
                    <span className="text-[10px] text-slate-400">Net Credit Issued</span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Open Customer Credit</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData?.summary?.totalRemainingCredit || "0.00"}</p>
                    <span className="text-[10px] text-slate-400">Unallocated Balance</span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Settled / Refunded</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{((Number(reportData?.summary?.totalAllocatedCredit || 0) + Number(reportData?.summary?.totalRefunds || 0))).toFixed(2)}
                    </p>
                    <span className="text-[10px] text-slate-400">Invoice Adj + Cash/Bank</span>
                  </div>
                </div>

                {/* 2. Subtabs Navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-2">
                  <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("all")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "all"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>All Documents</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        salesReturnsSubTab === "all" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData?.returns?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("item-wise")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "item-wise"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Item-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        salesReturnsSubTab === "item-wise" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData?.itemWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("customer-wise")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "customer-wise"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Customer-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        salesReturnsSubTab === "customer-wise" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData?.customerWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("reason-wise")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "reason-wise"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Reason-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        salesReturnsSubTab === "reason-wise" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData?.reasonWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("warehouse-wise")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "warehouse-wise"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Warehouse className="w-3.5 h-3.5" />
                      <span>Warehouse</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        salesReturnsSubTab === "warehouse-wise" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData?.warehouseWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("gst-schedule")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "gst-schedule"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>GST Schedule</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("credits-refunds")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        salesReturnsSubTab === "credits-refunds"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Credits & Refunds</span>
                    </button>
                  </div>
                </div>

                {/* 3. Subtab Content */}
                {salesReturnsSubTab === "all" ? (
                  /* Subtab: All Returns and Credit Notes */
                  (() => {
                    const rawReturns = reportData?.returns || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const returns = rawReturns.filter((r: any) => {
                      if (!q) return true;
                      const cn = (r.creditNoteNumber || r.returnNumber || "").toLowerCase();
                      const party = (r.partyName || "").toLowerCase();
                      const reason = (r.reason || "").toLowerCase();
                      const wh = (r.warehouseName || "").toLowerCase();
                      const gstin = (r.gstin || "").toLowerCase();
                      return cn.includes(q) || party.includes(q) || reason.includes(q) || wh.includes(q) || gstin.includes(q);
                    });

                    const { paginatedList, safePage, totalEntries } = paginateList(returns);
                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-5">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                <th className="py-2.5 px-3">Doc #</th>
                                <th className="py-2.5 px-3">Date</th>
                                <th className="py-2.5 px-3">Customer</th>
                                <th className="py-2.5 px-3">Type / Category</th>
                                <th className="py-2.5 px-3">Warehouse / Godown</th>
                                <th className="py-2.5 px-3">Disposition</th>
                                <th className="py-2.5 px-3">Reason</th>
                                <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                                <th className="py-2.5 px-3 text-right">Tax (₹)</th>
                                <th className="py-2.5 px-3 text-right">Total (₹)</th>
                                <th className="py-2.5 px-3">Settlement</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={11} className="py-8 text-center text-slate-400">
                                    {lang === "gu" ? "કોઈ દસ્તાવેજ મળ્યા નથી" : "No returns or credit notes found matching search"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((r: any, idx: number) => {
                                  const isSalesReturn = r.docType === "SALES_RETURN";
                                  const link = isSalesReturn ? `/sales/returns/${r.id}` : `/sales/credit-note/view/${r.id}`;
                                  return (
                                    <tr
                                      key={r.id || `sr-${idx}`}
                                      onClick={() => r.id && router.push(link)}
                                      className={`hover:bg-[#F8FAFC] transition-colors ${r.id ? "cursor-pointer" : ""}`}
                                    >
                                      <td className="py-2.5 px-3 tabular-nums font-semibold text-[#0F172A]">
                                        {r.creditNoteNumber || r.returnNumber}
                                      </td>
                                      <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{r.returnDate}</td>
                                      <td className="py-2.5 px-3">
                                        <div className="font-semibold text-[#0F172A]">{r.partyName}</div>
                                        {r.phone && <div className="text-[11px] text-slate-400">{r.phone}</div>}
                                      </td>
                                      <td className="py-2.5 px-3">
                                        <div className="flex flex-col">
                                          <span className="text-xs font-medium text-[#0F172A]">
                                            {isSalesReturn ? "Sales Return" : "Credit Note"}
                                          </span>
                                          <span className="text-[11px] text-slate-500">
                                            {r.gstCategory === "COMMERCIAL" ? "Commercial Note" : "Section 34 GST"}
                                          </span>
                                        </div>
                                      </td>
                                      <td className="py-2.5 px-3 text-[#0F172A] font-medium">{r.warehouseName || "Main Godown"}</td>
                                      <td className="py-2.5 px-3">
                                        <span className="text-xs text-slate-700 font-medium capitalize">
                                          {r.disposition ? r.disposition.toLowerCase() : "Sellable"}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 text-[#64748B] max-w-[140px] truncate" title={r.reason}>
                                        {r.reason || "—"}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{r.taxableAmount}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{r.totalTax}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">₹{r.grandTotal}</td>
                                      <td className="py-2.5 px-3">
                                        <div className="flex flex-col">
                                          <span className="text-xs font-medium text-[#0F172A]">
                                            {r.settlementMode === "REFUND_CASH"
                                              ? "Cash Refund"
                                              : r.settlementMode === "REFUND_BANK"
                                              ? "Bank Refund"
                                              : Number(r.remainingCredit || 0) > 0
                                              ? "Credit Available"
                                              : "Adjusted"}
                                          </span>
                                          {Number(r.remainingCredit || 0) > 0 && (
                                            <span className="text-[11px] text-slate-500 tabular-nums">
                                              ₹{r.remainingCredit}
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : salesReturnsSubTab === "item-wise" ? (
                  /* Subtab: Item-Wise Sales Return */
                  (() => {
                    const rawItems = reportData?.itemWise || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const items = rawItems.filter((i: any) => {
                      if (!q) return true;
                      return (
                        (i.itemName || "").toLowerCase().includes(q) ||
                        (i.sku || "").toLowerCase().includes(q) ||
                        (i.hsnCode || "").toLowerCase().includes(q)
                      );
                    });

                    const { paginatedList, safePage, totalEntries } = paginateList(items);
                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-6">
<table className="w-full min-w-[700px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                <th className="py-2.5 px-3">Item / Product Name</th>
                                <th className="py-2.5 px-3">SKU / Code</th>
                                <th className="py-2.5 px-3">HSN/SAC</th>
                                <th className="py-2.5 px-3 text-right">Returned Quantity</th>
                                <th className="py-2.5 px-3 text-right">Taxable Reversal (₹)</th>
                                <th className="py-2.5 px-3 text-right">Total Returned Value (₹)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="py-8 text-center text-slate-400">
                                    No returned items recorded
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((i: any, idx: number) => (
                                  <tr key={i.itemId || `itm-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{i.itemName}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] tabular-nums">{i.sku || "—"}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] tabular-nums">{i.hsnCode || "—"}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                                      {i.totalQuantity}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{i.totalTaxable}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                                      ₹{i.totalAmount}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : salesReturnsSubTab === "customer-wise" ? (
                  /* Subtab: Customer-Wise Sales Return */
                  (() => {
                    const rawCusts = reportData?.customerWise || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const custs = rawCusts.filter((c: any) => {
                      if (!q) return true;
                      return (
                        (c.partyName || "").toLowerCase().includes(q) ||
                        (c.phone || "").toLowerCase().includes(q) ||
                        (c.gstin || "").toLowerCase().includes(q)
                      );
                    });

                    const { paginatedList, safePage, totalEntries } = paginateList(custs);
                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-7">
<table className="w-full min-w-[700px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                <th className="py-2.5 px-3">Customer Name</th>
                                <th className="py-2.5 px-3">Contact Number</th>
                                <th className="py-2.5 px-3">GSTIN</th>
                                <th className="py-2.5 px-3 text-right">Returns Count (#)</th>
                                <th className="py-2.5 px-3 text-right">Total Returned Value (₹)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={5} className="py-8 text-center text-slate-400">
                                    No customer returns found
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((c: any, idx: number) => (
                                  <tr key={c.partyId || `cust-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{c.partyName}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] tabular-nums">{c.phone || "—"}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] tabular-nums font-mono text-[11px]">{c.gstin || "—"}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">{c.returnCount}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">₹{c.totalAmount}</td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : salesReturnsSubTab === "reason-wise" ? (
                  /* Subtab: Reason-Wise Return Analysis */
                  (() => {
                    const rawReasons = reportData?.reasonWise || [];
                    const grandTotal = Number(reportData?.summary?.grandTotal || 0);
                    const { paginatedList, safePage, totalEntries } = paginateList(rawReasons);
                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-8">
<table className="w-full min-w-[600px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                <th className="py-2.5 px-3">Return Reason</th>
                                <th className="py-2.5 px-3 text-right">Return Count (#)</th>
                                <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                                <th className="py-2.5 px-3 text-right">% of Total Returns</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-slate-400">
                                    No reason-wise data available
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((r: any, idx: number) => {
                                  const rAmt = Number(r.totalAmount || 0);
                                  const pct = grandTotal > 0 ? ((rAmt / grandTotal) * 100).toFixed(1) : "0.0";
                                  return (
                                    <tr key={r.reason || `rsn-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{r.reason}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">{r.count}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">₹{r.totalAmount}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-medium text-slate-600">{pct}%</td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : salesReturnsSubTab === "warehouse-wise" ? (
                  /* Subtab: Warehouse Returns */
                  (() => {
                    const rawWh = reportData?.warehouseWise || [];
                    const { paginatedList, safePage, totalEntries } = paginateList(rawWh);
                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-9">
<table className="w-full min-w-[600px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                <th className="py-2.5 px-3">Godown / Warehouse</th>
                                <th className="py-2.5 px-3 text-right">Returns Processed (#)</th>
                                <th className="py-2.5 px-3 text-right">Total Goods Value (₹)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={3} className="py-8 text-center text-slate-400">
                                    No warehouse returns data
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((w: any, idx: number) => (
                                  <tr key={w.warehouseName || `wh-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{w.warehouseName}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">{w.count}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">₹{w.totalAmount}</td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : salesReturnsSubTab === "gst-schedule" ? (
                  /* Subtab: GST Schedule (Section 34 vs Commercial) */
                  <div className="space-y-5">
                    {/* Two Cards: Sec 34 GST vs Commercial */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Section 34 Statutory Card */}
                      <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#0F172A]">GST Section 34 Statutory Credit Notes</span>
                          <span className="text-xs text-slate-500 font-medium">
                            {reportData?.gstSchedule?.section34?.count || 0} Notes
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Eligible to reduce GST Output Tax Liability under CGST/SGST Act Section 34(2). Requires original tax invoice reference.
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[#E2E8F0]">
                          <div>
                            <span className="text-slate-500 text-[11px] block">Taxable Turnover Adjustment</span>
                            <span className="font-semibold text-sm text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.section34?.taxable || "0.00"}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[11px] block">CGST Reversal</span>
                            <span className="font-semibold text-sm text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.section34?.cgst || "0.00"}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[11px] block">SGST Reversal</span>
                            <span className="font-semibold text-sm text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.section34?.sgst || "0.00"}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[11px] block">IGST Reversal</span>
                            <span className="font-semibold text-sm text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.section34?.igst || "0.00"}</span>
                          </div>
                          <div className="col-span-2 pt-3 border-t border-[#E2E8F0] flex justify-between items-center">
                            <span className="font-medium text-slate-700">Total Statutory Credit:</span>
                            <span className="font-bold text-base text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.section34?.total || "0.00"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Commercial Notes Card */}
                      <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#0F172A]">Commercial / Financial Credit Notes</span>
                          <span className="text-xs text-slate-500 font-medium">
                            {reportData?.gstSchedule?.commercial?.count || 0} Notes
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Commercial discounts, post-sale volume rebates, and rate differences without GST adjustment as per Section 15(3)(b).
                          Debited to Commercial Discounts &amp; Rebates (5150) without adjusting output tax.
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[#E2E8F0]">
                          <div>
                            <span className="text-slate-500 text-[11px] block">Rebates &amp; Discount Total</span>
                            <span className="font-semibold text-sm text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.commercial?.rebateAmount || "0.00"}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[11px] block">GST Liability Impact</span>
                            <span className="font-semibold text-sm text-slate-600">₹ 0.00 (No Tax Reversal)</span>
                          </div>
                          <div className="col-span-2 pt-3 border-t border-[#E2E8F0] flex justify-between items-center">
                            <span className="font-medium text-slate-700">Total Commercial Credit:</span>
                            <span className="font-bold text-base text-[#0F172A] tabular-nums">₹{reportData?.gstSchedule?.commercial?.rebateAmount || "0.00"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Subtab: Customer Credits & Refunds */
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                        <span className="text-[11px] text-slate-500 uppercase font-semibold block">Available Customer Credit</span>
                        <p className="tabular-nums font-bold text-xl text-[#0F172A] mt-1">₹{reportData?.summary?.totalRemainingCredit || "0.00"}</p>
                        <span className="text-[11px] text-slate-400">Can be adjusted against future invoices</span>
                      </div>
                      <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                        <span className="text-[11px] text-slate-500 uppercase font-semibold block">Allocated to Invoice Dues</span>
                        <p className="tabular-nums font-bold text-xl text-[#0F172A] mt-1">₹{reportData?.summary?.totalAllocatedCredit || "0.00"}</p>
                        <span className="text-[11px] text-slate-400">Applied against customer receivables</span>
                      </div>
                      <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                        <span className="text-[11px] text-slate-500 uppercase font-semibold block">Direct Cash / Bank Refunds</span>
                        <p className="tabular-nums font-bold text-xl text-[#0F172A] mt-1">₹{reportData?.summary?.totalRefunds || "0.00"}</p>
                        <span className="text-[11px] text-slate-400">Disbursed via Cash or Bank transfers</span>
                      </div>
                    </div>

                    {/* Table of credits & refunds */}
                    {(() => {
                      const returnsWithBalance = (reportData?.returns || []).filter(
                        (r: any) =>
                          Number(r.remainingCredit || 0) > 0 ||
                          Number(r.refundAmount || 0) > 0 ||
                          r.settlementMode
                      );
                      const { paginatedList, safePage, totalEntries } = paginateList(returnsWithBalance);
                      return (
                        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                          <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                            <DraggableReportTable storageKey="main-reports-10">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                                  <th className="py-2.5 px-3">Return / Note #</th>
                                  <th className="py-2.5 px-3">Date</th>
                                  <th className="py-2.5 px-3">Customer</th>
                                  <th className="py-2.5 px-3">Settlement Mode</th>
                                  <th className="py-2.5 px-3 text-right">Grand Total (₹)</th>
                                  <th className="py-2.5 px-3 text-right">Direct Refund (₹)</th>
                                  <th className="py-2.5 px-3 text-right">Available Credit (₹)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E2E8F0]">
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={7} className="py-8 text-center text-slate-400">
                                      No credit balances or refund records
                                    </td>
                                  </tr>
                                ) : (
                                  paginatedList.map((r: any, idx: number) => (
                                    <tr key={r.id || `cr-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                      <td className="py-2.5 px-3 tabular-nums font-semibold text-[#0F172A]">
                                        {r.creditNoteNumber || r.returnNumber}
                                      </td>
                                      <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{r.returnDate}</td>
                                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{r.partyName}</td>
                                      <td className="py-2.5 px-3 text-[#64748B]">{r.settlementMode || "CREDIT"}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0F172A]">₹{r.grandTotal}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 font-medium">
                                        ₹{r.refundAmount || "0.00"}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A] font-semibold">
                                        ₹{r.remainingCredit || "0.00"}
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
</DraggableReportTable>
                          </div>
                          <ReportPagination
                            currentPage={safePage}
                            pageSize={reportPageSize}
                            totalEntries={totalEntries}
                            onPageChange={setReportPage}
                            onPageSizeChange={setReportPageSize}
                            lang={lang}
                          />
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : activeTab === "quotations" ? (
              /* Quotations / Estimates */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Quotations</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalQuotations || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Pipeline Value</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalValue || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawQuotes = reportData.quotations || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const quotations = rawQuotes.filter((quote: any) => {
                    if (q) {
                      const qn = (quote.quoteNumber || quote.quotationNumber || "").toLowerCase();
                      const party = (quote.partyName || quote.party?.name || "").toLowerCase();
                      const phone = (quote.phone || "").toLowerCase();
                      if (!qn.includes(q) && !party.includes(q) && !phone.includes(q)) return false;
                    }
                    if (filterInvoiceStatus && filterInvoiceStatus !== "ALL") {
                      const st = (quote.status || "").toUpperCase();
                      if (filterInvoiceStatus === "Paid" && st !== "ACCEPTED") return false;
                      if (filterInvoiceStatus === "Unpaid" && st !== "PENDING" && st !== "OPEN") return false;
                    }
                    return true;
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(quotations);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-11">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Quote / Estimate #</th>
                              <th className="py-2.5 px-3">Date</th>
                              <th className="py-2.5 px-3">Party Name</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                              <th className="py-2.5 px-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ક્વોટેશન મળ્યા નથી" : "No quotations match your filters"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((qRow: any, idx: number) => (
                                <tr
                                  key={qRow.id || `quote-${idx}`}
                                  onClick={() => qRow.id && router.push(`/sales/quotations/${qRow.id}`)}
                                  className={`hover:bg-[#F8FAFC] transition-colors ${qRow.id ? "cursor-pointer" : ""}`}
                                >
                                  <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{qRow.quoteNumber || qRow.quotationNumber}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{qRow.date}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{qRow.partyName || qRow.party?.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{qRow.phone || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{qRow.totalAmount}</td>
                                  <td className="py-2.5 px-3"><StatusBadge status={qRow.status} /></td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "delivery-challans" ? (
              /* Delivery Challans */
              <div className="space-y-6">
                <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs max-w-xs">
                  <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Challans Dispatched</span>
                  <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalChallans || 0}</p>
                </div>

                {(() => {
                  const rawChallans = reportData.challans || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const challans = rawChallans.filter((c: any) => {
                    if (!q) return true;
                    const cn = (c.challanNumber || "").toLowerCase();
                    const party = (c.partyName || c.party?.name || "").toLowerCase();
                    const phone = (c.phone || "").toLowerCase();
                    return cn.includes(q) || party.includes(q) || phone.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(challans);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-12">
<table className="w-full min-w-[700px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Challan #</th>
                              <th className="py-2.5 px-3">Date</th>
                              <th className="py-2.5 px-3">Customer</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3 text-right">Items Dispatched</th>
                              <th className="py-2.5 px-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ચલણ મળ્યા નથી" : "No delivery challans match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((c: any, idx: number) => (
                                <tr
                                  key={c.id || `challan-${idx}`}
                                  onClick={() => c.id && router.push(`/sales/delivery-challan/${c.id}`)}
                                  className={`hover:bg-[#F8FAFC] transition-colors ${c.id ? "cursor-pointer" : ""}`}
                                >
                                  <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{c.challanNumber}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{c.date}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{c.partyName || c.party?.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{c.phone || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{c.itemsCount}</td>
                                  <td className="py-2.5 px-3"><StatusBadge status={c.status} /></td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "gst-purchase-hsn" ? (
              /* GST Purchase (With HSN) matching MyBillBook */
              <div className="space-y-4">
                {(() => {
                  const rawItems = reportData?.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((item: any) => {
                    if (!q) return true;
                    const inv = (item.invoiceNumber || item.billNumber || "").toLowerCase();
                    const origInv = (item.originalInvoiceNumber || "").toLowerCase();
                    const gstin = (item.partyGstin || "").toLowerCase();
                    const party = (item.partyName || "").toLowerCase();
                    const itName = (item.itemName || "").toLowerCase();
                    const hsn = (item.hsnCode || "").toLowerCase();
                    return inv.includes(q) || origInv.includes(q) || gstin.includes(q) || party.includes(q) || itName.includes(q) || hsn.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-13">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold uppercase tracking-wider">
                              <th className="py-3 px-3.5 whitespace-nowrap">DATE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">INVOICE NO</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">ORIGINAL INV NO</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">PARTY GSTIN</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">PARTY NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">ITEM NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">HSN CODE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">QTY</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">PRICE/UNIT</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">SGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">CGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">IGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">AMOUNT</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={13} className="py-12 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ રેકોર્ડ મળ્યો નથી" : "No records found matching your filters"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((item: any) => (
                                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-3 px-3.5 text-[#1E293B] whitespace-nowrap font-normal">
                                    {formatDisplayDate(item.date)}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal">
                                    {item.invoiceNumber || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal">
                                    {item.originalInvoiceNumber || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#64748B] font-normal">
                                    {item.partyGstin || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal uppercase">
                                    {item.partyName || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal uppercase">
                                    {item.itemName || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#64748B] font-normal">
                                    {item.hsnCode || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal whitespace-nowrap">
                                    {Number(item.quantity).toFixed(1)} {item.unit || "BOX"}
                                  </td>
                                  <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal whitespace-nowrap">
                                    ₹ {Number(item.pricePerUnit || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.sgstAmount && item.sgstAmount !== "-" && Number(item.sgstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.sgstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.sgstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.sgstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.cgstAmount && item.cgstAmount !== "-" && Number(item.cgstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.cgstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.cgstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.cgstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.igstAmount && item.igstAmount !== "-" && Number(item.igstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.igstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.igstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.igstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal whitespace-nowrap">
                                    ₹ {Number(item.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "gst-sales-hsn" ? (
              /* GST Sales (With HSN) matching MyBillBook */
              <div className="space-y-4">
                {(() => {
                  const rawItems = reportData?.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((item: any) => {
                    if (!q) return true;
                    const inv = (item.invoiceNumber || "").toLowerCase();
                    const gstin = (item.customerGstin || item.partyGstin || "").toLowerCase();
                    const cust = (item.customerName || item.partyName || "").toLowerCase();
                    const itName = (item.itemName || "").toLowerCase();
                    const hsn = (item.hsnCode || "").toLowerCase();
                    return inv.includes(q) || gstin.includes(q) || cust.includes(q) || itName.includes(q) || hsn.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-14">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold uppercase tracking-wider">
                              <th className="py-3 px-3.5 whitespace-nowrap">DATE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">INVOICE NO</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">CUSTOMER GSTIN</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">CUSTOMER NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">ITEM NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">HSN CODE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">QTY</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">PRICE/UNIT</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">SGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">CGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">IGST</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">AMOUNT</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={12} className="py-12 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ રેકોર્ડ મળ્યો નથી" : "No records found matching your filters"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((item: any) => (
                                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-3 px-3.5 text-[#1E293B] whitespace-nowrap font-normal">
                                    {formatDisplayDate(item.date)}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal">
                                    {item.invoiceNumber || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#64748B] font-normal">
                                    {item.customerGstin || item.partyGstin || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal uppercase">
                                    {item.customerName || item.partyName || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal uppercase">
                                    {item.itemName || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#64748B] font-normal">
                                    {item.hsnCode || "-"}
                                  </td>
                                  <td className="py-3 px-3.5 text-[#1E293B] font-normal whitespace-nowrap">
                                    {Number(item.quantity).toFixed(1)} {item.unit || "PCS"}
                                  </td>
                                  <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal whitespace-nowrap">
                                    ₹ {Number(item.pricePerUnit || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.sgstAmount && item.sgstAmount !== "-" && Number(item.sgstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.sgstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.sgstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.sgstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.cgstAmount && item.cgstAmount !== "-" && Number(item.cgstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.cgstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.cgstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.cgstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                                    {item.igstAmount && item.igstAmount !== "-" && Number(item.igstAmount) > 0 ? (
                                      <div>
                                        <div className="text-[#1E293B] font-normal">
                                          ₹ {Number(item.igstAmount).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                        {item.igstRate > 0 && (
                                          <div className="text-[11px] text-[#64748B]">({item.igstRate}%)</div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#64748B]">-</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal whitespace-nowrap">
                                    ₹ {Number(item.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "purchase-register" || activeTab === "purchase-summary" ? (
              /* Purchase Register / Summary */
              <div className="space-y-4">
                {(() => {
                  const rawBills = reportData.items || [];
                  if (rawBills.length === 0) {
                    return (
                      <ReportEmptyState
                        title="No purchase records found"
                        titleGu="કોઈ ખરીદી રેકોર્ડ મળેલ નથી"
                        description="There are no purchase bills for the selected date range."
                        descriptionGu="પસંદ કરેલી તારીખ માટે કોઈ ખરીદ બિલ મળ્યા નથી."
                        secondaryAction={{ label: "Reset Date Range", onClick: handleResetDates }}
                        lang={lang}
                      />
                    );
                  }

                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const bills = rawBills.filter((bill: any) => {
                    if (q) {
                      const billNum = (bill.vendorInvoiceNumber || bill.billNumber || "").toLowerCase();
                      const supplier = (bill.supplierName || bill.party?.name || "").toLowerCase();
                      const gstin = (bill.supplierGstin || bill.party?.gstin || "").toLowerCase();
                      if (!billNum.includes(q) && !supplier.includes(q) && !gstin.includes(q)) return false;
                    }
                    if (filterInvoiceStatus && filterInvoiceStatus !== "ALL") {
                      const st = (bill.status || "PAID").toUpperCase();
                      if (filterInvoiceStatus === "Paid" && st !== "PAID") return false;
                      if (filterInvoiceStatus === "Unpaid" && st !== "UNPAID") return false;
                      if (filterInvoiceStatus === "Partially Paid" && st !== "PARTIALLY_PAID" && st !== "PARTIAL") return false;
                    }
                    return true;
                  });

                  if (bills.length === 0) {
                    return (
                      <div className="py-12 px-4 text-center bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                        <p className="text-sm font-semibold text-slate-800">
                          {lang === "gu" ? "ફિલ્ટર સાથે મેળ ખાતા કોઈ બિલ મળ્યા નથી" : "No purchase bills match your search or filters"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {lang === "gu" ? "કૃપા કરીને સર્ચ કીવર્ડ અથવા સ્ટેટસ ફિલ્ટર બદલો" : "Try clearing your search query or changing status filters."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterPartyQuery("");
                            setFilterInvoiceStatus("ALL");
                          }}
                          className="mt-3 h-9 px-3 text-[13px] font-medium text-[#0047BA] hover:text-[#00358A] bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    );
                  }

                  const { paginatedList, safePage, totalEntries } = paginateList(bills);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-15">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-semibold uppercase tracking-wider">
                              <th className="py-3 px-3.5 whitespace-nowrap">DATE</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">BILL NO</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">SUPPLIER NAME</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">GSTIN</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">TAXABLE (₹)</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">CGST (₹)</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">SGST (₹)</th>
                              <th className="py-3 px-3.5 text-right whitespace-nowrap">TOTAL (₹)</th>
                              <th className="py-3 px-3.5 whitespace-nowrap">STATUS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.map((bill: any) => (
                              <tr
                                key={bill.id}
                                onClick={() => bill.id && router.push(`/purchases/invoices/${bill.id}`)}
                                className={`hover:bg-[#F8FAFC] transition-colors ${bill.id ? "cursor-pointer" : ""}`}
                              >
                                <td className="py-3 px-3.5 text-[#1E293B] font-normal whitespace-nowrap">{formatDisplayDate(bill.invoiceDate)}</td>
                                <td className="py-3 px-3.5 font-normal text-[#1E293B]">{bill.vendorInvoiceNumber || bill.billNumber || "—"}</td>
                                <td className="py-3 px-3.5 font-normal text-[#1E293B] uppercase">{bill.supplierName || bill.party?.name}</td>
                                <td className="py-3 px-3.5 text-[#64748B] font-normal">{bill.supplierGstin || bill.party?.gstin || "—"}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(bill.taxableAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(bill.cgstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-normal">₹{Number(bill.sgstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-3.5 text-right text-[#1E293B] font-semibold">₹{Number(bill.grandTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 px-3.5"><StatusBadge status={bill.status || "PAID"} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "item-purchase-report" ? (
              /* Item Wise Purchase */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Unique Items</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalUniqueItems || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Inward Qty</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalQuantity || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Purchases (₹)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPurchases || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((it: any) => {
                    if (!q) return true;
                    const name = (it.itemName || it.name || "").toLowerCase();
                    const code = (it.itemCode || it.sku || "").toLowerCase();
                    const cat = (it.category || "").toLowerCase();
                    return name.includes(q) || code.includes(q) || cat.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-16">
<table className="w-full min-w-[800px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Item Name</th>
                              <th className="py-2.5 px-3">Code</th>
                              <th className="py-2.5 px-3">Category</th>
                              <th className="py-2.5 px-3">UOM</th>
                              <th className="py-2.5 px-3 text-right">Qty Purchased</th>
                              <th className="py-2.5 px-3 text-right">Avg Rate (₹)</th>
                              <th className="py-2.5 px-3 text-right">Total Purchases (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((it: any, idx: number) => (
                                <tr key={it.itemId || it.id || `item-purch-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{it.itemName || it.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{it.itemCode || it.sku}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{it.category || "—"}</td>
                                  <td className="py-2.5 px-3 tabular-nums">{it.uom || "PCS"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{it.totalQuantity}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{it.avgRate}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{it.totalPurchases}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "party-purchase-report" ? (
              /* Party Wise Purchase */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Suppliers</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalSuppliers || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Purchases</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPurchases || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Paid</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPaid || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Balance Payable</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPayable || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawParties = reportData.parties || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const parties = rawParties.filter((p: any) => {
                    if (!q) return true;
                    const name = (p.partyName || p.name || "").toLowerCase();
                    const phone = (p.phone || "").toLowerCase();
                    const gstin = (p.gstin || "").toLowerCase();
                    return name.includes(q) || phone.includes(q) || gstin.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(parties);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-17">
<table className="w-full min-w-[800px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Supplier Name</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3">GSTIN</th>
                              <th className="py-2.5 px-3 text-right">Bills Count</th>
                              <th className="py-2.5 px-3 text-right">Purchases (₹)</th>
                              <th className="py-2.5 px-3 text-right">Paid (₹)</th>
                              <th className="py-2.5 px-3 text-right">Balance Payable (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ વેપારી મળ્યા નથી" : "No suppliers match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((p: any, idx: number) => (
                                <tr key={p.partyId || p.id || `party-purch-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{p.partyName || p.name}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{p.phone || "—"}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{p.gstin || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{p.billCount || 0}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{p.totalPurchases}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{p.totalPaid}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{p.balancePayable}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "purchase-returns" ? (
              /* Purchase Returns (Debit Notes) */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Returns</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalReturns || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Taxable Reversal</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalTaxable || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Debit Note Amount</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.grandTotal || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawReturns = reportData.returns || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const returns = rawReturns.filter((r: any) => {
                    if (!q) return true;
                    const dn = (r.debitNoteNumber || r.returnNumber || "").toLowerCase();
                    const party = (r.partyName || r.party?.name || "").toLowerCase();
                    const reason = (r.reason || "").toLowerCase();
                    return dn.includes(q) || party.includes(q) || reason.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(returns);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-18">
<table className="w-full min-w-[700px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Debit Note #</th>
                              <th className="py-2.5 px-3">Date</th>
                              <th className="py-2.5 px-3">Supplier Name</th>
                              <th className="py-2.5 px-3">Reason</th>
                              <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                              <th className="py-2.5 px-3 text-right">Debit Amount (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ડેબિટ નોટ મળી નથી" : "No returns found matching search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((r: any, idx: number) => (
                                <tr key={r.id || `debit-note-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{r.debitNoteNumber || r.returnNumber}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{r.returnDate}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{r.partyName || r.party?.name}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{r.reason || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{r.taxableAmount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-amber-700">₹{r.grandTotal}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "stock-summary" ? (
              /* Stock Summary matching MyBillBook exact layout */
              <div className="space-y-6">
                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((it: any) => {
                    if (!q) return true;
                    const name = (it.name || it.itemName || "").toLowerCase();
                    const batch = (it.batchNumber || "").toLowerCase();
                    const sku = (it.sku || it.barcode || it.itemCode || "").toLowerCase();
                    const cat = (it.category || it.categoryName || "").toLowerCase();
                    return name.includes(q) || batch.includes(q) || sku.includes(q) || cat.includes(q);
                  });

                  const displayValuation = q
                    ? items.reduce((sum: number, it: any) => sum + Number(it.totalValuation ?? it.valuation ?? 0), 0)
                    : Number(reportData.totals?.grandStockValuation ?? reportData.summary?.totalValuation ?? 0);
                  const displayQuantity = q
                    ? items.reduce((sum: number, it: any) => sum + Number(it.currentStockQuantity ?? it.currentStock ?? 0), 0)
                    : Number(reportData.totals?.grandStockQuantity ?? reportData.summary?.totalQuantity ?? 0);

                  const { paginatedList, safePage, totalEntries } = paginateList(items);

                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                          <span className="text-xs text-[#2563EB] font-medium flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <span className="text-slate-500 font-normal">Total Stock Value</span>
                          </span>
                          <p className="font-bold text-xl sm:text-2xl text-slate-800 mt-1">
                            ₹ {Number(displayValuation).toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                          </p>
                        </div>

                        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs">
                          <span className="text-xs text-[#2563EB] font-medium flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <span className="text-slate-500 font-normal">Total Stock Quantity</span>
                          </span>
                          <p className="font-bold text-xl sm:text-2xl text-slate-800 mt-1">
                            {Math.round(Number(displayQuantity))}
                          </p>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-19">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                                <th className="py-2.5 px-3">Item Name</th>
                                <th className="py-2.5 px-3">Batch Number</th>
                                <th className="py-2.5 px-3">Item Code</th>
                                <th className="py-2.5 px-3 text-right">Purchase Price</th>
                                <th className="py-2.5 px-3 text-right">Selling Price</th>
                                <th className="py-2.5 px-3 text-right">Stock Quantity</th>
                                <th className="py-2.5 px-3 text-right">Stock Value</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="py-8 text-center text-slate-400">
                                    {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((it: any, idx: number) => (
                                  <tr key={it.id || it.itemId || it.sku || `stock-item-${idx}`} className="hover:bg-slate-50 transition-colors">
                                    <td className="py-2.5 px-3 font-semibold text-slate-900">{it.name || it.itemName}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-slate-500">{it.batchNumber || "—"}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-slate-500">{it.sku || it.barcode || it.itemCode || "—"}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums">
                                      {Number(it.purchaseRate || 0) > 0 ? `₹ ${Number(it.purchaseRate).toLocaleString("en-IN")}` : "—"}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums">
                                      {Number(it.retailPrice || it.salePrice || 0) > 0 ? `₹ ${Number(it.retailPrice || it.salePrice).toLocaleString("en-IN")}` : "—"}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-slate-900">
                                      {Number(it.currentStockQuantity ?? it.currentStock ?? 0).toFixed(1)} {it.uomSymbol || it.uom || "PCS"}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-slate-900">
                                      ₹ {Number(it.totalValuation ?? it.valuation ?? 0).toLocaleString("en-IN")}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : activeTab === "stock-movement" ? (
              /* Stock Movement */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Transactions</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{(reportData.transactions || []).length}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Inward Qty</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.totalInward || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Outward Qty</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.totalOutward || 0}</p>
                  </div>
                </div>

                {(() => {
                  const rawTxns = reportData.transactions || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const transactions = rawTxns.filter((t: any) => {
                    if (!q) return true;
                    const doc = (t.docType || "").toLowerCase();
                    const it = (t.item || t.itemName || "").toLowerCase();
                    const wh = (t.warehouse || "").toLowerCase();
                    return doc.includes(q) || it.includes(q) || wh.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(transactions);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-20">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Date</th>
                              <th className="py-2.5 px-3">Document Type</th>
                              <th className="py-2.5 px-3">Item Name</th>
                              <th className="py-2.5 px-3">Godown / Warehouse</th>
                              <th className="py-2.5 px-3 text-right">Quantity</th>
                              <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                              <th className="py-2.5 px-3 text-right">Valuation (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ વ્યવહાર મળ્યા નથી" : "No stock transactions match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((t: any, idx: number) => (
                                <tr key={t.id || `tx-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{t.date ? String(t.date).slice(0, 10) : "—"}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{t.docType}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{t.item || t.itemName}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{t.warehouse || "Default"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{t.quantity}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{t.rate}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{t.valuation}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "item-batch-report" ? (
              /* Item Batch & Expiry */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Batches</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalBatches || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Expiring Soon (30d)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.expiringSoonCount || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Expired Batches</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.expiredCount || 0}</p>
                  </div>
                </div>

                {(() => {
                  const rawBatches = reportData.batches || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const batches = rawBatches.filter((b: any) => {
                    if (!q) return true;
                    const it = (b.itemName || "").toLowerCase();
                    const batch = (b.batchNumber || "").toLowerCase();
                    return it.includes(q) || batch.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(batches);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-21">
<table className="w-full min-w-[800px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Item Name</th>
                              <th className="py-2.5 px-3">Batch Number</th>
                              <th className="py-2.5 px-3">Mfg Date</th>
                              <th className="py-2.5 px-3">Expiry Date</th>
                              <th className="py-2.5 px-3 text-right">Days Left</th>
                              <th className="py-2.5 px-3 text-right">Stock Qty</th>
                              <th className="py-2.5 px-3 text-right">Valuation (₹)</th>
                              <th className="py-2.5 px-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ બેચ મળ્યા નથી" : "No batches match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((b: any, idx: number) => (
                                <tr key={b.id || `batch-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{b.itemName}</td>
                                  <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{b.batchNumber}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{b.mfgDate}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{b.expiryDate}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">
                                    {b.daysToExpiry !== null ? `${b.daysToExpiry}d` : "—"}
                                  </td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium">{b.currentStock} {b.uom}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 font-medium">₹{b.valuation}</td>
                                  <td className="py-2.5 px-3">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        b.status === "EXPIRED" ? "bg-rose-500" : b.status === "EXPIRING_SOON" ? "bg-amber-500" : "bg-emerald-500"
                                      }`} />
                                      <span>{b.status}</span>
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "low-stock-alert" ? (
              /* Low Stock Alert */
              <div className="space-y-6">
                <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs max-w-xs">
                  <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Items Below Reorder Level</span>
                  <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalLowStockCount || 0}</p>
                </div>

                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((it: any) => {
                    if (!q) return true;
                    const name = (it.name || it.itemName || "").toLowerCase();
                    const cat = (it.category || "").toLowerCase();
                    return name.includes(q) || cat.includes(q);
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-22">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Item Name</th>
                              <th className="py-2.5 px-3">Category</th>
                              <th className="py-2.5 px-3 text-right">Current Stock</th>
                              <th className="py-2.5 px-3 text-right">Min Level</th>
                              <th className="py-2.5 px-3 text-right">Deficit</th>
                              <th className="py-2.5 px-3 text-right">Suggested Reorder</th>
                              <th className="py-2.5 px-3 text-right">Purchase Rate (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No low stock items match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((it: any, idx: number) => (
                                <tr key={it.id || it.itemId || `low-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{it.name}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{it.category || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">{it.currentStock} {it.uom}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">{it.minStockLevel}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">{it.deficit}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">{it.reorderQuantity}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{it.purchaseRate}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "party-ledger" ? (
              /* Party Statement (Ledger) matching MyBillBook exact layout */
              <div className="space-y-6">
                {/* 4 Top KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] font-semibold uppercase flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        {reportData?.closingBalance?.type === "CR"
                          ? "Total Payable (Cr)"
                          : "Total Receivable (Dr)"}
                      </span>
                    </span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      {selectedPartyId
                        ? `₹ ${Math.abs(
                            Number(
                              reportData?.closingBalance?.amount ??
                                reportData?.summary?.closingBalance ??
                                reportData?.summary?.totalReceivable ??
                                0
                            )
                          ).toLocaleString("en-IN")} ${reportData?.closingBalance?.type || "DR"}`
                        : "—"}
                    </p>
                    {selectedPartyId && (
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        Opening: ₹{" "}
                        {Math.abs(
                          Number(
                            reportData?.openingBalance?.amount ??
                              reportData?.summary?.openingBalance ??
                              0
                          )
                        ).toLocaleString("en-IN")}{" "}
                        {reportData?.openingBalance?.type || "DR"}
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] font-semibold uppercase flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Overdue Amount</span>
                    </span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      {selectedPartyId
                        ? `₹ ${Number(
                            reportData?.summary?.overdueAmount ??
                            (reportData?.closingBalance?.type === "DR" ? reportData?.closingBalance?.amount : 0) ??
                            0
                          ).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>

                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] font-semibold uppercase flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                      <span>Total Sales</span>
                    </span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      {selectedPartyId
                        ? `₹ ${Number(
                            reportData?.summary?.totalSales ??
                            reportData?.summary?.totalDebits ??
                            reportData?.totalDebit ??
                            0
                          ).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>

                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] font-semibold uppercase flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>Total Received</span>
                    </span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      {selectedPartyId
                        ? `₹ ${Number(
                            reportData?.summary?.totalReceived ??
                            reportData?.summary?.totalCredits ??
                            reportData?.totalCredit ??
                            0
                          ).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>
                </div>

                {!selectedPartyId ? (
                  <div className="py-24 text-center space-y-3 bg-white border border-[#E2E8F0] rounded-xl">
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-slate-400">
                      <Search className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-500">
                      {lang === "gu" ? "રિપોર્ટ જોવા માટે પ્રથમ પાર્ટી પસંદ કરો" : "Select a Party first to see the reports"}
                    </p>
                  </div>
                ) : (() => {
                  const rawTxns = reportData?.transactions || reportData?.entries || [];
                  const openingAmt = Number(
                    reportData?.openingBalance?.amount ??
                      reportData?.summary?.openingBalance ??
                      0
                  );
                  const openingType = reportData?.openingBalance?.type || "DR";
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const txns = rawTxns.filter((t: any) => {
                    if (!q) return true;
                    const narr = formatPartyLedgerNarration(t).toLowerCase();
                    const vType = (t.voucherType || t.type || "").toLowerCase();
                    const vNo = (t.refNo || t.voucherNumber || "").toLowerCase();
                    return narr.includes(q) || vType.includes(q) || vNo.includes(q);
                  });

                  if (txns.length === 0 && openingAmt <= 0) {
                    return (
                      <div className="py-16 text-center text-xs text-slate-400 italic bg-white border border-[#E2E8F0] rounded-xl">
                        {rawTxns.length === 0
                          ? (lang === "gu" ? "આ સમયગાળા માટે કોઈ વ્યવહાર મળ્યા નથી." : "No transactions recorded for this party in the selected date range.")
                          : (lang === "gu" ? "કોઈ વ્યવહાર ફિલ્ટર સાથે મેળ ખાતો નથી." : "No transactions match your search filter.")}
                      </div>
                    );
                  }
                  const { paginatedList, safePage, totalEntries } = paginateList(txns);
                  const showOpeningRow = safePage === 1 && !q;
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full">
                        <DraggableReportTable storageKey="main-reports-23">
<table className="w-full min-w-max text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3 whitespace-nowrap">Date</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Voucher Type</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Voucher No</th>
                              <th className="py-2.5 px-3 whitespace-nowrap">Narration</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Debit (Dr)</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Credit (Cr)</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">Balance Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {showOpeningRow && (
                              <tr className="bg-amber-50/40 font-medium">
                                <td className="py-2.5 px-3 tabular-nums text-[#64748B] whitespace-nowrap">
                                  {reportData?.period?.fromDate || "—"}
                                </td>
                                <td className="py-2.5 px-3 font-semibold text-amber-800 whitespace-nowrap">
                                  OPENING
                                </td>
                                <td className="py-2.5 px-3 tabular-nums text-slate-500 whitespace-nowrap">—</td>
                                <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                                  {lang === "gu"
                                    ? "શરૂઆતની બાકી (ગયા વર્ષની બાકી)"
                                    : "Opening Balance (Carried forward from previous year)"}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium whitespace-nowrap">
                                  {openingType === "DR"
                                    ? `₹ ${Math.abs(openingAmt).toLocaleString("en-IN")}`
                                    : "—"}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium whitespace-nowrap">
                                  {openingType === "CR"
                                    ? `₹ ${Math.abs(openingAmt).toLocaleString("en-IN")}`
                                    : "—"}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                                  ₹ {Math.abs(openingAmt).toLocaleString("en-IN")} {openingType}
                                </td>
                              </tr>
                            )}
                            {paginatedList.map((t: any, idx: number) => (
                              <tr key={t.id || `txn-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                <td className="py-2.5 px-3 tabular-nums text-[#64748B] whitespace-nowrap">{t.date || t.voucherDate}</td>
                                <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">{t.voucherType || t.type}</td>
                                <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A] whitespace-nowrap">{t.refNo || t.voucherNumber}</td>
                                <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">{formatPartyLedgerNarration(t) || "—"}</td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium whitespace-nowrap">{t.debit ? `₹ ${Number(t.debit).toLocaleString("en-IN")}` : "—"}</td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium whitespace-nowrap">{t.credit ? `₹ ${Number(t.credit).toLocaleString("en-IN")}` : "—"}</td>
                                <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                                  ₹ {Number(t.balance || t.runningBalance || 0).toLocaleString("en-IN")}
                                  {t.balanceType ? (
                                    <span className={`ml-1 text-[10px] font-semibold ${t.balanceType === "CR" ? "text-emerald-700" : "text-slate-600"}`}>
                                      {t.balanceType}
                                    </span>
                                  ) : null}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "party-aging" ? (
              /* Party Aging */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Receivables</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalReceivable || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Not Due</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.notDue || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">0 - 30 Days Overdue</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.overdue0to30 || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">60+ Days Overdue</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.overdue90Plus || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawParties = reportData.parties || reportData.aging || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const parties = rawParties.filter((p: any) => {
                    if (!q) return true;
                    const name = (p.partyName || "").toLowerCase();
                    const phone = (p.phone || "").toLowerCase();
                    return name.includes(q) || phone.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(parties);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-24">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Customer Name</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3 text-center">Credit Days</th>
                              <th className="py-2.5 px-3 text-right">Not Due (₹)</th>
                              <th className="py-2.5 px-3 text-right">0 - 30 Days (₹)</th>
                              <th className="py-2.5 px-3 text-right">31 - 60 Days (₹)</th>
                              <th className="py-2.5 px-3 text-right">61 - 90 Days (₹)</th>
                              <th className="py-2.5 px-3 text-right">90+ Days (₹)</th>
                              <th className="py-2.5 px-3 text-right">Total Due (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={9} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ગ્રાહક મળ્યા નથી" : "No customer aging records match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((p: any, idx: number) => (
                                <tr key={p.partyId || p.id || `party-aging-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{p.partyName}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{p.phone || "—"}</td>
                                  <td className="py-2.5 px-3 text-center tabular-nums">{p.creditDays || 0}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">₹{p.notDue}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{p.overdue0to30}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{p.overdue31to60}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">₹{p.overdue61to90}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-800 font-medium">₹{p.overdue90Plus}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">₹{p.totalDue}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "outstanding" ? (
              /* Outstanding Balances */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Parties</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalParties || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Receivables (Debtors)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalReceivables || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Payables (Creditors)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPayables || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Net Outstanding</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.netOutstanding || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((b: any) => {
                    if (outstandingPartyFilter !== "ALL" && b.partyType !== outstandingPartyFilter) return false;
                    if (!q) return true;
                    const name = (b.name || "").toLowerCase();
                    const phone = (b.phone || "").toLowerCase();
                    const gstin = (b.gstin || "").toLowerCase();
                    return name.includes(q) || phone.includes(q) || gstin.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-25">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Party Name</th>
                              <th className="py-2.5 px-3">Type</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3">GSTIN</th>
                              <th className="py-2.5 px-3 text-right">Unpaid Bills</th>
                              <th className="py-2.5 px-3 text-right">Sales Outstanding (₹)</th>
                              <th className="py-2.5 px-3 text-right">Purchase Outstanding (₹)</th>
                              <th className="py-2.5 px-3 text-right">Ledger Balance (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ પાર્ટી મળી નથી" : "No outstanding parties match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((b: any, idx: number) => (
                                <tr key={b.partyId || b.id || `outst-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{b.name}</td>
                                  <td className="py-2.5 px-3">
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                                      {b.partyType}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{b.phone || "—"}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{b.gstin || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">{b.unpaidInvoicesCount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{b.salesOutstanding}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums">₹{b.purchaseOutstanding}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                    ₹{b.ledgerBalance} <span className="text-[10px] font-normal text-[#64748B]">{b.balanceType}</span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "profit-loss" ? (
              /* Profit & Loss */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Gross Profit</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{Number(reportData.tradingAccount?.tradingGrossProfit ?? reportData.grossProfit ?? reportData.summary?.grossProfit ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Net Profit</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{Number(reportData.tradingAccount?.tradingNetProfit ?? reportData.netProfit ?? reportData.summary?.netProfit ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Cost of Goods Sold</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{Number(reportData.tradingAccount?.costOfGoodsSold ?? reportData.costOfGoodsSold ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Closing Stock Valuation</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{Number(reportData.tradingAccount?.closingStockValuation ?? reportData.closingStockValuation ?? 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border border-[#E2E8F0] rounded-xl p-4 bg-white shadow-2xs">
                    <div className="flex justify-between items-center pb-2.5 mb-3 border-b border-[#E2E8F0] font-bold text-[#0F172A] text-xs">
                      <span className="tracking-wider uppercase">EXPENSES (DEBIT)</span>
                      <span className="tabular-nums">₹{Number(reportData.summary?.totalExpenses ?? reportData.totalExpenses ?? 0).toFixed(2)}</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between font-semibold text-[#0F172A]">
                          <span>Direct Expenses</span>
                          <span className="tabular-nums text-[#0F172A]">
                            ₹{Number(reportData.directExpenses?.total ?? reportData.summary?.directExpenses ?? (typeof reportData.directExpenses === "number" ? reportData.directExpenses : 0)).toFixed(2)}
                          </span>
                        </div>
                        {Array.isArray(reportData.directExpenses?.accounts) && reportData.directExpenses.accounts.length > 0 && (
                          <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-slate-200">
                            {reportData.directExpenses.accounts.map((acc: any) => (
                              <div key={acc.id || acc.name} className="flex justify-between text-[11px] text-[#64748B]">
                                <span>{acc.name}</span>
                                <span className="tabular-nums">₹{Number(acc.amount || 0).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-[#0F172A]">
                          <span>Indirect Expenses</span>
                          <span className="tabular-nums text-[#0F172A]">
                            ₹{Number(reportData.indirectExpenses?.total ?? reportData.summary?.indirectExpenses ?? (typeof reportData.indirectExpenses === "number" ? reportData.indirectExpenses : 0)).toFixed(2)}
                          </span>
                        </div>
                        {Array.isArray(reportData.indirectExpenses?.accounts) && reportData.indirectExpenses.accounts.length > 0 && (
                          <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-slate-200">
                            {reportData.indirectExpenses.accounts.map((acc: any) => (
                              <div key={acc.id || acc.name} className="flex justify-between text-[11px] text-[#64748B]">
                                <span>{acc.name}</span>
                                <span className="tabular-nums">₹{Number(acc.amount || 0).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#E2E8F0] rounded-xl p-4 bg-white shadow-2xs">
                    <div className="flex justify-between items-center pb-2.5 mb-3 border-b border-[#E2E8F0] font-bold text-[#0F172A] text-xs">
                      <span className="tracking-wider uppercase">INCOME (CREDIT)</span>
                      <span className="tabular-nums">₹{Number(reportData.summary?.totalIncome ?? reportData.totalIncome ?? 0).toFixed(2)}</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between font-semibold text-[#0F172A]">
                          <span>Direct Income / Sales</span>
                          <span className="tabular-nums text-[#0F172A]">
                            ₹{Number(reportData.directIncome?.total ?? reportData.summary?.directIncome ?? (typeof reportData.directIncome === "number" ? reportData.directIncome : 0)).toFixed(2)}
                          </span>
                        </div>
                        {Array.isArray(reportData.directIncome?.accounts) && reportData.directIncome.accounts.length > 0 && (
                          <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-slate-200">
                            {reportData.directIncome.accounts.map((acc: any) => (
                              <div key={acc.id || acc.name} className="flex justify-between text-[11px] text-[#64748B]">
                                <span>{acc.name}</span>
                                <span className="tabular-nums">₹{Number(acc.amount || 0).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex justify-between font-semibold text-[#0F172A]">
                          <span>Indirect Income</span>
                          <span className="tabular-nums text-[#0F172A]">
                            ₹{Number(reportData.indirectIncome?.total ?? reportData.summary?.indirectIncome ?? (typeof reportData.indirectIncome === "number" ? reportData.indirectIncome : 0)).toFixed(2)}
                          </span>
                        </div>
                        {Array.isArray(reportData.indirectIncome?.accounts) && reportData.indirectIncome.accounts.length > 0 && (
                          <div className="pl-3 mt-1 space-y-0.5 border-l-2 border-slate-200">
                            {reportData.indirectIncome.accounts.map((acc: any) => (
                              <div key={acc.id || acc.name} className="flex justify-between text-[11px] text-[#64748B]">
                                <span>{acc.name}</span>
                                <span className="tabular-nums">₹{Number(acc.amount || 0).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === "balance-sheet" ? (
              /* Balance Sheet matching MyBillBook exact layout with live dynamic accounting data */
              (() => {
                const equityAccs = Array.isArray(reportData.equity?.accounts)
                  ? reportData.equity.accounts
                  : [];
                const liabilityAccs = Array.isArray(reportData.liabilities?.accounts)
                  ? reportData.liabilities.accounts
                  : [];
                const assetAccs = Array.isArray(reportData.assets?.accounts)
                  ? reportData.assets.accounts
                  : [];

                // Liabilities & Equity mapping
                const capitalAccounts = equityAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("capital") ||
                  (a.name || "").toLowerCase().includes("capital")
                );
                const capitalTotal = capitalAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const creditorsAccounts = liabilityAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("creditor") ||
                  (a.groupName || "").toLowerCase().includes("payable")
                );
                const creditorsTotal = creditorsAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const taxPayableAccounts = liabilityAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("tax") ||
                  (a.groupName || "").toLowerCase().includes("duties")
                );
                const taxPayableTotal = taxPayableAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const loanAccounts = liabilityAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("loan") ||
                  (a.groupName || "").toLowerCase().includes("borrowing")
                );
                const loansTotal = loanAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const otherLiabilities = liabilityAccs.filter(
                  (a: any) =>
                    !creditorsAccounts.includes(a) &&
                    !taxPayableAccounts.includes(a) &&
                    !loanAccounts.includes(a)
                );
                const otherLiabilitiesTotal = otherLiabilities.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const currentLiabilitiesTotal =
                  creditorsTotal + taxPayableTotal + otherLiabilitiesTotal;

                const netIncomeTotal = Number(
                  reportData.equity?.netProfitOrLoss ??
                  reportData.netIncome ??
                  reportData.netProfit ??
                  0
                );

                const totalLiabilitiesAndEquity = Number(
                  reportData.totalLiabilitiesAndEquity ??
                  (Number(reportData.liabilities?.total || 0) +
                    Number(reportData.equity?.total || 0) +
                    netIncomeTotal)
                );

                // Assets mapping
                const cashInHandAccounts = assetAccs.filter(
                  (a: any) =>
                    (a.groupName || "").toLowerCase().includes("cash") ||
                    (a.name || "").toLowerCase().includes("cash")
                );
                const cashInHandTotal = cashInHandAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const bankAccounts = assetAccs.filter(
                  (a: any) =>
                    ((a.groupName || "").toLowerCase().includes("bank") ||
                     (a.name || "").toLowerCase().includes("bank")) &&
                    !cashInHandAccounts.includes(a)
                );
                const bankTotal = bankAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const debtorAccounts = assetAccs.filter(
                  (a: any) =>
                    (a.groupName || "").toLowerCase().includes("debtor") ||
                    (a.groupName || "").toLowerCase().includes("receivable")
                );
                const debtorsTotal = debtorAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const taxReceivableAccounts = assetAccs.filter(
                  (a: any) =>
                    (a.groupName || "").toLowerCase().includes("tax") ||
                    (a.groupName || "").toLowerCase().includes("duties") ||
                    (a.groupName || "").toLowerCase().includes("itc")
                );
                const taxReceivableTotal = taxReceivableAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const fixedAssetAccounts = assetAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("fixed")
                );
                const fixedAssetsTotal = fixedAssetAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const investmentAccounts = assetAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("invest")
                );
                const investmentsTotal = investmentAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const loanAdvanceAccounts = assetAccs.filter((a: any) =>
                  (a.groupName || "").toLowerCase().includes("advance")
                );
                const loanAdvancesTotal = loanAdvanceAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const inventoryAccounts = assetAccs.filter(
                  (a: any) =>
                    (a.groupName || "").toLowerCase().includes("stock") ||
                    (a.groupName || "").toLowerCase().includes("inventory")
                );
                const inventoryInAssetsTotal = inventoryAccounts.reduce(
                  (sum: number, a: any) => sum + Number(a.amount || 0),
                  0
                );

                const totalAssets = Number(
                  reportData.assets?.total ?? reportData.totalAssets ?? 0
                );

                const differenceAmount = Number(
                  reportData.difference ??
                  Math.abs(totalAssets - totalLiabilitiesAndEquity)
                );
                const isBalanced =
                  reportData.isBalanced ?? (differenceAmount < 0.01);

                return (
                  <div className="space-y-4">
                    {!isBalanced && differenceAmount > 0.01 && (
                      <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                          <span>
                            <strong>Unbalanced Books Notice:</strong> There is an accounting difference of ₹{differenceAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })} between Total Assets (₹{totalAssets.toLocaleString("en-IN", { minimumFractionDigits: 2 })}) and Total Liabilities & Equity (₹{totalLiabilitiesAndEquity.toLocaleString("en-IN", { minimumFractionDigits: 2 })}). This difference originates from unbalanced opening balances in the General Ledger.
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-2xs">
                      {/* LIABILITIES COLUMN */}
                      <div className="flex flex-col justify-between">
                        <div>
                          <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0]">
                            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                              LIABILITIES & CAPITAL
                            </span>
                          </div>

                          <div className="divide-y divide-[#E2E8F0] text-xs">
                            {/* Capital */}
                            <div className="p-3.5 space-y-1">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Capital & Owner Equity</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {capitalTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=JOURNAL&accountName=Proprietor+Capital+Account&narration=Owner+Capital+Investment"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Current Liability */}
                            <div className="p-3.5 space-y-2">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Current Liabilities</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {currentLiabilitiesTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div className="pl-3 space-y-1.5 text-[#64748B] text-[11px]">
                                <div className="flex justify-between">
                                  <span>Duties & Taxes (Tax Payable)</span>
                                  <span className="tabular-nums">
                                    ₹ {taxPayableTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Accounts Payable (Sundry Creditors)</span>
                                  <span className="tabular-nums">
                                    ₹ {creditorsTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                {otherLiabilitiesTotal !== 0 && (
                                  <div className="flex justify-between">
                                    <span>Other Current Liabilities</span>
                                    <span className="tabular-nums">
                                      ₹ {otherLiabilitiesTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=JOURNAL&narration=Record+Current+Liability"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Loans */}
                            <div className="p-3.5 space-y-1">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Loans & Borrowings</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {loansTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=RECEIPT&narration=Bank+or+Director+Loan+Received"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Net Income */}
                            <div className="p-3.5 flex items-center justify-between font-bold text-[#0F172A] bg-[#F8FAFC]">
                              <span className="flex items-center gap-1.5">
                                <span>Net Profit / (Loss) for the Period</span>
                                <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                              </span>
                              <span
                                className={`tabular-nums font-bold ${
                                  netIncomeTotal >= 0 ? "text-[#0F172A]" : "text-rose-700"
                                }`}
                              >
                                ₹ {netIncomeTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Total Liabilities & Equity Footer */}
                        <div className="bg-[#F8FAFC] px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between font-bold text-[#0F172A] text-xs sm:text-sm">
                          <span>Total Liabilities & Equity</span>
                          <span className="tabular-nums">
                            ₹ {totalLiabilitiesAndEquity.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>

                      {/* ASSETS COLUMN */}
                      <div className="flex flex-col justify-between">
                        <div>
                          <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E2E8F0]">
                            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                              ASSETS
                            </span>
                          </div>

                          <div className="divide-y divide-[#E2E8F0] text-xs">
                            {/* Current Assets */}
                            <div className="p-3.5 space-y-2">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Current Assets</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {(cashInHandTotal + bankTotal + debtorsTotal + taxReceivableTotal + inventoryInAssetsTotal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>

                              <div className="pl-3 space-y-1.5 text-[#64748B] text-[11px]">
                                <div className="flex justify-between">
                                  <span>Cash In Hand</span>
                                  <span className="tabular-nums">
                                    ₹ {cashInHandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Cash In Bank</span>
                                  <span className="tabular-nums">
                                    ₹ {bankTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Accounts Receivables (Sundry Debtors)</span>
                                  <span className="tabular-nums">
                                    ₹ {debtorsTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Duties & Taxes (ITC Tax Receivable)</span>
                                  <span className="tabular-nums">
                                    ₹ {taxReceivableTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span title="In periodic inventory mode, physical stock valuation is maintained in Inventory/Stock module.">
                                    Stock-in-hand (General Ledger Asset)
                                  </span>
                                  <span className="tabular-nums">
                                    ₹ {inventoryInAssetsTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=JOURNAL&narration=Record+Current+Asset"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer block pt-0.5"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Fixed Assets */}
                            <div className="p-3.5 space-y-1">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Fixed Assets</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {fixedAssetsTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=PAYMENT&narration=Purchase+of+Fixed+Asset"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Investments */}
                            <div className="p-3.5 space-y-1">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Investments</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {investmentsTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=PAYMENT&narration=Investment+Purchase"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>

                            {/* Loans Advance */}
                            <div className="p-3.5 space-y-1">
                              <div className="flex items-center justify-between font-bold text-[#0F172A]">
                                <span className="flex items-center gap-1.5">
                                  <span>Loans & Advances</span>
                                  <span className="text-slate-400 font-normal text-[10px]">ℹ</span>
                                </span>
                                <span className="tabular-nums">
                                  ₹ {loanAdvancesTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    "/accounting/vouchers/new?type=PAYMENT&narration=Staff+Advance+or+Security+Deposit"
                                  )
                                }
                                className="text-[11px] text-[#0047BA] hover:underline font-medium cursor-pointer"
                              >
                                + Add New Entry
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Total Assets Footer */}
                        <div className="bg-[#F8FAFC] px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between font-bold text-[#0F172A] text-xs sm:text-sm">
                          <span>Total Assets</span>
                          <span className="tabular-nums">
                            ₹ {totalAssets.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : activeTab === "expense-category" ? (
              /* Expense Category Report */
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Expense Categories</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalCategories || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Expenses</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalExpenseAmount || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawCategories = reportData.categories || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const categories = rawCategories.filter((c: any) => {
                    if (!q) return true;
                    const name = (c.categoryName || "").toLowerCase();
                    const grp = (c.groupName || "").toLowerCase();
                    return name.includes(q) || grp.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(categories);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-26">
<table className="w-full min-w-[650px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Expense Category / Ledger</th>
                              <th className="py-2.5 px-3">Account Group</th>
                              <th className="py-2.5 px-3 text-right">Voucher Entries</th>
                              <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ કેટેગરી મળી નથી" : "No expense categories match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((c: any, idx: number) => (
                                <tr key={c.id || `exp-cat-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{c.categoryName}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{c.groupName}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">{c.voucherCount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{c.totalAmount}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "hsn-sales-summary" ? (
              /* HSN Summary */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total HSN Codes</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalHsns || 0}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Qty Sold</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalQuantity || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Taxable Amount</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalTaxable || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Outward Value</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalValue || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawRecords = reportData.records || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const records = rawRecords.filter((h: any) => {
                    if (!q) return true;
                    const code = (h.hsnCode || "").toLowerCase();
                    const desc = (h.description || "").toLowerCase();
                    return code.includes(q) || desc.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(records);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-27">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">HSN / SAC Code</th>
                              <th className="py-2.5 px-3">Description</th>
                              <th className="py-2.5 px-3">UOM</th>
                              <th className="py-2.5 px-3 text-right">Total Qty</th>
                              <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                              <th className="py-2.5 px-3 text-right">CGST (₹)</th>
                              <th className="py-2.5 px-3 text-right">SGST (₹)</th>
                              <th className="py-2.5 px-3 text-right">IGST (₹)</th>
                              <th className="py-2.5 px-3 text-right">Total Value (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={9} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ HSN કોડ મળ્યા નથી" : "No HSN records match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((h: any, idx: number) => (
                                <tr key={h.hsnCode || `hsn-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{h.hsnCode}</td>
                                  <td className="py-2.5 px-3 font-medium text-[#0F172A]">{h.description}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{h.uom}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">{h.totalQuantity}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">₹{h.totalTaxable}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{h.cgstAmount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{h.sgstAmount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{h.igstAmount}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{h.totalValue}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "receipt-payment" ? (
              /* Receipt & Payment Register (Cash & Bank Book) */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Receipts (Inflows)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalReceipts || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Payments (Outflows)</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalPayments || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Contra</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.totalContra || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Net Cash Movement</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.summary?.netCashMovement || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawItems = reportData.items || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const items = rawItems.filter((v: any) => {
                    if (!q) return true;
                    const p = (v.partyOrAccountName || "").toLowerCase();
                    const vn = (v.voucherNumber || "").toLowerCase();
                    const narr = (v.narration || "").toLowerCase();
                    const bk = (v.bankCashAccount || "").toLowerCase();
                    return p.includes(q) || vn.includes(q) || narr.includes(q) || bk.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(items);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-28">
<table className="w-full min-w-[800px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Voucher No</th>
                              <th className="py-2.5 px-3">Date</th>
                              <th className="py-2.5 px-3">Type</th>
                              <th className="py-2.5 px-3">Party / Ledger Account</th>
                              <th className="py-2.5 px-3">Bank / Cash Ledger</th>
                              <th className="py-2.5 px-3">Narration</th>
                              <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ વાઉચર મળ્યા નથી" : "No receipt/payment vouchers match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((v: any, idx: number) => (
                                <tr key={v.id || v.voucherNumber || `vouch-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 tabular-nums font-semibold text-[#0F172A]">{v.voucherNumber}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{v.voucherDate}</td>
                                  <td className="py-2.5 px-3">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        v.voucherType === "RECEIPT"
                                          ? "bg-emerald-500"
                                          : v.voucherType === "PAYMENT"
                                          ? "bg-rose-500"
                                          : "bg-blue-500"
                                      }`} />
                                      <span>{v.voucherType}</span>
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{v.partyOrAccountName}</td>
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{v.bankCashAccount}</td>
                                  <td className="py-2.5 px-3 text-[#64748B] max-w-xs truncate">{formatPartyLedgerNarration(v) || "—"}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{v.totalAmount}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "trial-balance" ? (
              /* Trial Balance */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Period Debits</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.totals?.totalPeriodDebit || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Period Credits</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.totals?.totalPeriodCredit || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Closing Debit Total</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.totals?.totalClosingDebit || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Closing Credit Total</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.totals?.totalClosingCredit || "0.00"}</p>
                  </div>
                </div>

                {(() => {
                  const rawAccounts = reportData.accounts || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const accounts = rawAccounts.filter((a: any) => {
                    if (!q) return true;
                    const name = (a.accountName || "").toLowerCase();
                    const code = (a.accountCode || "").toLowerCase();
                    const grp = (a.groupName || "").toLowerCase();
                    return name.includes(q) || code.includes(q) || grp.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(accounts);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-29">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                              <th className="py-2.5 px-3">Account Code</th>
                              <th className="py-2.5 px-3">Ledger Account</th>
                              <th className="py-2.5 px-3">Group</th>
                              <th className="py-2.5 px-3">Nature</th>
                              <th className="py-2.5 px-3 text-right">Period Debit (₹)</th>
                              <th className="py-2.5 px-3 text-right">Period Credit (₹)</th>
                              <th className="py-2.5 px-3 text-right">Closing Debit (₹)</th>
                              <th className="py-2.5 px-3 text-right">Closing Credit (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ખાતા મળ્યા નથી" : "No ledger accounts match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((a: any, idx: number) => (
                                <tr key={a.accountCode || a.accountName || `acc-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{a.accountCode || "—"}</td>
                                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{a.accountName}</td>
                                  <td className="py-2.5 px-3 text-[#64748B]">{a.groupName}</td>
                                  <td className="py-2.5 px-3">
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                                      {a.nature}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">₹{a.periodDebit}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">₹{a.periodCredit}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{a.closingDebit}</td>
                                  <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{a.closingCredit}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}
              </div>
            ) : activeTab === "daybook" ? (
              /* Daybook (Rojmel / Daily Register - Matching MyBillBook) */
              <div className="space-y-6">
                {(() => {
                  const rawEntries = reportData.entries || [];
                  const filteredEntries = rawEntries.filter((e: any) => {
                    // Filter by Transaction Type
                    if (filterTransactionType !== "ALL") {
                      const vType = (e.voucherType || "").toLowerCase();
                      const narr = (e.narration || "").toLowerCase();
                      if (filterTransactionType === "Sales Invoices" && !vType.includes("sales") && !narr.includes("sales")) return false;
                      if (filterTransactionType === "Purchase Invoices" && !vType.includes("purchase") && !narr.includes("purchase")) return false;
                      if (filterTransactionType === "Payment In" && e.type !== "JAMA" && !vType.includes("receipt") && !narr.includes("in")) return false;
                      if (filterTransactionType === "Payment Out" && e.type !== "UDHAR" && !vType.includes("payment") && !narr.includes("out")) return false;
                      if (filterTransactionType === "Quotation / Estimate" && !vType.includes("quotation") && !narr.includes("quotation")) return false;
                      if (filterTransactionType === "Sales Return" && !vType.includes("sales return") && !narr.includes("sales return")) return false;
                      if (filterTransactionType === "Purchase Return" && !vType.includes("purchase return") && !narr.includes("purchase return")) return false;
                      if (filterTransactionType === "Purchase Orders" && !vType.includes("order") && !narr.includes("order")) return false;
                      if (filterTransactionType === "Add Money" && !narr.includes("add money") && !vType.includes("contra")) return false;
                    }
                    // Filter by Party / Narration Query
                    if (filterPartyQuery.trim()) {
                      const q = filterPartyQuery.toLowerCase();
                      const pName = (e.partyName || "").toLowerCase();
                      const narr = (e.narration || "").toLowerCase();
                      const vNo = (e.voucherNumber || "").toLowerCase();
                      if (!pName.includes(q) && !narr.includes(q) && !vNo.includes(q)) return false;
                    }
                    return true;
                  });

                  const totalMoneyIn = filteredEntries.reduce(
                    (s: number, e: any) =>
                      s + (Number(e.credit) > 0 ? Number(e.credit) : (e.type === "JAMA" ? Number(e.totalAmount || 0) : 0)),
                    0
                  );
                  const totalMoneyOut = filteredEntries.reduce(
                    (s: number, e: any) =>
                      s + (Number(e.debit) > 0 ? Number(e.debit) : (e.type === "UDHAR" ? Number(e.totalAmount || 0) : 0)),
                    0
                  );
                  const netAmount = totalMoneyIn - totalMoneyOut;

                  const { paginatedList, safePage, totalEntries } = paginateList(filteredEntries);

                  return (
                    <>
                      {/* MyBillBook Clean Daybook Metric Strip */}
                      <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#0F172A] shadow-2xs">
                        <div className="flex items-center gap-2">
                          <span className="text-[#64748B]">Net Amount:</span>
                          <span className="tabular-nums font-bold text-sm text-[#0F172A]">
                            {netAmount < 0
                              ? `- ₹ ${Math.abs(netAmount).toLocaleString("en-IN", { minimumFractionDigits: 1 })}`
                              : `₹ ${netAmount.toLocaleString("en-IN", { minimumFractionDigits: 1 })}`}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          Closing Cash: <span className="font-bold text-[#0F172A]">₹ {Number(reportData.closingCashBalance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>

                      {/* MyBillBook Exact Column Table */}
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-30">
<table className="w-full min-w-[850px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-bold tracking-wider">
                                <th className="py-2.5 px-3">{lang === "gu" ? "તારીખ" : "DATE"}</th>
                                <th className="py-2.5 px-3">{lang === "gu" ? "પાર્ટીનું નામ" : "PARTY NAME"}</th>
                                <th className="py-2.5 px-3">{lang === "gu" ? "વ્યવહાર પ્રકાર" : "TRANSACTION TYPE"}</th>
                                <th className="py-2.5 px-3">{lang === "gu" ? "વ્યવહાર નં." : "TRANSACTION NO."}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "કુલ રકમ" : "TOTAL AMOUNT"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "આવેલી રકમ" : "MONEY IN"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "ગયેલી રકમ" : "MONEY OUT"}</th>
                                <th className="py-2.5 px-3 text-right">{lang === "gu" ? "બાકી રકમ" : "BALANCE AMOUNT"}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0]">
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={8} className="py-8 text-center text-slate-400">
                                    {lang === "gu" ? "કોઈ વ્યવહાર મળ્યો નથી" : "No daybook transactions match your filters"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((e: any, idx: number) => {
                                  const moneyIn = Number(e.credit) > 0 ? Number(e.credit) : (e.type === "JAMA" ? Number(e.totalAmount || 0) : 0);
                                  const moneyOut = Number(e.debit) > 0 ? Number(e.debit) : (e.type === "UDHAR" ? Number(e.totalAmount || 0) : 0);
                                  const totalAmt = Number(e.totalAmount || (moneyIn > 0 ? moneyIn : moneyOut));
                                  const party = e.partyName || formatPartyLedgerNarration(e) || "General Account";
                                  const vType = (e.voucherType || e.type || "").toUpperCase();
                                  const vId = e.voucherId || e.id;
                                  let targetLink: string | undefined = undefined;
                                  if ((vType.includes("SALES") || vType.includes("INVOICE")) && vId) targetLink = `/sales/invoices/${vId}`;
                                  else if (vType.includes("PURCHASE") && vId) targetLink = `/purchases/invoices/${vId}`;
                                  else if ((vType.includes("RECEIPT") || vType.includes("PAYMENT_IN")) && vId) targetLink = `/sales/payment-in/${vId}`;
                                  else if ((vType.includes("PAYMENT_OUT") || vType.includes("PAYMENT")) && vId) targetLink = `/purchases/payment-out/${vId}`;
                                  else if (e.voucherNumber) targetLink = `/app/home/vouchers/all_transactions?search=${encodeURIComponent(e.voucherNumber)}`;

                                  return (
                                    <tr
                                      key={idx}
                                      onClick={() => targetLink && router.push(targetLink)}
                                      className={`hover:bg-[#F8FAFC] transition-colors ${targetLink ? "cursor-pointer" : ""}`}
                                    >
                                      <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{e.date || reportData.date || "—"}</td>
                                      <td className="py-2.5 px-3 font-medium text-[#0F172A]">{party}</td>
                                      <td className="py-2.5 px-3">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                          <span className={`w-1.5 h-1.5 rounded-full ${
                                            e.type === "JAMA" || moneyIn > 0
                                              ? "bg-emerald-500"
                                              : "bg-rose-500"
                                          }`} />
                                          <span>{e.voucherType || e.type || "Transaction"}</span>
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 tabular-nums font-semibold text-[#0F172A]">{e.voucherNumber || "—"}</td>
                                      <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                        ₹{totalAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A] font-medium">
                                        {moneyIn > 0 ? `₹${moneyIn.toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—"}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A] font-medium">
                                        {moneyOut > 0 ? `₹${moneyOut.toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—"}
                                      </td>
                                      <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">
                                        ₹{Number(e.balanceAmount || reportData.closingCashBalance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
</DraggableReportTable>
                        </div>
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={reportPageSize}
                          totalEntries={totalEntries}
                          onPageChange={setReportPage}
                          onPageSizeChange={setReportPageSize}
                          lang={lang}
                        />
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : activeTab === "cash-flow" ? (
              /* Cash Flow Statement */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Opening Cash & Bank</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.openingCashAndBank || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Net Operating Cash</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.operatingActivities?.netOperatingCashFlow || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Net Investing & Financing</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{(Number(reportData.investingActivities?.netInvestingCashFlow || 0) + Number(reportData.financingActivities?.netFinancingCashFlow || 0)).toFixed(2)}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Closing Cash & Bank</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.closingCashAndBank || "0.00"}</p>
                  </div>
                </div>

                <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-31">
<table className="w-full min-w-[650px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                          <th className="py-2.5 px-3">Activity Classification</th>
                          <th className="py-2.5 px-3">Particulars / Source</th>
                          <th className="py-2.5 px-3 text-right">Inflow / (Outflow) (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        <tr className="bg-[#F8FAFC] font-bold text-[#0F172A]">
                          <td colSpan={2} className="py-2.5 px-3">1. CASH FLOW FROM OPERATING ACTIVITIES</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">₹{reportData.operatingActivities?.netOperatingCashFlow}</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 text-[#64748B] pl-6">Inflow</td>
                          <td className="py-2 px-3 text-[#0F172A]">Receipts from Customers & Sales</td>
                          <td className="py-2 px-3 text-right tabular-nums text-[#0F172A] font-medium">₹{reportData.operatingActivities?.inflows?.totalInflows || "0.00"}</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 text-[#64748B] pl-6">Outflow</td>
                          <td className="py-2 px-3 text-[#0F172A]">Payments to Suppliers & Operating Expenses</td>
                          <td className="py-2 px-3 text-right tabular-nums text-[#0F172A] font-medium">(₹{reportData.operatingActivities?.outflows?.totalOutflows || "0.00"})</td>
                        </tr>

                        <tr className="bg-[#F8FAFC] font-bold text-[#0F172A]">
                          <td colSpan={2} className="py-2.5 px-3">2. CASH FLOW FROM INVESTING ACTIVITIES</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">₹{reportData.investingActivities?.netInvestingCashFlow || "0.00"}</td>
                        </tr>

                        <tr className="bg-[#F8FAFC] font-bold text-[#0F172A]">
                          <td colSpan={2} className="py-2.5 px-3">3. CASH FLOW FROM FINANCING ACTIVITIES</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">₹{reportData.financingActivities?.netFinancingCashFlow || "0.00"}</td>
                        </tr>

                        <tr className="bg-[#F8FAFC] font-bold text-[#0F172A] border-t-2 border-[#CBD5E1]">
                          <td colSpan={2} className="py-2.5 px-3">NET INCREASE / (DECREASE) IN CASH & CASH EQUIVALENTS</td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[13px] text-[#0F172A]">₹{reportData.netChangeInCashAndBank || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
</DraggableReportTable>
                  </div>
                </div>
              </div>
            ) : activeTab === "audit-trail" ? (
              /* Audit Trail */
              <div className="space-y-6">
                <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs max-w-xs">
                  <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Security Audit Events</span>
                  <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">{reportData.summary?.totalLogs || 0}</p>
                </div>

                {(() => {
                  const rawLogs = reportData.logs || [];
                  const q = (filterPartyQuery || "").trim().toLowerCase();
                  const logs = rawLogs.filter((l: any) => {
                    if (!q) return true;
                    const u = (l.userName || "").toLowerCase();
                    const act = (l.action || "").toLowerCase();
                    const ent = (l.entityName || "").toLowerCase();
                    const id = (l.entityId || "").toLowerCase();
                    return u.includes(q) || act.includes(q) || ent.includes(q) || id.includes(q);
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(logs);
                  return (
                    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-32">
<table className="w-full min-w-[750px] text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold text-[11px]">
                              <th className="py-2.5 px-3">Timestamp</th>
                              <th className="py-2.5 px-3">User / Performed By</th>
                              <th className="py-2.5 px-3">Action</th>
                              <th className="py-2.5 px-3">Module / Entity</th>
                              <th className="py-2.5 px-3">Reference ID</th>
                              <th className="py-2.5 px-3">Diff Summary</th>
                              <th className="py-2.5 px-3 text-right">Details</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  {lang === "gu" ? "કોઈ ઓડિટ ઇવેન્ટ્સ મળ્યા નથી" : "No audit trail events match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((l: any, idx: number) => {
                                const changesCount = l.changes?.length || 0;
                                return (
                                  <tr
                                    key={l.id || `audit-${idx}`}
                                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                                    onClick={() => {
                                      setSelectedAuditLog(l);
                                      setIsAuditDrawerOpen(true);
                                    }}
                                  >
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">
                                      {new Date(l.timestamp).toLocaleString("en-IN")}
                                    </td>
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{l.userName || "System"}</td>
                                    <td className="py-2.5 px-3">
                                      <div className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A]" />
                                        <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
                                          {l.action}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#0F172A]">{l.entityName}</td>
                                    <td className="py-2.5 px-3 tabular-nums font-mono text-[#64748B]">
                                      {l.entityId ? (l.entityId.length > 12 ? l.entityId.slice(0, 12) + "..." : l.entityId) : "—"}
                                    </td>
                                    <td className="py-2.5 px-3 text-[#0F172A]">
                                      {changesCount > 0 ? (
                                        <span className="text-xs font-semibold text-[#0F172A]">
                                          {changesCount} {changesCount === 1 ? "field changed" : "fields changed"}
                                        </span>
                                      ) : l.action?.includes("CREATE") ? (
                                        <span className="text-xs text-[#64748B]">Created</span>
                                      ) : l.action?.includes("DELETE") ? (
                                        <span className="text-xs text-[#64748B]">Deleted</span>
                                      ) : (
                                        <span className="text-xs text-[#94A3B8]">—</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        onClick={() => {
                                          setSelectedAuditLog(l);
                                          setIsAuditDrawerOpen(true);
                                        }}
                                        className="px-2 py-1 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded hover:bg-[#F1F5F9] transition-colors"
                                      >
                                        Inspect
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
</DraggableReportTable>
                      </div>
                      <ReportPagination
                        currentPage={safePage}
                        pageSize={reportPageSize}
                        totalEntries={totalEntries}
                        onPageChange={setReportPage}
                        onPageSizeChange={setReportPageSize}
                        lang={lang}
                      />
                    </div>
                  );
                })()}

                <ActivityDetailDrawer
                  event={selectedAuditLog}
                  isOpen={isAuditDrawerOpen}
                  onClose={() => setIsAuditDrawerOpen(false)}
                  lang={lang}
                />
              </div>
            ) : activeTab === "gstr-1" ? (
              /* GSTR-1 Return Preparation & Statutory Outward Supplies (Matching Video UI) */
              <div className="space-y-6">
                {/* 1. Statutory Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs min-w-0">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block truncate">
                      {lang === "gu" ? "કુલ ઇનવોઇસ" : "Total Invoices"}
                    </span>
                    <p className="tabular-nums font-bold text-base sm:text-lg text-[#0F172A] mt-1 truncate">
                      {reportData.summary?.totalInvoices ?? reportData.salesInvoices?.length ?? 0}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs min-w-0">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block truncate">
                      {lang === "gu" ? "કરપાત્ર કિંમત" : "Taxable Value"}
                    </span>
                    <p className="tabular-nums font-bold text-base sm:text-lg text-[#0F172A] mt-1 truncate">
                      ₹{Number(reportData.summary?.totalTaxable ?? reportData.totalTaxable ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs min-w-0">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block truncate">
                      {lang === "gu" ? "કુલ જીએસટી કર" : "Total GST Tax"}
                    </span>
                    <p className="tabular-nums font-bold text-base sm:text-lg text-[#0F172A] mt-1 truncate">
                      ₹{Number(reportData.summary?.totalTax ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] text-[#64748B] tabular-nums block mt-0.5 truncate">
                      C: ₹{Number(reportData.summary?.totalCgst ?? reportData.totalCgst ?? 0).toFixed(2)} | S: ₹{Number(reportData.summary?.totalSgst ?? reportData.totalSgst ?? 0).toFixed(2)} | I: ₹{Number(reportData.summary?.totalIgst ?? reportData.totalIgst ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs min-w-0">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block truncate">
                      {lang === "gu" ? "કુલ ટર્નઓવર" : "Gross Turnover"}
                    </span>
                    <p className="tabular-nums font-bold text-base sm:text-lg text-[#0F172A] mt-1 truncate">
                      ₹{Number(reportData.summary?.grossTurnover ?? reportData.grossTurnover ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                {/* 2. Subtabs Navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-2">
                  <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setGstr1SubTab("sales");
                        setGstr1Page(1);
                      }}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        gstr1SubTab === "sales"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{lang === "gu" ? "વેચાણ" : "Sales"}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        gstr1SubTab === "sales" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData.salesInvoices?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGstr1SubTab("credit-notes");
                        setGstr1Page(1);
                      }}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                        gstr1SubTab === "credit-notes"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>↩️ {lang === "gu" ? "વેચાણ પરત / ક્રેડિટ નોટ" : "Sales Return / Credit Note"}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        gstr1SubTab === "credit-notes" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData.creditNotes?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGstr1SubTab("debit-notes");
                        setGstr1Page(1);
                      }}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                        gstr1SubTab === "debit-notes"
                          ? "bg-[#0047BA] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>↪️ {lang === "gu" ? "ખરીદ પરત / ડેબિટ નોટ" : "Purchase Return / Debit Note"}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                        gstr1SubTab === "debit-notes" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}>
                        {reportData.debitNotes?.length || 0}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Statutory Two-Tier Table Matching Video with Paginated Slices */}
                {gstr1SubTab === "sales" ? (
                  (() => {
                    const rawRows = reportData.salesInvoices || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const rows = rawRows.filter((r: any) => {
                      if (!q) return true;
                      const name = (r.customerName || "").toLowerCase();
                      const inv = (r.invoiceNumber || "").toLowerCase();
                      const gstin = (r.gstin || "").toLowerCase();
                      return name.includes(q) || inv.includes(q) || gstin.includes(q);
                    });

                    if (rows.length === 0) {
                      return (
                        <ReportEmptyState
                          title={rawRows.length === 0 ? "No sales invoices found for this period" : "No sales invoices match your search"}
                          titleGu={rawRows.length === 0 ? "આ સમયગાળા માટે કોઈ વેચાણ ઇનવોઇસ મળ્યા નથી" : "કોઈ વેચાણ ઇનવોઇસ શોધ સાથે મેળ ખાતા નથી"}
                          description="Change the date range or search query to view GSTR-1 outward supplies."
                          descriptionGu="તારીખ અથવા સર્ચ બદલો અથવા જીએસટીઆર-૧ વેચાણ જોવા માટે નવા બિલ બનાવો."
                          secondaryAction={{ label: "Reset Date Range", onClick: handleResetDates }}
                          lang={lang}
                        />
                      );
                    }

                    // Compute totals across filtered records
                    const totalInvVal = rows.reduce((s: number, r: any) => s + (Number(r.invoiceValue) || 0), 0);
                    const totalTaxable = rows.reduce((s: number, r: any) => s + (Number(r.taxableValue) || 0), 0);
                    const totalCgst = rows.reduce((s: number, r: any) => s + (Number(r.cgst) || 0), 0);
                    const totalSgst = rows.reduce((s: number, r: any) => s + (Number(r.sgst) || 0), 0);
                    const totalIgst = rows.reduce((s: number, r: any) => s + (Number(r.igst) || 0), 0);

                    // Paginate
                    const totalEntries = rows.length;
                    const totalPages = Math.max(1, Math.ceil(totalEntries / gstr1PageSize));
                    const safePage = Math.min(Math.max(1, gstr1Page), totalPages);
                    const startIdx = (safePage - 1) * gstr1PageSize;
                    const paginatedRows = rows.slice(startIdx, startIdx + gstr1PageSize);

                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full max-w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-33">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                            <thead>
                              {/* Group Header Tier 1 */}
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-bold">
                                <th colSpan={2} className="py-2 px-3 text-left border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "ગ્રાહક વિગતો" : "Customer Details"}
                                </th>
                                <th colSpan={2} className="py-2 px-3 text-center border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                                </th>
                                <th colSpan={8} className="py-2 px-3 text-center text-[#0F172A]">
                                  {lang === "gu" ? "ઇનવોઇસ અને કર વિગતો" : "Invoice & Tax Details"}
                                </th>
                              </tr>
                              {/* Column Header Tier 2 */}
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-semibold tracking-wider">
                                <th className="py-2.5 px-3 min-w-[130px]">GSTIN</th>
                                <th className="py-2.5 px-3 min-w-[160px] border-r border-[#E2E8F0]">{lang === "gu" ? "ગ્રાહકનું નામ" : "Customer Name"}</th>
                                <th className="py-2.5 px-3 text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                                <th className="py-2.5 px-3 min-w-[120px] border-r border-[#E2E8F0]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "ઇનવોઇસ નંબર" : "Invoice Number"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "તારીખ" : "Invoice Date"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "કુલ રકમ (₹)" : "Invoice Value"}</th>
                                <th className="py-2.5 px-3 text-center tabular-nums">{lang === "gu" ? "કર દર (%)" : "Total Tax(%)"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">CGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">SGST / UTGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">IGST</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0] bg-white">
                              {paginatedRows.map((r: any, idx: number) => {
                                const d = r.invoiceDate ? new Date(r.invoiceDate) : null;
                                const dateFormatted = d && !isNaN(d.getTime())
                                  ? `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`
                                  : (r.invoiceDate || "—");

                                return (
                                  <tr key={r.id || idx} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B] font-semibold">
                                      {r.gstin ? (
                                        <span className="text-[#0F172A]">{r.gstin}</span>
                                      ) : (
                                        <span className="text-slate-400 font-normal italic">—</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A] border-r border-[#E2E8F0]">
                                      {r.customerName}
                                    </td>
                                    <td className="py-2.5 px-3 text-center tabular-nums text-[#64748B]">
                                      {r.stateCode || "—"}
                                    </td>
                                    <td className="py-2.5 px-3 text-[#64748B] border-r border-[#E2E8F0]">
                                      {r.stateName || "—"}
                                    </td>
                                    <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">
                                      {r.invoiceNumber}
                                    </td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">
                                      {dateFormatted}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                      ₹{Number(r.invoiceValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-center tabular-nums text-[#64748B]">
                                      {r.taxRate}%
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                                      ₹{Number(r.taxableValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">
                                      ₹{Number(r.cgst || 0).toFixed(2)}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">
                                      ₹{Number(r.sgst || 0).toFixed(2)}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">
                                      ₹{Number(r.igst || 0).toFixed(2)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            {/* Column Totals Footer */}
                            <tfoot>
                              <tr className="bg-[#F8FAFC] border-t-2 border-[#CBD5E1] font-bold text-[#0F172A]">
                                <td colSpan={4} className="py-3 px-3 border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "કુલ વેચાણ સમરી" : "Total Outward Supplies"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                                </td>
                                <td colSpan={2} className="py-3 px-3 tabular-nums text-slate-500">—</td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalInvVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-center tabular-nums text-slate-400">—</td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalTaxable.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums">
                                  ₹{totalCgst.toFixed(2)}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums">
                                  ₹{totalSgst.toFixed(2)}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums">
                                  ₹{totalIgst.toFixed(2)}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
</DraggableReportTable>
                        </div>
                        {/* Pagination Bar */}
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={gstr1PageSize}
                          totalEntries={totalEntries}
                          onPageChange={(p) => setGstr1Page(p)}
                          onPageSizeChange={(s) => {
                            setGstr1PageSize(s);
                            setGstr1Page(1);
                          }}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : gstr1SubTab === "credit-notes" ? (
                  (() => {
                    const rawRows = reportData.creditNotes || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const rows = rawRows.filter((r: any) => {
                      if (!q) return true;
                      const name = (r.customerName || "").toLowerCase();
                      const note = (r.noteNumber || "").toLowerCase();
                      const orig = (r.originalInvoiceNumber || "").toLowerCase();
                      const gstin = (r.gstin || "").toLowerCase();
                      return name.includes(q) || note.includes(q) || orig.includes(q) || gstin.includes(q);
                    });

                    if (rows.length === 0) {
                      return (
                        <ReportEmptyState
                          title={rawRows.length === 0 ? "No sales return / credit notes found" : "No credit notes match your search"}
                          titleGu={rawRows.length === 0 ? "કોઈ વેચાણ પરત / ક્રેડિટ નોટ્સ મળેલ નથી" : "કોઈ ક્રેડિટ નોટ્સ શોધ સાથે મેળ ખાતી નથી"}
                          description="No sales returns or credit notes match this criteria."
                          descriptionGu="આ ફિલ્ટર સાથે કોઈ ક્રેડિટ નોટ્સ મળેલ નથી."
                          secondaryAction={{ label: "Reset Date Range", onClick: handleResetDates }}
                          lang={lang}
                        />
                      );
                    }

                    const totalVal = rows.reduce((s: number, r: any) => s + (Number(r.noteValue) || 0), 0);
                    const totalTaxable = rows.reduce((s: number, r: any) => s + (Number(r.taxableValue) || 0), 0);
                    const totalCgst = rows.reduce((s: number, r: any) => s + (Number(r.cgst) || 0), 0);
                    const totalSgst = rows.reduce((s: number, r: any) => s + (Number(r.sgst) || 0), 0);
                    const totalIgst = rows.reduce((s: number, r: any) => s + (Number(r.igst) || 0), 0);

                    const totalEntries = rows.length;
                    const totalPages = Math.max(1, Math.ceil(totalEntries / gstr1PageSize));
                    const safePage = Math.min(Math.max(1, gstr1Page), totalPages);
                    const startIdx = (safePage - 1) * gstr1PageSize;
                    const paginatedRows = rows.slice(startIdx, startIdx + gstr1PageSize);

                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full max-w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-34">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-bold">
                                <th colSpan={2} className="py-2 px-3 text-left border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "ગ્રાહક વિગતો" : "Customer Details"}
                                </th>
                                <th colSpan={2} className="py-2 px-3 text-center border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                                </th>
                                <th colSpan={8} className="py-2 px-3 text-center text-[#0F172A]">
                                  {lang === "gu" ? "ક્રેડિટ નોટ વિગતો" : "Credit Note Details"}
                                </th>
                              </tr>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-semibold tracking-wider">
                                <th className="py-2.5 px-3 min-w-[130px]">GSTIN</th>
                                <th className="py-2.5 px-3 min-w-[160px] border-r border-[#E2E8F0]">{lang === "gu" ? "ગ્રાહકનું નામ" : "Customer Name"}</th>
                                <th className="py-2.5 px-3 text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                                <th className="py-2.5 px-3 min-w-[120px] border-r border-[#E2E8F0]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "ક્રેડિટ નોટ #" : "Credit Note #"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "તારીખ" : "Date"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "મૂળ બિલ #" : "Orig Invoice #"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "નોટ વેલ્યુ (₹)" : "Note Value"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">CGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">SGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">IGST</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0] bg-white">
                              {paginatedRows.map((r: any, idx: number) => {
                                const d = r.noteDate ? new Date(r.noteDate) : null;
                                const dateFormatted = d && !isNaN(d.getTime())
                                  ? `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`
                                  : (r.noteDate || "—");

                                return (
                                  <tr key={r.id || idx} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B] font-semibold">{r.gstin || "—"}</td>
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A] border-r border-[#E2E8F0]">{r.customerName}</td>
                                    <td className="py-2.5 px-3 text-center tabular-nums text-[#64748B]">{r.stateCode || "—"}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] border-r border-[#E2E8F0]">{r.stateName || "—"}</td>
                                    <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{r.noteNumber}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{dateFormatted}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{r.originalInvoiceNumber || "—"}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                      ₹{Number(r.noteValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                                      ₹{Number(r.taxableValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.cgst || 0).toFixed(2)}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.sgst || 0).toFixed(2)}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.igst || 0).toFixed(2)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            <tfoot>
                              <tr className="bg-[#F8FAFC] border-t-2 border-[#CBD5E1] font-bold text-[#0F172A]">
                                <td colSpan={4} className="py-3 px-3 border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "કુલ ક્રેડિટ નોટ્સ સમરી" : "Total Credit Notes"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                                </td>
                                <td colSpan={3} className="py-3 px-3 tabular-nums text-slate-500">—</td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalTaxable.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalCgst.toFixed(2)}</td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalSgst.toFixed(2)}</td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalIgst.toFixed(2)}</td>
                              </tr>
                            </tfoot>
                          </table>
</DraggableReportTable>
                        </div>
                        {/* Pagination Bar */}
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={gstr1PageSize}
                          totalEntries={totalEntries}
                          onPageChange={(p) => setGstr1Page(p)}
                          onPageSizeChange={(s) => {
                            setGstr1PageSize(s);
                            setGstr1Page(1);
                          }}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                ) : (
                  (() => {
                    const rawRows = reportData.debitNotes || [];
                    const q = (filterPartyQuery || "").trim().toLowerCase();
                    const rows = rawRows.filter((r: any) => {
                      if (!q) return true;
                      const name = (r.supplierName || r.customerName || "").toLowerCase();
                      const note = (r.noteNumber || "").toLowerCase();
                      const orig = (r.originalInvoiceNumber || "").toLowerCase();
                      const gstin = (r.gstin || "").toLowerCase();
                      return name.includes(q) || note.includes(q) || orig.includes(q) || gstin.includes(q);
                    });

                    if (rows.length === 0) {
                      return (
                        <ReportEmptyState
                          title={rawRows.length === 0 ? "No purchase return / debit notes found" : "No debit notes match your search"}
                          titleGu={rawRows.length === 0 ? "કોઈ ખરીદ પરત / ડેબિટ નોટ્સ મળેલ નથી" : "કોઈ ડેબિટ નોટ્સ શોધ સાથે મેળ ખાતી નથી"}
                          description="No purchase returns or debit notes match this criteria."
                          descriptionGu="આ ફિલ્ટર સાથે કોઈ ડેબિટ નોટ્સ મળેલ નથી."
                          secondaryAction={{ label: "Reset Date Range", onClick: handleResetDates }}
                          lang={lang}
                        />
                      );
                    }

                    const totalVal = rows.reduce((s: number, r: any) => s + (Number(r.noteValue) || 0), 0);
                    const totalTaxable = rows.reduce((s: number, r: any) => s + (Number(r.taxableValue) || 0), 0);
                    const totalCgst = rows.reduce((s: number, r: any) => s + (Number(r.cgst) || 0), 0);
                    const totalSgst = rows.reduce((s: number, r: any) => s + (Number(r.sgst) || 0), 0);
                    const totalIgst = rows.reduce((s: number, r: any) => s + (Number(r.igst) || 0), 0);

                    const totalEntries = rows.length;
                    const totalPages = Math.max(1, Math.ceil(totalEntries / gstr1PageSize));
                    const safePage = Math.min(Math.max(1, gstr1Page), totalPages);
                    const startIdx = (safePage - 1) * gstr1PageSize;
                    const paginatedRows = rows.slice(startIdx, startIdx + gstr1PageSize);

                    return (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full max-w-full shadow-2xs bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-35">
<table className="w-full min-w-[950px] text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] font-bold">
                                <th colSpan={2} className="py-2 px-3 text-left border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "વેપારી વિગતો" : "Supplier Details"}
                                </th>
                                <th colSpan={2} className="py-2 px-3 text-center border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                                </th>
                                <th colSpan={8} className="py-2 px-3 text-center text-[#0F172A]">
                                  {lang === "gu" ? "ડેબિટ નોટ વિગતો" : "Debit Note Details"}
                                </th>
                              </tr>
                              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase text-[10px] font-semibold tracking-wider">
                                <th className="py-2.5 px-3 min-w-[130px]">GSTIN</th>
                                <th className="py-2.5 px-3 min-w-[160px] border-r border-[#E2E8F0]">{lang === "gu" ? "વેપારીનું નામ" : "Supplier Name"}</th>
                                <th className="py-2.5 px-3 text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                                <th className="py-2.5 px-3 min-w-[120px] border-r border-[#E2E8F0]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "ડેબિટ નોટ #" : "Debit Note #"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "તારીખ" : "Date"}</th>
                                <th className="py-2.5 px-3 tabular-nums">{lang === "gu" ? "મૂળ બિલ #" : "Orig Bill #"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "નોટ વેલ્યુ (₹)" : "Note Value"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">CGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">SGST</th>
                                <th className="py-2.5 px-3 text-right tabular-nums">IGST</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E2E8F0] bg-white">
                              {paginatedRows.map((r: any, idx: number) => {
                                const d = r.noteDate ? new Date(r.noteDate) : null;
                                const dateFormatted = d && !isNaN(d.getTime())
                                  ? `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`
                                  : (r.noteDate || "—");

                                return (
                                  <tr key={r.id || idx} className="hover:bg-[#F8FAFC] transition-colors">
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B] font-semibold">{r.gstin || "—"}</td>
                                    <td className="py-2.5 px-3 font-semibold text-[#0F172A] border-r border-[#E2E8F0]">{r.supplierName || r.customerName}</td>
                                    <td className="py-2.5 px-3 text-center tabular-nums text-[#64748B]">{r.stateCode || "—"}</td>
                                    <td className="py-2.5 px-3 text-[#64748B] border-r border-[#E2E8F0]">{r.stateName || "—"}</td>
                                    <td className="py-2.5 px-3 tabular-nums font-medium text-[#0F172A]">{r.noteNumber}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{dateFormatted}</td>
                                    <td className="py-2.5 px-3 tabular-nums text-[#64748B]">{r.originalInvoiceNumber || "—"}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                      ₹{Number(r.noteValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                                      ₹{Number(r.taxableValue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.cgst || 0).toFixed(2)}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.sgst || 0).toFixed(2)}</td>
                                    <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{Number(r.igst || 0).toFixed(2)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            <tfoot>
                              <tr className="bg-[#F8FAFC] border-t-2 border-[#CBD5E1] font-bold text-[#0F172A]">
                                <td colSpan={4} className="py-3 px-3 border-r border-[#E2E8F0]">
                                  {lang === "gu" ? "કુલ ડેબિટ નોટ્સ સમરી" : "Total Debit Notes"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                                </td>
                                <td colSpan={3} className="py-3 px-3 tabular-nums text-slate-500">—</td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalVal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
                                  ₹{totalTaxable.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalCgst.toFixed(2)}</td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalSgst.toFixed(2)}</td>
                                <td className="py-3 px-3 text-right tabular-nums">₹{totalIgst.toFixed(2)}</td>
                              </tr>
                            </tfoot>
                          </table>
</DraggableReportTable>
                        </div>
                        {/* Pagination Bar */}
                        <ReportPagination
                          currentPage={safePage}
                          pageSize={gstr1PageSize}
                          totalEntries={totalEntries}
                          onPageChange={(p) => setGstr1Page(p)}
                          onPageSizeChange={(s) => {
                            setGstr1PageSize(s);
                            setGstr1Page(1);
                          }}
                          lang={lang}
                        />
                      </div>
                    );
                  })()
                )}

                {/* 4. Statutory Verification Notice (matching screenshot) */}
                <div className="p-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#475569] flex items-start sm:items-center gap-2.5">
                  <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5 sm:mt-0" />
                  <p className="leading-relaxed">
                    {lang === "gu"
                      ? "IRP/પોર્ટલ પર પુશ થયેલ ઇનવોઇસ સરકારી જીએસટી પોર્ટલ પર આપમેળે દેખાશે. તેમ છતાં, કોઈપણ ક્ષતિ નિવારવા માટે ફાઇલિંગ વખતે કરદાતાએ તમામ ડેટાની યોગ્ય ચકાસણી કરવી જોઈએ."
                      : "Invoices pushed to IRP/portal will be auto-populated on govt GST portal. However, the taxpayer should still verify all the data in this report at the time of filing to avoid any errors."}
                  </p>
                </div>
              </div>
            ) : activeTab === "gstr-3b" ? (
              /* GSTR-3B Statutory Summary */
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 min-w-0">
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Filing Status</span>
                    <p className="font-bold text-sm text-[#0F172A] mt-1">{reportData.filingStatus || "AUTO_COMPUTED"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Taxable Outward Supplies</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">₹{reportData.table3_1_outwardSupplies?.taxableAmount || "0.00"}</p>
                  </div>
                  <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs">
                    <span className="text-[11px] text-[#64748B] uppercase font-semibold block">Total Outward Tax</span>
                    <p className="tabular-nums font-bold text-lg text-[#0F172A] mt-1">
                      ₹{(Number(reportData.table3_1_outwardSupplies?.cgst || 0) + Number(reportData.table3_1_outwardSupplies?.sgst || 0) + Number(reportData.table3_1_outwardSupplies?.igst || 0)).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-36">
<table className="w-full min-w-[700px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                          <th className="py-2.5 px-3">Table Schedule</th>
                          <th className="py-2.5 px-3 text-right">Taxable Value (₹)</th>
                          <th className="py-2.5 px-3 text-right">IGST (₹)</th>
                          <th className="py-2.5 px-3 text-right">CGST (₹)</th>
                          <th className="py-2.5 px-3 text-right">SGST (₹)</th>
                          <th className="py-2.5 px-3 text-right">Cess (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        <tr className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-3 font-semibold text-[#0F172A]">3.1 (a) Outward Taxable Supplies</td>
                          <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">₹{reportData.table3_1_outwardSupplies?.taxableAmount || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table3_1_outwardSupplies?.igst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table3_1_outwardSupplies?.cgst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table3_1_outwardSupplies?.sgst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table3_1_outwardSupplies?.cess || "0.00"}</td>
                        </tr>
                        <tr className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-3 font-semibold text-[#0F172A]">4 (A) (5) All Other Eligible ITC</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-slate-400">—</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table4_eligibleItc?.allOtherItc?.igst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table4_eligibleItc?.allOtherItc?.cgst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table4_eligibleItc?.allOtherItc?.sgst || "0.00"}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#64748B]">₹{reportData.table4_eligibleItc?.allOtherItc?.cess || "0.00"}</td>
                        </tr>
                      </tbody>
                    </table>
</DraggableReportTable>
                  </div>
                </div>
              </div>
            ) : (
              /* Generic Table for any remaining report */
              <div className="space-y-6">
                <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl flex items-center justify-between shadow-2xs">
                  <div>
                    <h3 className="typo-section-heading text-[#0F172A]">{currentTabMeta.label}</h3>
                    <p className="typo-page-subtitle text-[#64748B] mt-0.5">Authoritative financial records for {startDate} to {endDate}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Statutory Compliant
                  </span>
                </div>

                <div className="border border-[#E2E8F0] rounded-xl overflow-hidden w-full shadow-2xs bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-37">
<table className="w-full min-w-[600px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase font-semibold">
                          <th className="py-2.5 px-3">Field / Record</th>
                          <th className="py-2.5 px-3 text-right">Debit (Dr) / Value</th>
                          <th className="py-2.5 px-3 text-right">Credit (Cr) / Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {Object.entries(reportData.summary || reportData.totals || reportData)
                          .filter(([k]) => typeof reportData[k] !== "object")
                          .map(([key, value]: any) => (
                            <tr key={key} className="hover:bg-[#F8FAFC] transition-colors">
                              <td className="py-2.5 px-3 font-semibold text-[#0F172A] capitalize">{key.replace(/([A-Z])/g, " $1")}</td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-slate-400">—</td>
                              <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[#0F172A]">
                                {typeof value === "number" ? `₹${Number(value).toFixed(2)}` : String(value)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
</DraggableReportTable>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Authoritative Corporate Print Footer (Visible strictly on Print & PDF output) */}
          <ReportPrintFooter />
        </>
      )}

      {/* CA Sharing Modal */}
      {isCaModalOpen && (
        <CaSharingModal
          isOpen={isCaModalOpen}
          onClose={() => setIsCaModalOpen(false)}
          lang={lang}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || "My Business"}
        />
      )}

      {/* Email Excel Modal */}
      {isEmailModalOpen && (
        <EmailExcelModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          reportName={currentTabMeta.label}
          lang={lang}
          onSendEmail={async (email, notes) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const reportsUrl = typeof window !== "undefined" ? window.location.href : undefined;
            const result = await apiClient.post<any>("/mail/send", {
              to: email,
              category: "report",
              companyName,
              subject: `${currentTabMeta.label} (${startDate} to ${endDate}) — ${companyName}`,
              heading: currentTabMeta.label,
              intro: notes?.trim() || `${companyName} has shared the ${currentTabMeta.label} report with you.`,
              actionUrl: reportsUrl,
              actionLabel: "Open Report in myownbillbook →",
              details: [
                { label: "Report", value: currentTabMeta.label },
                { label: "Period", value: `${startDate} to ${endDate}` },
                { label: "Business", value: companyName },
              ],
              note: "Open Reports in myownbillbook and click Download Excel to export the full spreadsheet.",
              text: "Open Reports and use Download Excel if you also need the spreadsheet file.",
            });
            if (result && result.delivered === false) {
              throw new Error(result.message || "Email was not delivered. Configure SMTP on the server.");
            }
          }}
        />
      )}

      {/* Floating Keyboard Navigation Toast */}
      {navToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2 bg-slate-900/95 backdrop-blur-md text-white rounded-full shadow-2xl border border-slate-700/80 text-xs animate-in fade-in slide-in-from-bottom-3 duration-150 pointer-events-none">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/40 text-indigo-300 font-bold text-[11px]">
            {navToast.dir === "prev" ? "←" : "→"}
          </span>
          <span className="font-semibold text-white tracking-wide">{navToast.title}</span>
          <span className="text-[11px] text-slate-400 font-mono">
            ({navToast.index} of {navToast.total})
          </span>
          <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2">
            Use ← / → keys
          </span>
        </div>
      )}
    </div>
  );
}
