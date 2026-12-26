"use client";

import { DraggableReportTable } from "../../components/reports/draggable-report-table";
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/auth-context";
import { apiClient } from "../../lib/api-client";
import { sendAppEmail } from "@/lib/send-app-email";
import { ReportEmptyState } from "../../components/ui/report-empty-state";
import { ReportsDashboard } from "./components/reports-dashboard";
import { CaSharingModal } from "./components/ca-sharing-modal";
import { EmailExcelModal } from "./components/email-excel-modal";
import { ExportFormat } from "../../lib/export/export-types";
import { buildSpreadsheetAttachment } from "@/lib/email-document-attachments";
import {
  buildSalesRegisterSpreadsheetRows,
  exportReportData,
  fetchAllSalesRegister,
  formatPartyLedgerNarration,
  getPartyLedgerDisplayNumber,
} from "./lib/report-export-adapter";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";
import { formatDate, formatDateForInput, getTodayDate } from "@/lib/date-utils";
import { ReportPrintHeader, ReportPrintFooter } from "@/components/ui/report-print-header";
import {
  UniversalReportLayout,
  ReportSummaryCards,
  ReportSummaryMetric,
  ReportStatusBadge,
  ReportLoadingState,
  ReportPagination,
  SortableTh,
  ReportSortConfig,
  formatReportInr,
  formatReportShortDate,
} from "@/components/reports/universal";
import {
  ActivityDetailDrawer,
  ActivityEventDetail,
} from "../../components/audit/activity-detail-drawer";
import {
  Search,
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
  IndianRupee,
  Layers,
  Percent,
  CheckCircle2,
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

function compareSortValues(a: any, b: any): number {
  if (a === b) return 0;
  if (a === null || a === undefined || a === "") return 1;
  if (b === null || b === undefined || b === "") return -1;
  const numA = typeof a === "number" ? a : Number(String(a).replace(/[₹,\s]/g, ""));
  const numB = typeof b === "number" ? b : Number(String(b).replace(/[₹,\s]/g, ""));
  if (Number.isFinite(numA) && Number.isFinite(numB) && typeof a !== "boolean" && typeof b !== "boolean") {
    return numA - numB;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function sortRowsWithConfig<T>(
  rows: T[],
  sortConfig: ReportSortConfig | null,
  accessor: (row: T, key: string) => any
): T[] {
  if (!sortConfig) return rows;
  const copy = [...rows];
  copy.sort((a, b) => {
    const cmp = compareSortValues(accessor(a, sortConfig.key), accessor(b, sortConfig.key));
    return sortConfig.dir === "asc" ? cmp : -cmp;
  });
  return copy;
}

/**
 * Report endpoints are deployed in a few compatible envelope formats. Keep
 * the complete endpoint payload, but lift a nested `data` object/array to the
 * fields consumed by the report views. This prevents a valid API response from
 * showing summary cards while its table appears empty.
 */
function normalizeReportResponse(payload: any): any {
  if (Array.isArray(payload)) return { items: payload };
  if (!payload || typeof payload !== "object") return payload;

  const nested = payload.data;
  if (Array.isArray(nested)) {
    return {
      ...payload,
      items: Array.isArray(payload.items) ? payload.items : nested,
    };
  }

  if (nested && typeof nested === "object") {
    const merged = { ...nested, ...payload };
    return {
      ...merged,
      summary: merged.summary ?? nested.summary,
      items: merged.items ?? nested.items ?? nested.rows,
      entries: merged.entries ?? nested.entries,
      transactions: merged.transactions ?? nested.transactions,
      parties: merged.parties ?? nested.parties,
      balances: merged.balances ?? nested.balances,
    };
  }

  return payload;
}

/**
 * The party master is the source of truth for an opening balance entered while
 * creating a party. Some report API versions omit that opening entry when the
 * party has no vouchers yet, so retain it in the client report model.
 */
function includePartyMasterOpeningBalance(report: any, party?: any): any {
  if (!report || !party) return report;

  const reportedOpening = Number(
    report.openingBalance?.amount ?? report.summary?.openingBalance ?? 0,
  );
  const masterOpening = Math.abs(Number(party.openingBalance ?? 0));
  if (Math.abs(reportedOpening) > 0.0001 || masterOpening <= 0.0001) return report;

  const rawType = String(party.openingType ?? party.openingBalanceType ?? "DR").toUpperCase();
  const openingType = rawType === "CR" || rawType === "CREDIT" ? "CR" : "DR";

  return {
    ...report,
    party: report.party ?? party,
    openingBalance: { amount: masterOpening, type: openingType },
    summary: { ...(report.summary || {}), openingBalance: masterOpening },
  };
}

function matchesStaffFilter(invoice: any, staffFilter: string): boolean {
  if (!staffFilter || staffFilter === "ALL") return true;
  const staffValue = [
    invoice.staffName,
    invoice.salespersonName,
    invoice.salesPerson,
    invoice.createdByName,
    invoice.createdBy?.name,
    invoice.createdBy?.role,
    invoice.user?.name,
    invoice.user?.role,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return staffValue.includes(staffFilter.toLowerCase());
}

/** Shared filter for Sales Register & Sales Summary across KPIs, table, and Excel export. */
function filterSalesRegisterInvoices(
  rawList: any[],
  opts: {
    query: string;
    status: string;
    invoiceType: string;
    staff: string;
    isStaffSummary: boolean;
  }
): any[] {
  const q = (opts.query || "").trim().toLowerCase();
  return rawList.filter((inv: any) => {
    if (q) {
      const partyName = (inv.partyName || inv.party?.name || "Cash Sale").toLowerCase();
      const invNum = (inv.invoiceNumber || "").toLowerCase();
      const gstin = (inv.partyGstin || inv.party?.gstin || "").toLowerCase();
      const phone = (inv.partyPhone || inv.party?.phone || "").toLowerCase();
      if (!partyName.includes(q) && !invNum.includes(q) && !gstin.includes(q) && !phone.includes(q)) {
        return false;
      }
    }
    if (opts.status && opts.status !== "ALL") {
      const st = (inv.status || "").toUpperCase();
      if (opts.status === "Paid" && st !== "PAID") return false;
      if (opts.status === "Unpaid" && st !== "UNPAID") return false;
      if (opts.status === "Partially Paid" && st !== "PARTIALLY_PAID" && st !== "PARTIAL") return false;
    }
    if (opts.invoiceType && opts.invoiceType !== "ALL") {
      const mode = (inv.paymentMode || "").toLowerCase();
      const isCredit =
        mode === "credit" ||
        Number(inv.balanceAmount || 0) > 0 ||
        Number(inv.paidAmount ?? 0) < Number(inv.grandTotal ?? 0);
      if (opts.invoiceType === "credit" && !isCredit) return false;
      if (opts.invoiceType === "cash" && isCredit) return false;
    }
    if (opts.isStaffSummary && !matchesStaffFilter(inv, opts.staff)) return false;
    return true;
  });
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
  const [selectedDatePreset, setSelectedDatePreset] = useState<string>("This FY");
  const [filterPartyQuery, setFilterPartyQuery] = useState<string>("");
  const [filterStaff, setFilterStaff] = useState<string>("ALL");
  const [filterInvoiceType, setFilterInvoiceType] = useState<string>("ALL");
  const [filterInvoiceStatus, setFilterInvoiceStatus] = useState<string>("ALL");
  const [filterTransactionType, setFilterTransactionType] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<ReportTab>(initialTab || "sales-register");
  const [selectedPartyId, setSelectedPartyId] = useState<string>("");
  const [partiesList, setPartiesList] = useState<any[]>([]);
  const partiesListRef = useRef<any[]>([]);
  partiesListRef.current = partiesList;
  const partiesLoadedCompanyRef = useRef<string | null>(null);
  const [outstandingPartyFilter, setOutstandingPartyFilter] = useState<string>("ALL");
  const [reportPage, setReportPage] = useState<number>(1);
  const [reportPageSize, setReportPageSize] = useState<number>(10);
  const [sortConfig, setSortConfig] = useState<ReportSortConfig | null>(null);

  const handleSort = useCallback((key: string) => {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        return prev.dir === "asc" ? { key, dir: "desc" } : null;
      }
      return { key, dir: "asc" };
    });
    setReportPage(1);
  }, []);

  const normalizeReportTab = useCallback((rawTab: string | null): ReportTab | null => {
    if (!rawTab) return null;
    if (rawTab === "sales") return "sales-register";
    if (rawTab === "stock") return "stock-summary";
    if (rawTab === "gstr-2" || rawTab === "gstr-2b") return "purchase-register";
    return rawTab as ReportTab;
  }, []);

  // Read tab parameter from URL if provided and keep browser Back/Forward synced
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const tab = normalizeReportTab(sp.get("tab"));
      const pid = sp.get("partyId");
      const ptype = sp.get("partyType");
      if (tab) {
        setActiveTab(tab);
        setReportPage(1);
        setViewMode("report");
      } else if (!initialTab) {
        setViewMode("dashboard");
      }
      if (pid) setSelectedPartyId(pid);
      if (ptype) setOutstandingPartyFilter(ptype.toUpperCase());
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [initialTab, normalizeReportTab]);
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

  // Reset pagination & sorting whenever report filters or tab changes
  useEffect(() => {
    setReportPage(1);
  }, [
    filterPartyQuery,
    filterStaff,
    filterInvoiceType,
    filterInvoiceStatus,
    filterTransactionType,
    outstandingPartyFilter,
    selectedPartyId,
    startDate,
    endDate,
    activeTab,
  ]);

  useEffect(() => {
    setSortConfig(null);
  }, [activeTab]);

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

  const [gstr1SubTab, setGstr1SubTab] = useState<"sales" | "credit-notes" | "debit-notes">("sales");
  const [gstr1Page, setGstr1Page] = useState<number>(1);
  const [gstr1PageSize, setGstr1PageSize] = useState<number>(10);
  const [salesReturnsSubTab, setSalesReturnsSubTab] = useState<
    "all" | "item-wise" | "customer-wise" | "reason-wise" | "warehouse-wise" | "gst-schedule" | "credits-refunds"
  >("all");

  const [reportData, setReportData] = useState<any>(null);
  const reportRequestId = useRef(0);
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
    if (tenantContext.companyId && partiesLoadedCompanyRef.current !== tenantContext.companyId) {
      partiesLoadedCompanyRef.current = tenantContext.companyId;
      loadParties();
    }
  }, [tenantContext.companyId, selectedPartyId]);

  const fetchReport = useCallback(async () => {
    if (startDate > endDate) {
      setError(
        lang === "gu"
          ? "શરૂઆતની તારીખ અંતિમ તારીખ પછીની ન હોઈ શકે. કૃપા કરીને યોગ્ય તારીખ પસંદ કરો."
          : "Start date cannot be after End date. Please select a valid date range."
      );
      return;
    }

    const requestId = reportRequestId.current + 1;
    reportRequestId.current = requestId;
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
          data = await fetchAllSalesRegister(params);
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
            ...params,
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
            const currentParties = partiesListRef.current;
            const selectedParty =
              currentParties.find((party) => party.id === selectedPartyId) || data?.party;
            data = includePartyMasterOpeningBalance(data, selectedParty);
            if (data?.party && !currentParties.some((p) => p.id === data.party.id)) {
              setPartiesList((prev) => [data.party, ...prev]);
            }
          }
          break;
        case "party-aging":
          data = await apiClient.get("/reports/party-aging", {
            ...params,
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
          data = await apiClient.get("/reports/daybook", { ...params, date: endDate });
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
          data = await fetchAllSalesRegister(params);
          break;
      }
      // Ignore a stale request if the user changed tab/period before its API
      // response arrived. Without this guard an old FY can overwrite fresh
      // period data across any report.
      if (requestId === reportRequestId.current) {
        setReportData(normalizeReportResponse(data));
      }
    } catch (err: any) {
      if (requestId === reportRequestId.current) {
        setError(err.message || "Failed to load report from server.");
      }
    } finally {
      if (requestId === reportRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [activeTab, startDate, endDate, selectedPartyId, outstandingPartyFilter, tenantContext.financialYearId]);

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
    setIsExporting(true);
    try {
      let exportPayload = reportData;
      if (activeTab === "gstr-1") {
        exportPayload = { ...reportData, _activeSubTab: gstr1SubTab };
      } else if (activeTab === "sales-register" || activeTab === "sales-summary") {
        const rawList = reportData.items || reportData.invoices || [];
        const hasFilters = Boolean(
          (filterPartyQuery || "").trim() ||
            (filterInvoiceStatus && filterInvoiceStatus !== "ALL") ||
            (filterInvoiceType && filterInvoiceType !== "ALL") ||
            (activeTab === "sales-summary" && filterStaff && filterStaff !== "ALL")
        );
        const filteredRows = filterSalesRegisterInvoices(rawList, {
          query: filterPartyQuery,
          status: filterInvoiceStatus,
          invoiceType: filterInvoiceType,
          staff: filterStaff,
          isStaffSummary: activeTab === "sales-summary",
        });
        const filterParts: string[] = [];
        if (filterPartyQuery.trim()) filterParts.push(`Search: ${filterPartyQuery.trim()}`);
        if (filterInvoiceStatus !== "ALL") filterParts.push(`Status: ${filterInvoiceStatus}`);
        if (filterInvoiceType !== "ALL") filterParts.push(`Type: ${filterInvoiceType}`);
        if (activeTab === "sales-summary" && filterStaff !== "ALL") filterParts.push(`Staff: ${filterStaff}`);
        exportPayload = {
          ...reportData,
          items: filteredRows,
          invoices: filteredRows,
          _isFiltered: hasFilters,
          _filterDescription: filterParts.join(" | ") || undefined,
        };
      }
      await exportReportData({
        tab: activeTab,
        reportData: exportPayload,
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
    } finally {
      setIsExporting(false);
    }
  };

  const currentTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];

  const resolvedReportTitle = useMemo(() => {
    switch (activeTab) {
      case "gst-purchase-hsn":
        return "GST Purchase (With HSN)";
      case "gst-sales-hsn":
        return "GST Sales (With HSN)";
      case "sales-summary":
        return "Sales Summary - Staff wise";
      case "balance-sheet":
        return "Balance Sheet (As of Today)";
      case "bill-wise-profit":
        return "Bill Wise Profit";
      case "party-ledger":
        return "Party Statement (Ledger)";
      case "daybook":
        return "Daybook";
      case "gstr-1":
        return "GSTR-1 (Sales)";
      case "stock-summary":
        return "Stock Summary";
      default:
        return currentTabMeta.label;
    }
  }, [activeTab, currentTabMeta.label]);

  const companyDisplayName = currentCompany?.tradeName || currentCompany?.legalName || "";
  const reportPeriodSubtitle = `${formatReportShortDate(startDate)} to ${formatReportShortDate(endDate)}${companyDisplayName ? ` · ${companyDisplayName}` : ""
    }`;

  const topSummaryMetrics = useMemo<ReportSummaryMetric[]>(() => {
    if (!reportData || isLoading) return [];
    const q = (filterPartyQuery || "").trim().toLowerCase();

    if (activeTab === "sales-register" || activeTab === "sales-summary") {
      const rawList = reportData.items || reportData.invoices || [];
      const filtered = filterSalesRegisterInvoices(rawList, {
        query: q,
        status: filterInvoiceStatus,
        invoiceType: filterInvoiceType,
        staff: filterStaff,
        isStaffSummary: activeTab === "sales-summary",
      });
      const totalTaxable = filtered.reduce((s: number, inv: any) => s + Number(inv.taxableAmount || 0), 0);
      const totalGst = filtered.reduce(
        (s: number, inv: any) =>
          s +
          Number(inv.cgstAmount || 0) +
          Number(inv.sgstAmount || 0) +
          Number(inv.igstAmount || 0) +
          Number(inv.utgstAmount || 0) +
          Number(inv.cessAmount || 0),
        0
      );
      const totalOtherCharges = filtered.reduce(
        (s: number, inv: any) => s + Number(inv.otherChargesAmount ?? inv.otherCharges ?? 0),
        0
      );
      const totalRoundOff = filtered.reduce((s: number, inv: any) => s + Number(inv.roundOff || 0), 0);
      const totalSales = filtered.reduce((s: number, inv: any) => s + Number(inv.grandTotal || 0), 0);
      return [
        {
          id: "total-invoices",
          label: "Total Invoices",
          value: filtered.length,
          tone: "blue",
          icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-taxable",
          label: "Total Taxable",
          value: formatReportInr(totalTaxable),
          tone: "green",
          icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-gst",
          label: "Total GST",
          value: formatReportInr(totalGst),
          tone: "purple",
          icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-other-charges",
          label: "Other Charges",
          value: formatReportInr(totalOtherCharges),
          subtext:
            Math.abs(totalRoundOff) >= 0.01
              ? `Round Off: ${totalRoundOff > 0 ? "+" : ""}${formatReportInr(totalRoundOff)}`
              : undefined,
          tone: "amber",
          icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-sales",
          label: "Total Sales",
          value: formatReportInr(totalSales),
          tone: "blue",
          icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
        },
      ];
    }

    if (activeTab === "purchase-register" || activeTab === "purchase-summary") {
      const rawBills = reportData.items || [];
      const filtered = rawBills.filter((bill: any) => {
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
      const totalTaxable = filtered.reduce((s: number, b: any) => s + Number(b.taxableAmount || 0), 0);
      const totalGst = filtered.reduce(
        (s: number, b: any) =>
          s + Number(b.cgstAmount || 0) + Number(b.sgstAmount || 0) + Number(b.igstAmount || 0),
        0
      );
      const totalPurchases = filtered.reduce((s: number, b: any) => s + Number(b.grandTotal || 0), 0);
      return [
        {
          id: "total-bills",
          label: "Total Bills",
          value: filtered.length,
          tone: "blue",
          icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-taxable",
          label: "Total Taxable",
          value: formatReportInr(totalTaxable),
          tone: "green",
          icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-gst",
          label: "Total GST (ITC)",
          value: formatReportInr(totalGst),
          tone: "purple",
          icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "total-purchases",
          label: "Total Purchases",
          value: formatReportInr(totalPurchases),
          tone: "blue",
          icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
        },
      ];
    }

    if (activeTab === "bill-wise-profit") {
      const rawInvoices = reportData.invoices || [];
      const filtered = rawInvoices.filter((inv: any) => {
        if (!q) return true;
        const pName = (inv.partyName || inv.party?.name || "").toLowerCase();
        const invNo = (inv.invoiceNumber || "").toLowerCase();
        return pName.includes(q) || invNo.includes(q);
      });
      const totalSales = filtered.reduce((s: number, inv: any) => s + Number(inv.invoiceTotal || 0), 0);
      const totalCost = filtered.reduce((s: number, inv: any) => s + Number(inv.costOfGoodsSold || 0), 0);
      const netProfit = filtered.reduce((s: number, inv: any) => s + Number(inv.grossProfit || 0), 0);
      return [
        {
          id: "profit-bills",
          label: "Total Bills",
          value: filtered.length,
          tone: "blue",
          icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "profit-sales",
          label: "Total Invoice Value",
          value: formatReportInr(totalSales),
          tone: "blue",
          icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "profit-cost",
          label: "Cost of Goods",
          value: formatReportInr(totalCost),
          tone: "amber",
          icon: <Tag className="w-4 h-4" strokeWidth={1.8} />,
        },
        {
          id: "profit-net",
          label: "Net Profit",
          value: formatReportInr(netProfit),
          tone: netProfit >= 0 ? "green" : "rose",
          icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
        },
      ];
    }

    if (activeTab === "gst-purchase-hsn" || activeTab === "gst-sales-hsn") {
      const rawRows = reportData.items || [];
      const filtered = rawRows.filter((row: any) => {
        if (!q) return true;
        const party = (row.partyName || "").toLowerCase();
        const item = (row.itemName || "").toLowerCase();
        const hsn = (row.hsnCode || "").toLowerCase();
        const inv = (row.invoiceNumber || "").toLowerCase();
        return party.includes(q) || item.includes(q) || hsn.includes(q) || inv.includes(q);
      });
      const taxable = filtered.reduce((s: number, r: any) => s + Number(r.taxableValue ?? r.taxableAmount ?? 0), 0);
      const totalGst = filtered.reduce(
        (s: number, r: any) => s + Number(r.cgstAmount ?? r.cgst ?? 0) + Number(r.sgstAmount ?? r.sgst ?? 0) + Number(r.igstAmount ?? r.igst ?? 0),
        0
      );
      const grandTotal = filtered.reduce((s: number, r: any) => s + Number(r.totalAmount ?? r.grandTotal ?? 0), 0);
      return [
        { id: "hsn-rows", label: "Line Entries", value: filtered.length, tone: "blue", icon: <FileText className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "hsn-taxable", label: "Taxable Value", value: formatReportInr(taxable), tone: "green", icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "hsn-tax", label: "Total GST", value: formatReportInr(totalGst), tone: "purple", icon: <Percent className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "hsn-total", label: "Total Value", value: formatReportInr(grandTotal), tone: "blue", icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} /> },
      ];
    }

    if (activeTab === "delivery-challans") {
      const list = reportData.challans || reportData.items || [];
      const totalVal = list.reduce((s: number, c: any) => s + Number(c.grandTotal || c.totalAmount || 0), 0);
      const converted = list.filter((c: any) => ["CONVERTED", "INVOICED", "CLOSED"].includes(String(c.status || "").toUpperCase())).length;
      return [
        { id: "dc-total", label: "Total Challans", value: list.length, tone: "blue", icon: <FileText className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "dc-converted", label: "Converted / Closed", value: converted, tone: "green", icon: <Package className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "dc-open", label: "Open Challans", value: Math.max(0, list.length - converted), tone: "amber", icon: <Clock className="w-4 h-4" strokeWidth={1.8} /> },
        { id: "dc-value", label: "Total Value", value: formatReportInr(totalVal), tone: "blue", icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} /> },
      ];
    }

    return [];
  }, [reportData, isLoading, activeTab, filterPartyQuery, filterStaff, filterInvoiceStatus, filterInvoiceType]);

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
        <UniversalReportLayout
          header={{
            title: resolvedReportTitle,
            subtitle: reportPeriodSubtitle,
            onBack: handleBackToDashboard,
            backLabel: lang === "gu" ? "રિપોર્ટ્સ પર પાછા જાઓ" : "Back to Reports",
            rootLabel: lang === "gu" ? "અહેવાલો (Reports)" : "Reports",
            switcher: {
              currentIndex,
              total: tabs.length,
              prevTitle: prevTab.label,
              nextTitle: nextTab.label,
              onPrev: () => handleNavigateReport("prev"),
              onNext: () => handleNavigateReport("next"),
              lang,
            },
          }}
          subNavigation={
            <>
              {activeTab === "balance-sheet" && (
                <div className="px-3.5 py-2.5 bg-[#FFF5E5] border border-[#F5E3C2] rounded-[10px] text-[#9A6518] text-[13px] font-normal flex items-center gap-2 print:hidden">
                  <Info className="w-4 h-4 text-[#C58A32] shrink-0" />
                  <span>
                    Balance sheet figures come from the accounting report for the selected period. Missing sections stay at zero instead of sample amounts.
                  </span>
                </div>
              )}

              {activeTab === "gstr-1" && (
                <div className="flex items-center gap-1.5 border-b border-[#DCE3EC] bg-white rounded-[10px] px-3 pt-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => setGstr1SubTab("sales")}
                    className={`px-3 pb-2.5 pt-1 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${gstr1SubTab === "sales"
                        ? "border-[#397DBB] text-[#397DBB]"
                        : "border-transparent text-[#66758A] hover:text-[#243247]"
                      }`}
                  >
                    Sales
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstr1SubTab("credit-notes")}
                    className={`px-3 pb-2.5 pt-1 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${gstr1SubTab === "credit-notes"
                        ? "border-[#397DBB] text-[#397DBB]"
                        : "border-transparent text-[#66758A] hover:text-[#243247]"
                      }`}
                  >
                    Sales Return / Credit Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstr1SubTab("debit-notes")}
                    className={`px-3 pb-2.5 pt-1 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${gstr1SubTab === "debit-notes"
                        ? "border-[#397DBB] text-[#397DBB]"
                        : "border-transparent text-[#66758A] hover:text-[#243247]"
                      }`}
                  >
                    Purchase Return / Debit Note
                  </button>
                </div>
              )}
            </>
          }
          filters={{
            lang,
            selectedPreset: selectedDatePreset,
            onSelectPreset: handleSelectDatePreset,
            startDate,
            endDate,
            onChangeStartDate: setStartDate,
            onChangeEndDate: setEndDate,
            showSearch:
              activeTab !== "profit-loss" &&
              activeTab !== "balance-sheet" &&
              activeTab !== "cash-flow" &&
              activeTab !== "gstr-3b",
            searchValue: filterPartyQuery,
            onSearchChange: setFilterPartyQuery,
            searchPlaceholder: getSearchPlaceholder(activeTab),
            children: (
              <>
                {activeTab === "sales-summary" && (
                  <div className="w-full sm:w-[155px]">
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
                      triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                    />
                  </div>
                )}

                {(activeTab === "sales-summary" || activeTab === "sales-register") && (
                  <div className="w-full sm:w-[165px]">
                    <CustomSelect
                      size="sm"
                      value={filterInvoiceType}
                      onChange={(val: any) => setFilterInvoiceType(val)}
                      options={[
                        { value: "ALL", label: "Invoice Type: All" },
                        { value: "credit", label: "Credit" },
                        { value: "cash", label: "Cash" },
                      ]}
                      triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                    />
                  </div>
                )}

                {(activeTab === "sales-summary" ||
                  activeTab === "sales-register" ||
                  activeTab === "purchase-register" ||
                  activeTab === "purchase-summary" ||
                  activeTab === "quotations") && (
                    <div className="w-full sm:w-[155px]">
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
                        triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                      />
                    </div>
                  )}

                {activeTab === "daybook" && (
                  <div className="w-full sm:w-[190px]">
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
                        { value: "Journal", label: "Journal Voucher" },
                        { value: "Contra", label: "Contra Transfer" },
                        { value: "Credit Note", label: "Credit Note" },
                        { value: "Debit Note", label: "Debit Note" },
                        { value: "Add Money", label: "Add Money" },
                      ]}
                      triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                    />
                  </div>
                )}

                {activeTab === "party-ledger" && (
                  <div className="w-full sm:w-[240px]">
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
                      triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                    />
                  </div>
                )}

                {activeTab === "outstanding" && (
                  <div className="w-full sm:w-[215px]">
                    <CustomSelect
                      size="sm"
                      value={outstandingPartyFilter}
                      onChange={(val: any) => setOutstandingPartyFilter(val)}
                      options={[
                        { value: "ALL", label: "All (Debtors & Creditors)" },
                        { value: "CUSTOMER", label: "Customers Only (Debtors)" },
                        { value: "SUPPLIER", label: "Suppliers Only (Creditors)" },
                      ]}
                      triggerClassName="h-[40px] rounded-[8px] border-[#DCE3EC] bg-white text-[#243247] font-medium"
                    />
                  </div>
                )}
              </>
            ),
          }}
          summaryMetrics={topSummaryMetrics}
          actions={{
            onShareCa: () => setIsCaModalOpen(true),
            onEmailExcel: () => setIsEmailModalOpen(true),
            onDownload: () => handleExportReport(activeTab === "gstr-1" ? ("json" as any) : "xlsx"),
            downloadLabel: activeTab === "gstr-1" ? "Download JSON" : "Download Excel",
            isDownloading: isExporting,
            onPrint: handlePrintReport,
          }}
        >
          {/* Authoritative Corporate Print Header (Visible strictly on Print & PDF output) */}
          <ReportPrintHeader
            title={resolvedReportTitle}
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

          {/* Date Range Validation Warning */}
          {isDateRangeInvalid && (
            <div className="p-3.5 bg-[#FFF5E5] border border-[#F5E3C2] rounded-[10px] text-[13px] text-[#B47B27] flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#C58A32] shrink-0" />
                <span className="font-medium">
                  {lang === "gu"
                    ? "શરૂઆતની તારીખ અંતિમ તારીખ પછીની ન હોઈ શકે. કૃપા કરીને યોગ્ય તારીખ પસંદ કરો."
                    : "Start date cannot be after End date. Please select a valid date range."}
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetDates}
                className="px-3 py-1 bg-white border border-[#DCE3EC] hover:bg-[#F6F8FB] text-[#243247] rounded-[8px] font-medium text-[13px] cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}

          {/* 3. Report Content Section */}
          <div className="w-full min-w-0 max-w-full min-h-[350px]">
            {/* Error State with Retry Button */}
            {error && (
              <div className="p-4 bg-[#FCEEEE] border border-[#F5D6D6] rounded-[10px] text-[13px] text-[#C75B5B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#C75B5B] shrink-0" />
                  <span className="font-medium leading-relaxed">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchReport}
                  className="h-9 px-3.5 bg-[#C75B5B] hover:bg-[#B24B4B] text-white font-medium rounded-[8px] transition-colors shrink-0 self-end sm:self-auto cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading State */}
            {isLoading ? (
              <ReportLoadingState lang={lang} />
            ) : !reportData ? (
              <ReportEmptyState
                title="No report data loaded"
                titleGu="કોઈ અહેવાલ ડેટા મળ્યો નથી"
                description="Select a valid date range or click Refresh to retrieve records."
                descriptionGu="રેકોર્ડ જોવા માટે યોગ્ય તારીખ પસંદ કરો અથવા Refresh પર ક્લિક કરો."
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

                  const invoicesList = filterSalesRegisterInvoices(rawList, {
                    query: filterPartyQuery,
                    status: filterInvoiceStatus,
                    invoiceType: filterInvoiceType,
                    staff: filterStaff,
                    isStaffSummary: activeTab === "sales-summary",
                  });

                  if (invoicesList.length === 0) {
                    return (
                      <div className="py-12 px-4 text-center bg-white border border-[#DCE3EC] rounded-[10px] shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                        <p className="text-[14px] font-medium text-[#243247]">
                          {lang === "gu" ? "ફિલ્ટર સાથે મેળ ખાતા કોઈ બિલ મળ્યા નથી" : "No sales invoices match your search or filters"}
                        </p>
                        <p className="text-[12px] text-[#66758A] mt-1">
                          {lang === "gu" ? "કૃપા કરીને સર્ચ કીવર્ડ અથવા સ્ટેટસ ફિલ્ટર બદલો" : "Try clearing your search query or changing status filters."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterPartyQuery("");
                            setFilterStaff("ALL");
                            setFilterInvoiceStatus("ALL");
                            setFilterInvoiceType("ALL");
                          }}
                          className="mt-3 h-9 px-3 text-[13px] font-medium text-[#397DBB] hover:text-[#286BA9] bg-[#EAF2FA] border border-[#DCE3EC] rounded-[8px] transition-colors cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      </div>
                    );
                  }

                  const sortedInvoices = sortRowsWithConfig(invoicesList, sortConfig, (inv: any, key: string) => {
                    switch (key) {
                      case "date":
                        return inv.invoiceDate || "";
                      case "invoiceNo":
                        return inv.invoiceNumber || "";
                      case "customer":
                        return inv.partyName || inv.party?.name || "Cash Sale";
                      case "taxable":
                        return Number(inv.taxableAmount || 0);
                      case "cgst":
                        return Number(inv.cgstAmount || 0);
                      case "sgst":
                        return Number(inv.sgstAmount || 0);
                      case "igst":
                        return Number(inv.igstAmount || 0);
                      case "otherCharges":
                        return Number(inv.otherChargesAmount ?? inv.otherCharges ?? 0);
                      case "total":
                        return Number(inv.grandTotal || 0);
                      case "status":
                        return inv.status || "";
                      default:
                        return "";
                    }
                  });
                  const { paginatedList, safePage, totalEntries } = paginateList(sortedInvoices);
                  return (
                    <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full max-w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-1">
                          <table className="w-full min-w-[850px] text-left border-collapse">
                            <thead>
                              <tr>
                                <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} className="whitespace-nowrap" />
                                <SortableTh label="Invoice No." sortKey="invoiceNo" sortConfig={sortConfig} onSort={handleSort} className="whitespace-nowrap" />
                                <SortableTh label="Customer Name" sortKey="customer" sortConfig={sortConfig} onSort={handleSort} className="whitespace-nowrap" />
                                <th className="whitespace-nowrap">GSTIN</th>
                                <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="CGST (₹)" sortKey="cgst" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="SGST (₹)" sortKey="sgst" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="IGST (₹)" sortKey="igst" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="Other Charges (₹)" sortKey="otherCharges" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="Total (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" className="whitespace-nowrap" />
                                <SortableTh label="Status" sortKey="status" sortConfig={sortConfig} onSort={handleSort} align="center" className="whitespace-nowrap" />
                              </tr>
                            </thead>
                            <tbody>
                              {paginatedList.map((inv: any, idx: number) => (
                                <tr
                                  key={inv.id || `inv-${idx}`}
                                  onClick={() => inv.id && router.push(`/sales/invoices/${inv.id}`)}
                                  className={inv.id ? "cursor-pointer" : ""}
                                >
                                  <td className="tabular-nums whitespace-nowrap">
                                    {formatDisplayDate(inv.invoiceDate)}
                                  </td>
                                  <td className="font-medium text-[#397DBB] whitespace-nowrap">
                                    {inv.invoiceNumber}
                                  </td>
                                  <td className="uppercase">
                                    {inv.partyName || inv.party?.name || "Cash Sale"}
                                  </td>
                                  <td className="text-[#66758A] tabular-nums">
                                    {inv.partyGstin || inv.party?.gstin || "—"}
                                  </td>
                                  <td className="text-right tabular-nums">{formatReportInr(inv.taxableAmount)}</td>
                                  <td className="text-right tabular-nums">{formatReportInr(inv.cgstAmount)}</td>
                                  <td className="text-right tabular-nums">{formatReportInr(inv.sgstAmount)}</td>
                                  <td className="text-right tabular-nums">{formatReportInr(inv.igstAmount)}</td>
                                  <td
                                    className="text-right tabular-nums"
                                    title={
                                      Array.isArray(inv.additionalCharges) && inv.additionalCharges.length > 0
                                        ? inv.additionalCharges
                                            .map((c: any) => `${c.name}: ${formatReportInr(c.amount)}`)
                                            .join("\n")
                                        : undefined
                                    }
                                  >
                                    {formatReportInr(inv.otherChargesAmount ?? inv.otherCharges ?? 0)}
                                  </td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {formatReportInr(inv.grandTotal)}
                                  </td>
                                  <td className="text-center">
                                    <ReportStatusBadge status={inv.status} />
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

                  const sortedProfitInvoices = sortRowsWithConfig(
                    filteredInvoices,
                    sortConfig,
                    (inv: any, key: string) => {
                      const profit =
                        inv.grossProfit !== undefined
                          ? Number(inv.grossProfit)
                          : Number(inv.invoiceTotal || 0) - Number(inv.costOfGoodsSold || 0);
                      switch (key) {
                        case "date":
                          return inv.invoiceDate || "";
                        case "invoiceNo":
                          return inv.invoiceNumber || "";
                        case "party":
                          return inv.partyName || inv.party?.name || "Cash Sale";
                        case "invoiceTotal":
                          return Number(inv.invoiceTotal || 0);
                        case "salesAmount":
                          return Number(inv.taxableAmount || inv.invoiceTotal || 0);
                        case "cost":
                          return Number(inv.costOfGoodsSold || 0);
                        case "profit":
                          return profit;
                        default:
                          return "";
                      }
                    }
                  );

                  const { paginatedList, safePage, totalEntries } = paginateList(sortedProfitInvoices);

                  return (
                    <>
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-2">
                            <table className="w-full min-w-[750px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <SortableTh label={lang === "gu" ? "તારીખ" : "Date"} sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                                  <SortableTh label={lang === "gu" ? "ઇનવોઇસ નં." : "Invoice No."} sortKey="invoiceNo" sortConfig={sortConfig} onSort={handleSort} />
                                  <SortableTh label={lang === "gu" ? "પાર્ટીનું નામ" : "Party Name"} sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                                  <SortableTh label={lang === "gu" ? "ઇનવોઇસ રકમ" : "Invoice Amount"} sortKey="invoiceTotal" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <SortableTh label={lang === "gu" ? "વેચાણ રકમ" : "Sales Amount"} sortKey="salesAmount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <SortableTh label={lang === "gu" ? "ખરીદી રકમ" : "Purchase Amount"} sortKey="cost" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <SortableTh label={lang === "gu" ? "નફો" : "Profit"} sortKey="profit" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={7} className="py-8 text-center text-[#66758A]">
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
                                        className={inv.id ? "cursor-pointer" : ""}
                                      >
                                        <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatDisplayDate(inv.invoiceDate)}</td>
                                        <td className="tabular-nums font-medium text-[#397DBB] whitespace-nowrap">{inv.invoiceNumber}</td>
                                        <td className="text-[#243247]">{inv.partyName || inv.party?.name || "Cash Sale"}</td>
                                        <td className="text-right tabular-nums font-medium text-[#243247]">
                                          {formatReportInr(inv.invoiceTotal)}
                                        </td>
                                        <td className="text-right tabular-nums">
                                          {formatReportInr(inv.taxableAmount || inv.invoiceTotal || 0)}
                                        </td>
                                        <td className="text-right tabular-nums">
                                          {formatReportInr(inv.costOfGoodsSold || 0)}
                                        </td>
                                        <td className={`text-right tabular-nums font-medium ${profit < 0 ? "text-[#C75B5B]" : "text-[#27966A]"}`}>
                                          {formatReportInr(profit)}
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
              <div className="space-y-3.5">
                <ReportSummaryCards
                  metrics={[
                    { id: "item-sales-unique", label: "Unique Items", value: reportData.summary?.totalUniqueItems || 0, tone: "blue", icon: <Package className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "item-sales-qty", label: "Total Qty Sold", value: reportData.summary?.totalQuantity || "0.00", tone: "amber", icon: <Layers className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "item-sales-tax", label: "Total Tax", value: formatReportInr(reportData.summary?.totalTax), tone: "purple", icon: <Percent className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "item-sales-total", label: "Total Sales", value: formatReportInr(reportData.summary?.totalSales), tone: "green", icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} /> },
                  ]}
                />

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

                  const sortedItems = sortRowsWithConfig(items, sortConfig, (it: any, key: string) => {
                    switch (key) {
                      case "name":
                        return it.itemName || it.name || "";
                      case "category":
                        return it.category || "";
                      case "qty":
                        return Number(it.totalQuantity || 0);
                      case "rate":
                        return Number(it.avgRate || 0);
                      case "taxable":
                        return Number(it.totalTaxable || 0);
                      case "total":
                        return Number(it.totalSales || 0);
                      default:
                        return "";
                    }
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
                  return (
                    <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-3">
                          <table className="w-full min-w-[800px] text-left border-collapse">
                            <thead>
                              <tr>
                                <SortableTh label="Item Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                                <th>Code / HSN</th>
                                <SortableTh label="Category" sortKey="category" sortConfig={sortConfig} onSort={handleSort} />
                                <th>UOM</th>
                                <SortableTh label="Qty Sold" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Avg Rate (₹)" sortKey="rate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Total Sales (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              </tr>
                            </thead>
                            <tbody>
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={8} className="py-8 text-center text-[#66758A]">
                                    {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((it: any, idx: number) => (
                                  <tr key={it.itemId || it.id || `item-sale-${idx}`}>
                                    <td className="font-medium text-[#243247]">{it.itemName || it.name}</td>
                                    <td className="tabular-nums text-[#66758A]">{it.itemCode || it.sku} / {it.hsnCode || "—"}</td>
                                    <td className="text-[#66758A]">{it.category || "—"}</td>
                                    <td className="tabular-nums">{it.uom || "PCS"}</td>
                                    <td className="text-right tabular-nums font-medium">{it.totalQuantity}</td>
                                    <td className="text-right tabular-nums">{formatReportInr(it.avgRate)}</td>
                                    <td className="text-right tabular-nums">{formatReportInr(it.totalTaxable)}</td>
                                    <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(it.totalSales)}</td>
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
              <div className="space-y-3.5">
                <ReportSummaryCards
                  metrics={[
                    { id: "party-sales-count", label: "Total Parties", value: reportData.summary?.totalParties || 0, tone: "blue", icon: <Users className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "party-sales-total", label: "Total Sales", value: formatReportInr(reportData.summary?.totalSales), tone: "blue", icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "party-sales-paid", label: "Total Paid", value: formatReportInr(reportData.summary?.totalPaid), tone: "green", icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} /> },
                    { id: "party-sales-bal", label: "Balance Due", value: formatReportInr(reportData.summary?.totalBalance), tone: "amber", icon: <Clock className="w-4 h-4" strokeWidth={1.8} /> },
                  ]}
                />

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

                  const sortedParties = sortRowsWithConfig(parties, sortConfig, (p: any, key: string) => {
                    switch (key) {
                      case "name":
                        return p.partyName || p.name || "";
                      case "bills":
                        return Number(p.invoiceCount || p.billCount || 0);
                      case "sales":
                        return Number(p.totalSales || 0);
                      case "paid":
                        return Number(p.totalPaid || 0);
                      case "balance":
                        return Number(p.balanceDue ?? p.totalBalance ?? 0);
                      default:
                        return "";
                    }
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(sortedParties);
                  return (
                    <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-4">
                          <table className="w-full min-w-[750px] text-left border-collapse">
                            <thead>
                              <tr>
                                <SortableTh label="Party Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                                <th>Phone</th>
                                <th>GSTIN</th>
                                <SortableTh label="Invoices" sortKey="bills" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Total Sales (₹)" sortKey="sales" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Paid Amount (₹)" sortKey="paid" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <SortableTh label="Balance Due (₹)" sortKey="balance" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              </tr>
                            </thead>
                            <tbody>
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                    {lang === "gu" ? "કોઈ પાર્ટી મળી નથી" : "No parties match your search"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((p: any, idx: number) => (
                                  <tr key={p.partyId || p.id || `party-sale-${idx}`}>
                                    <td className="font-medium text-[#243247]">{p.partyName || p.name}</td>
                                    <td className="tabular-nums text-[#66758A]">{p.phone || "—"}</td>
                                    <td className="tabular-nums text-[#66758A]">{p.gstin || "—"}</td>
                                    <td className="text-right tabular-nums text-[#243247]">{p.invoiceCount || 0}</td>
                                    <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(p.totalSales)}</td>
                                    <td className="text-right tabular-nums text-[#243247]">{formatReportInr(p.totalPaid)}</td>
                                    <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(p.balanceDue)}</td>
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
              <div className="space-y-4">
                <ReportSummaryCards
                  metrics={[
                    {
                      id: "sr-count",
                      label: "Total Documents",
                      value: reportData?.summary?.totalReturns || 0,
                      subtext: "Returns & Credit Notes",
                      tone: "blue",
                      icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
                    },
                    {
                      id: "sr-taxable",
                      label: "Taxable Reversal",
                      value: formatReportInr(reportData?.summary?.totalTaxable),
                      subtext: "Adjusted Turnover",
                      tone: "green",
                      icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                    },
                    {
                      id: "sr-tax",
                      label: "GST Reversal",
                      value: formatReportInr(reportData?.summary?.totalTax),
                      subtext: "CGST + SGST + IGST",
                      tone: "purple",
                      icon: <Percent className="w-4 h-4" strokeWidth={1.8} />,
                    },
                    {
                      id: "sr-total",
                      label: "Total Value",
                      value: formatReportInr(reportData?.summary?.grandTotal),
                      subtext: "Net Credit Issued",
                      tone: "blue",
                      icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                    },
                  ]}
                />

                {/* 2. Subtabs Navigation */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCE3EC] pb-2.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("all")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "all"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>All Documents</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${salesReturnsSubTab === "all" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                        }`}>
                        {reportData?.returns?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("item-wise")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "item-wise"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Item-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${salesReturnsSubTab === "item-wise" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                        }`}>
                        {reportData?.itemWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("customer-wise")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "customer-wise"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Customer-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${salesReturnsSubTab === "customer-wise" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                        }`}>
                        {reportData?.customerWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("reason-wise")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "reason-wise"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Reason-Wise</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${salesReturnsSubTab === "reason-wise" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                        }`}>
                        {reportData?.reasonWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("warehouse-wise")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "warehouse-wise"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <Warehouse className="w-3.5 h-3.5" />
                      <span>Warehouse</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${salesReturnsSubTab === "warehouse-wise" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                        }`}>
                        {reportData?.warehouseWise?.length || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("gst-schedule")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "gst-schedule"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>GST Schedule</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSalesReturnsSubTab("credits-refunds")}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${salesReturnsSubTab === "credits-refunds"
                          ? "bg-[#397DBB] text-white border-[#397DBB]"
                          : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                        }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Credits &amp; Refunds</span>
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

                    const sortedReturns = sortRowsWithConfig(returns, sortConfig, (r: any, key: string) => {
                      switch (key) {
                        case "doc":
                          return r.creditNoteNumber || r.returnNumber || "";
                        case "date":
                          return r.returnDate || "";
                        case "party":
                          return r.partyName || "";
                        case "taxable":
                          return Number(r.taxableAmount || 0);
                        case "tax":
                          return Number(r.totalTax || 0);
                        case "total":
                          return Number(r.grandTotal || 0);
                        default:
                          return "";
                      }
                    });

                    const { paginatedList, safePage, totalEntries } = paginateList(sortedReturns);
                    return (
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-5">
                            <table className="w-full min-w-[950px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <SortableTh label="Doc #" sortKey="doc" sortConfig={sortConfig} onSort={handleSort} />
                                  <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                                  <SortableTh label="Customer" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                                  <th>Type / Category</th>
                                  <th>Warehouse / Godown</th>
                                  <th>Disposition</th>
                                  <th>Reason</th>
                                  <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <SortableTh label="Tax (₹)" sortKey="tax" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <SortableTh label="Total (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                  <th>Settlement</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={11} className="py-8 text-center text-[#8A96A8]">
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
                                        className={r.id ? "cursor-pointer" : ""}
                                      >
                                        <td className="tabular-nums font-medium text-[#397DBB]">
                                          {r.creditNoteNumber || r.returnNumber}
                                        </td>
                                        <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(r.returnDate)}</td>
                                        <td>
                                          <div className="font-medium text-[#243247]">{r.partyName}</div>
                                          {r.phone && <div className="text-[11px] text-[#8A96A8]">{r.phone}</div>}
                                        </td>
                                        <td>
                                          <div className="flex flex-col">
                                            <span className="text-[12px] font-medium text-[#243247]">
                                              {isSalesReturn ? "Sales Return" : "Credit Note"}
                                            </span>
                                            <span className="text-[11px] text-[#66758A]">
                                              {r.gstCategory === "COMMERCIAL" ? "Commercial Note" : "Section 34 GST"}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="text-[#243247]">{r.warehouseName || "Main Godown"}</td>
                                        <td>
                                          <span className="text-[12px] text-[#243247] capitalize">
                                            {r.disposition ? r.disposition.toLowerCase() : "Sellable"}
                                          </span>
                                        </td>
                                        <td className="text-[#66758A] max-w-[140px] truncate" title={r.reason}>
                                          {r.reason || "—"}
                                        </td>
                                        <td className="text-right tabular-nums text-[#243247]">{formatReportInr(r.taxableAmount)}</td>
                                        <td className="text-right tabular-nums text-[#243247]">{formatReportInr(r.totalTax)}</td>
                                        <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(r.grandTotal)}</td>
                                        <td>
                                          <div className="flex flex-col gap-0.5">
                                            <ReportStatusBadge
                                              status={
                                                r.settlementMode === "REFUND_CASH"
                                                  ? "Cash Refund"
                                                  : r.settlementMode === "REFUND_BANK"
                                                    ? "Bank Refund"
                                                    : Number(r.remainingCredit || 0) > 0
                                                      ? "Credit Available"
                                                      : "Adjusted"
                                              }
                                              tone={
                                                Number(r.remainingCredit || 0) > 0
                                                  ? "issued"
                                                  : "paid"
                                              }
                                            />
                                            {Number(r.remainingCredit || 0) > 0 && (
                                              <span className="text-[11px] text-[#66758A] tabular-nums">
                                                {formatReportInr(r.remainingCredit)}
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
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-6">
                            <table className="w-full min-w-[700px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <th>Item / Product Name</th>
                                  <th>SKU / Code</th>
                                  <th>HSN/SAC</th>
                                  <th className="text-right">Returned Quantity</th>
                                  <th className="text-right">Taxable Reversal (₹)</th>
                                  <th className="text-right">Total Returned Value (₹)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={6} className="py-8 text-center text-[#8A96A8]">
                                      No returned items recorded
                                    </td>
                                  </tr>
                                ) : (
                                  paginatedList.map((i: any, idx: number) => (
                                    <tr key={i.itemId || `itm-${idx}`}>
                                      <td className="font-medium text-[#243247]">{i.itemName}</td>
                                      <td className="text-[#66758A] tabular-nums">{i.sku || "—"}</td>
                                      <td className="text-[#66758A] tabular-nums">{i.hsnCode || "—"}</td>
                                      <td className="text-right tabular-nums font-medium text-[#243247]">
                                        {i.totalQuantity}
                                      </td>
                                      <td className="text-right tabular-nums text-[#243247]">{formatReportInr(i.totalTaxable)}</td>
                                      <td className="text-right tabular-nums font-medium text-[#243247]">
                                        {formatReportInr(i.totalAmount)}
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
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-7">
                            <table className="w-full min-w-[700px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <th>Customer Name</th>
                                  <th>Contact Number</th>
                                  <th>GSTIN</th>
                                  <th className="text-right">Returns Count (#)</th>
                                  <th className="text-right">Total Returned Value (₹)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={5} className="py-8 text-center text-[#8A96A8]">
                                      No customer returns found
                                    </td>
                                  </tr>
                                ) : (
                                  paginatedList.map((c: any, idx: number) => (
                                    <tr key={c.partyId || `cust-${idx}`}>
                                      <td className="font-medium text-[#243247]">{c.partyName}</td>
                                      <td className="text-[#66758A] tabular-nums">{c.phone || "—"}</td>
                                      <td className="text-[#66758A] tabular-nums font-mono text-[12px]">{c.gstin || "—"}</td>
                                      <td className="text-right tabular-nums text-[#243247]">{c.returnCount}</td>
                                      <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(c.totalAmount)}</td>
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
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-8">
                            <table className="w-full min-w-[600px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <th>Return Reason</th>
                                  <th className="text-right">Return Count (#)</th>
                                  <th className="text-right">Total Amount (₹)</th>
                                  <th className="text-right">% of Total Returns</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={4} className="py-8 text-center text-[#8A96A8]">
                                      No reason-wise data available
                                    </td>
                                  </tr>
                                ) : (
                                  paginatedList.map((r: any, idx: number) => {
                                    const rAmt = Number(r.totalAmount || 0);
                                    const pct = grandTotal > 0 ? ((rAmt / grandTotal) * 100).toFixed(1) : "0.0";
                                    return (
                                      <tr key={r.reason || `rsn-${idx}`}>
                                        <td className="font-medium text-[#243247]">{r.reason}</td>
                                        <td className="text-right tabular-nums text-[#243247]">{r.count}</td>
                                        <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(r.totalAmount)}</td>
                                        <td className="text-right tabular-nums text-[#66758A]">{pct}%</td>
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
                      <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                        <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                          <DraggableReportTable storageKey="main-reports-9">
                            <table className="w-full min-w-[600px] text-left border-collapse">
                              <thead>
                                <tr>
                                  <th>Godown / Warehouse</th>
                                  <th className="text-right">Returns Processed (#)</th>
                                  <th className="text-right">Total Goods Value (₹)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paginatedList.length === 0 ? (
                                  <tr>
                                    <td colSpan={3} className="py-8 text-center text-[#8A96A8]">
                                      No warehouse returns data
                                    </td>
                                  </tr>
                                ) : (
                                  paginatedList.map((w: any, idx: number) => (
                                    <tr key={w.warehouseName || `wh-${idx}`}>
                                      <td className="font-medium text-[#243247]">{w.warehouseName}</td>
                                      <td className="text-right tabular-nums text-[#243247]">{w.count}</td>
                                      <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(w.totalAmount)}</td>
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
                  <div className="space-y-4">
                    {/* Two Cards: Sec 34 GST vs Commercial */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {/* Section 34 Statutory Card */}
                      <div className="p-4 sm:p-5 bg-white border border-[#DCE3EC] rounded-[10px] space-y-3 shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-[14px] text-[#243247]">GST Section 34 Statutory Credit Notes</span>
                          <span className="text-[12px] text-[#66758A] font-medium">
                            {reportData?.gstSchedule?.section34?.count || 0} Notes
                          </span>
                        </div>
                        <p className="text-[12px] text-[#66758A]">
                          Eligible to reduce GST Output Tax Liability under CGST/SGST Act Section 34(2). Requires original tax invoice reference.
                        </p>
                        <div className="grid grid-cols-2 gap-3 text-[12px] pt-3 border-t border-[#DCE3EC]">
                          <div>
                            <span className="text-[#66758A] text-[11px] block">Taxable Turnover Adjustment</span>
                            <span className="font-medium text-[14px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.section34?.taxable)}</span>
                          </div>
                          <div>
                            <span className="text-[#66758A] text-[11px] block">CGST Reversal</span>
                            <span className="font-medium text-[14px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.section34?.cgst)}</span>
                          </div>
                          <div>
                            <span className="text-[#66758A] text-[11px] block">SGST Reversal</span>
                            <span className="font-medium text-[14px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.section34?.sgst)}</span>
                          </div>
                          <div>
                            <span className="text-[#66758A] text-[11px] block">IGST Reversal</span>
                            <span className="font-medium text-[14px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.section34?.igst)}</span>
                          </div>
                          <div className="col-span-2 pt-3 border-t border-[#DCE3EC] flex justify-between items-center">
                            <span className="font-medium text-[#43536A]">Total Statutory Credit:</span>
                            <span className="font-medium text-[15px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.section34?.total)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Commercial Notes Card */}
                      <div className="p-4 sm:p-5 bg-white border border-[#DCE3EC] rounded-[10px] space-y-3 shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-[14px] text-[#243247]">Commercial / Financial Credit Notes</span>
                          <span className="text-[12px] text-[#66758A] font-medium">
                            {reportData?.gstSchedule?.commercial?.count || 0} Notes
                          </span>
                        </div>
                        <p className="text-[12px] text-[#66758A]">
                          Commercial discounts, post-sale volume rebates, and rate differences without GST adjustment as per Section 15(3)(b).
                          Debited to Commercial Discounts &amp; Rebates (5150) without adjusting output tax.
                        </p>
                        <div className="grid grid-cols-2 gap-3 text-[12px] pt-3 border-t border-[#DCE3EC]">
                          <div>
                            <span className="text-[#66758A] text-[11px] block">Rebates &amp; Discount Total</span>
                            <span className="font-medium text-[14px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.commercial?.rebateAmount)}</span>
                          </div>
                          <div>
                            <span className="text-[#66758A] text-[11px] block">GST Liability Impact</span>
                            <span className="font-medium text-[14px] text-[#66758A]">₹0.00 (No Tax Reversal)</span>
                          </div>
                          <div className="col-span-2 pt-3 border-t border-[#DCE3EC] flex justify-between items-center">
                            <span className="font-medium text-[#43536A]">Total Commercial Credit:</span>
                            <span className="font-medium text-[15px] text-[#243247] tabular-nums">{formatReportInr(reportData?.gstSchedule?.commercial?.rebateAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Subtab: Customer Credits & Refunds */
                  <div className="space-y-4">
                    <ReportSummaryCards
                      metrics={[
                        {
                          id: "sr-cr-open",
                          label: "Available Customer Credit",
                          value: formatReportInr(reportData?.summary?.totalRemainingCredit),
                          subtext: "Can be adjusted against future invoices",
                          tone: "blue",
                          icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                        },
                        {
                          id: "sr-cr-alloc",
                          label: "Allocated to Invoice Dues",
                          value: formatReportInr(reportData?.summary?.totalAllocatedCredit),
                          subtext: "Applied against customer receivables",
                          tone: "green",
                          icon: <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />,
                        },
                        {
                          id: "sr-cr-refund",
                          label: "Direct Cash / Bank Refunds",
                          value: formatReportInr(reportData?.summary?.totalRefunds),
                          subtext: "Disbursed via Cash or Bank transfers",
                          tone: "purple",
                          icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                        },
                      ]}
                    />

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
                        <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                          <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                            <DraggableReportTable storageKey="main-reports-10">
                              <table className="w-full min-w-[750px] text-left border-collapse">
                                <thead>
                                  <tr>
                                    <th>Return / Note #</th>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Settlement Mode</th>
                                    <th className="text-right">Grand Total (₹)</th>
                                    <th className="text-right">Direct Refund (₹)</th>
                                    <th className="text-right">Available Credit (₹)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {paginatedList.length === 0 ? (
                                    <tr>
                                      <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                        No credit balances or refund records
                                      </td>
                                    </tr>
                                  ) : (
                                    paginatedList.map((r: any, idx: number) => (
                                      <tr key={r.id || `cr-${idx}`}>
                                        <td className="tabular-nums font-medium text-[#397DBB]">
                                          {r.creditNoteNumber || r.returnNumber}
                                        </td>
                                        <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(r.returnDate)}</td>
                                        <td className="font-medium text-[#243247]">{r.partyName}</td>
                                        <td className="text-[#66758A]">{r.settlementMode || "CREDIT"}</td>
                                        <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(r.grandTotal)}</td>
                                        <td className="text-right tabular-nums text-[#243247]">
                                          {formatReportInr(r.refundAmount)}
                                        </td>
                                        <td className="text-right tabular-nums font-medium text-[#243247]">
                                          {formatReportInr(r.remainingCredit)}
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
              <div className="space-y-4">
                <ReportSummaryCards
                  metrics={[
                    {
                      id: "qt-count",
                      label: "Total Quotations",
                      value: reportData.summary?.totalQuotations || 0,
                      tone: "blue",
                      icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
                    },
                    {
                      id: "qt-val",
                      label: "Pipeline Value",
                      value: formatReportInr(reportData.summary?.totalValue),
                      tone: "green",
                      icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                    },
                  ]}
                />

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

                  const sortedQuotes = sortRowsWithConfig(quotations, sortConfig, (qRow: any, key: string) => {
                    switch (key) {
                      case "quoteNumber":
                        return qRow.quoteNumber || qRow.quotationNumber || "";
                      case "date":
                        return qRow.date || "";
                      case "party":
                        return qRow.partyName || qRow.party?.name || "";
                      case "amount":
                        return Number(qRow.totalAmount || 0);
                      default:
                        return "";
                    }
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(sortedQuotes);
                  return (
                    <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-11">
                          <table className="w-full min-w-[750px] text-left border-collapse">
                            <thead>
                              <tr>
                                <SortableTh label="Quote / Estimate #" sortKey="quoteNumber" sortConfig={sortConfig} onSort={handleSort} />
                                <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                                <SortableTh label="Party Name" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                                <th>Phone</th>
                                <SortableTh label="Total Amount (₹)" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                                <th className="text-center">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {paginatedList.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="py-8 text-center text-[#8A96A8]">
                                    {lang === "gu" ? "કોઈ ક્વોટેશન મળ્યા નથી" : "No quotations match your filters"}
                                  </td>
                                </tr>
                              ) : (
                                paginatedList.map((qRow: any, idx: number) => (
                                  <tr
                                    key={qRow.id || `quote-${idx}`}
                                    onClick={() => qRow.id && router.push(`/sales/quotations/${qRow.id}`)}
                                    className={qRow.id ? "cursor-pointer" : ""}
                                  >
                                    <td className="tabular-nums font-medium text-[#397DBB]">{qRow.quoteNumber || qRow.quotationNumber}</td>
                                    <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(qRow.date)}</td>
                                    <td className="font-medium text-[#243247]">{qRow.partyName || qRow.party?.name}</td>
                                    <td className="tabular-nums text-[#66758A]">{qRow.phone || "—"}</td>
                                    <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(qRow.totalAmount)}</td>
                                    <td className="text-center"><ReportStatusBadge status={qRow.status} /></td>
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
              <div className="space-y-4">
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

                  const sortedChallans = sortRowsWithConfig(challans, sortConfig, (c: any, key: string) => {
                    switch (key) {
                      case "challanNumber":
                        return c.challanNumber || "";
                      case "date":
                        return c.date || "";
                      case "party":
                        return c.partyName || c.party?.name || "";
                      case "items":
                        return Number(c.itemsCount || 0);
                      default:
                        return "";
                    }
                  });

                  const { paginatedList, safePage, totalEntries } = paginateList(sortedChallans);
                  return (
                    <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                        <DraggableReportTable storageKey="main-reports-12">
<table className="w-full min-w-[700px] text-left border-collapse">
                          <thead>
                            <tr>
                              <SortableTh label="Challan #" sortKey="challanNumber" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label="Customer" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                              <th>Phone</th>
                              <SortableTh label="Items Dispatched" sortKey="items" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <th className="text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-[#8A96A8]">
                                  {lang === "gu" ? "કોઈ ચલણ મળ્યા નથી" : "No delivery challans match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((c: any, idx: number) => (
                                <tr
                                  key={c.id || `challan-${idx}`}
                                  onClick={() => c.id && router.push(`/sales/delivery-challan/${c.id}`)}
                                  className={c.id ? "cursor-pointer" : ""}
                                >
                                  <td className="tabular-nums font-medium text-[#397DBB]">{c.challanNumber}</td>
                                  <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(c.date)}</td>
                                  <td className="font-medium text-[#243247]">{c.partyName || c.party?.name}</td>
                                  <td className="tabular-nums text-[#66758A]">{c.phone || "—"}</td>
                                  <td className="text-right tabular-nums text-[#243247]">{c.itemsCount}</td>
                                  <td className="text-center"><ReportStatusBadge status={c.status} /></td>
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

              const sortedItems = sortRowsWithConfig(items, sortConfig, (item: any, key: string) => {
                switch (key) {
                  case "date":
                    return item.date || "";
                  case "invoice":
                    return item.invoiceNumber || "";
                  case "party":
                    return item.partyName || "";
                  case "item":
                    return item.itemName || "";
                  case "hsn":
                    return item.hsnCode || "";
                  case "qty":
                    return Number(item.quantity || 0);
                  case "amount":
                    return Number(item.amount || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-13">
                      <table className="w-full min-w-[950px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Invoice No" sortKey="invoice" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="whitespace-nowrap">Original Inv No</th>
                            <th className="whitespace-nowrap">Party GSTIN</th>
                            <SortableTh label="Party Name" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Item Name" sortKey="item" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="HSN Code" sortKey="hsn" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Qty" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="text-right whitespace-nowrap">Price/Unit</th>
                            <th className="text-right whitespace-nowrap">SGST</th>
                            <th className="text-right whitespace-nowrap">CGST</th>
                            <th className="text-right whitespace-nowrap">IGST</th>
                            <SortableTh label="Amount" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={13} className="py-12 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ રેકોર્ડ મળ્યો નથી" : "No records found matching your filters"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((item: any) => (
                              <tr key={item.id}>
                                <td className="text-[#66758A] whitespace-nowrap tabular-nums">
                                  {formatReportShortDate(item.date)}
                                </td>
                                <td className="font-medium text-[#397DBB] tabular-nums whitespace-nowrap">
                                  {item.invoiceNumber || "-"}
                                </td>
                                <td className="text-[#66758A] tabular-nums whitespace-nowrap">
                                  {item.originalInvoiceNumber || "-"}
                                </td>
                                <td className="text-[#66758A] tabular-nums whitespace-nowrap">
                                  {item.partyGstin || "-"}
                                </td>
                                <td className="text-[#243247] font-medium uppercase">
                                  {item.partyName || "-"}
                                </td>
                                <td className="text-[#243247] uppercase">
                                  {item.itemName || "-"}
                                </td>
                                <td className="text-[#66758A] tabular-nums">
                                  {item.hsnCode || "-"}
                                </td>
                                <td className="text-[#243247] tabular-nums whitespace-nowrap">
                                  {Number(item.quantity).toFixed(1)} {item.unit || "BOX"}
                                </td>
                                <td className="text-right text-[#243247] tabular-nums whitespace-nowrap">
                                  {formatReportInr(item.pricePerUnit)}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.sgstAmount && item.sgstAmount !== "-" && Number(item.sgstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.sgstAmount)}
                                      </div>
                                      {item.sgstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.sgstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#8A96A8]">-</span>
                                  )}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.cgstAmount && item.cgstAmount !== "-" && Number(item.cgstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.cgstAmount)}
                                      </div>
                                      {item.cgstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.cgstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#8A96A8]">-</span>
                                  )}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.igstAmount && item.igstAmount !== "-" && Number(item.igstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.igstAmount)}
                                      </div>
                                      {item.igstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.igstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                  <span className="text-[#8A96A8]">-</span>
                                    )}
                                </td>
                                <td className="text-right text-[#243247] font-medium tabular-nums whitespace-nowrap">
                                  {formatReportInr(item.amount)}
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

              const sortedItems = sortRowsWithConfig(items, sortConfig, (item: any, key: string) => {
                switch (key) {
                  case "date":
                    return item.date || "";
                  case "invoice":
                    return item.invoiceNumber || "";
                  case "party":
                    return item.customerName || item.partyName || "";
                  case "item":
                    return item.itemName || "";
                  case "hsn":
                    return item.hsnCode || "";
                  case "qty":
                    return Number(item.quantity || 0);
                  case "amount":
                    return Number(item.amount || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-14">
                      <table className="w-full min-w-[950px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Invoice No" sortKey="invoice" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="whitespace-nowrap">Customer GSTIN</th>
                            <SortableTh label="Customer Name" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Item Name" sortKey="item" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="HSN Code" sortKey="hsn" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Qty" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="text-right whitespace-nowrap">Price/Unit</th>
                            <th className="text-right whitespace-nowrap">SGST</th>
                            <th className="text-right whitespace-nowrap">CGST</th>
                            <th className="text-right whitespace-nowrap">IGST</th>
                            <SortableTh label="Amount" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={12} className="py-12 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ રેકોર્ડ મળ્યો નથી" : "No records found matching your filters"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((item: any) => (
                              <tr key={item.id}>
                                <td className="text-[#66758A] whitespace-nowrap tabular-nums">
                                  {formatReportShortDate(item.date)}
                                </td>
                                <td className="font-medium text-[#397DBB] tabular-nums whitespace-nowrap">
                                  {item.invoiceNumber || "-"}
                                </td>
                                <td className="text-[#66758A] tabular-nums whitespace-nowrap">
                                  {item.customerGstin || item.partyGstin || "-"}
                                </td>
                                <td className="text-[#243247] font-medium uppercase">
                                  {item.customerName || item.partyName || "-"}
                                </td>
                                <td className="text-[#243247] uppercase">
                                  {item.itemName || "-"}
                                </td>
                                <td className="text-[#66758A] tabular-nums">
                                  {item.hsnCode || "-"}
                                </td>
                                <td className="text-[#243247] tabular-nums whitespace-nowrap">
                                  {Number(item.quantity).toFixed(1)} {item.unit || "PCS"}
                                </td>
                                <td className="text-right text-[#243247] tabular-nums whitespace-nowrap">
                                  {formatReportInr(item.pricePerUnit)}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.sgstAmount && item.sgstAmount !== "-" && Number(item.sgstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.sgstAmount)}
                                      </div>
                                      {item.sgstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.sgstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#8A96A8]">-</span>
                                  )}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.cgstAmount && item.cgstAmount !== "-" && Number(item.cgstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.cgstAmount)}
                                      </div>
                                      {item.cgstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.cgstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#8A96A8]">-</span>
                                  )}
                                </td>
                                <td className="text-right tabular-nums whitespace-nowrap">
                                  {item.igstAmount && item.igstAmount !== "-" && Number(item.igstAmount) > 0 ? (
                                    <div>
                                      <div className="text-[#243247]">
                                        {formatReportInr(item.igstAmount)}
                                      </div>
                                      {item.igstRate > 0 && (
                                        <div className="text-[11px] text-[#66758A]">({item.igstRate}%)</div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#8A96A8]">-</span>
                                  )}
                                </td>
                                <td className="text-right text-[#243247] font-medium tabular-nums whitespace-nowrap">
                                  {formatReportInr(item.amount)}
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
                  <div className="py-12 px-4 text-center bg-white border border-[#DCE3EC] rounded-[10px] shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                    <p className="text-[14px] font-medium text-[#243247]">
                      {lang === "gu" ? "ફિલ્ટર સાથે મેળ ખાતા કોઈ બિલ મળ્યા નથી" : "No purchase bills match your search or filters"}
                    </p>
                    <p className="text-[12px] text-[#66758A] mt-1">
                      {lang === "gu" ? "કૃપા કરીને સર્ચ કીવર્ડ અથવા સ્ટેટસ ફિલ્ટર બદલો" : "Try clearing your search query or changing status filters."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterPartyQuery("");
                        setFilterInvoiceStatus("ALL");
                      }}
                      className="mt-3 h-9 px-3 text-[13px] font-medium text-[#397DBB] hover:text-[#286BA9] bg-[#EAF2FA] border border-[#DCE3EC] rounded-[8px] transition-colors cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                );
              }

              const sortedBills = sortRowsWithConfig(bills, sortConfig, (bill: any, key: string) => {
                switch (key) {
                  case "date":
                    return bill.invoiceDate || "";
                  case "billNumber":
                    return bill.vendorInvoiceNumber || bill.billNumber || "";
                  case "supplier":
                    return bill.supplierName || bill.party?.name || "";
                  case "taxable":
                    return Number(bill.taxableAmount || 0);
                  case "cgst":
                    return Number(bill.cgstAmount || 0);
                  case "sgst":
                    return Number(bill.sgstAmount || 0);
                  case "total":
                    return Number(bill.grandTotal || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedBills);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-15">
                      <table className="w-full min-w-[850px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Bill No." sortKey="billNumber" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Supplier Name" sortKey="supplier" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="whitespace-nowrap">GSTIN</th>
                            <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="CGST (₹)" sortKey="cgst" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="SGST (₹)" sortKey="sgst" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Total (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <th className="text-center whitespace-nowrap">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.map((bill: any) => (
                            <tr
                              key={bill.id}
                              onClick={() => bill.id && router.push(`/purchases/invoices/${bill.id}`)}
                              className={bill.id ? "cursor-pointer" : ""}
                            >
                              <td className="text-[#66758A] tabular-nums whitespace-nowrap">{formatReportShortDate(bill.invoiceDate)}</td>
                              <td className="font-medium text-[#397DBB] tabular-nums whitespace-nowrap">{bill.vendorInvoiceNumber || bill.billNumber || "—"}</td>
                              <td className="font-medium text-[#243247] uppercase">{bill.supplierName || bill.party?.name}</td>
                              <td className="text-[#66758A] tabular-nums">{bill.supplierGstin || bill.party?.gstin || "—"}</td>
                              <td className="text-right text-[#243247] tabular-nums">{formatReportInr(bill.taxableAmount)}</td>
                              <td className="text-right text-[#243247] tabular-nums">{formatReportInr(bill.cgstAmount)}</td>
                              <td className="text-right text-[#243247] tabular-nums">{formatReportInr(bill.sgstAmount)}</td>
                              <td className="text-right text-[#243247] font-medium tabular-nums">{formatReportInr(bill.grandTotal)}</td>
                              <td className="text-center"><ReportStatusBadge status={bill.status || "PAID"} /></td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ip-unique",
                  label: "Unique Items",
                  value: reportData.summary?.totalUniqueItems || 0,
                  tone: "blue",
                  icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ip-qty",
                  label: "Total Inward Qty",
                  value: reportData.summary?.totalQuantity || "0.00",
                  tone: "purple",
                  icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ip-total",
                  label: "Total Purchases",
                  value: formatReportInr(reportData.summary?.totalPurchases),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedItems = sortRowsWithConfig(items, sortConfig, (it: any, key: string) => {
                switch (key) {
                  case "name":
                    return it.itemName || it.name || "";
                  case "code":
                    return it.itemCode || it.sku || "";
                  case "qty":
                    return Number(it.totalQuantity || 0);
                  case "avgRate":
                    return Number(it.avgRate || 0);
                  case "total":
                    return Number(it.totalPurchases || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-16">
                      <table className="w-full min-w-[800px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Item Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Code" sortKey="code" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Category</th>
                            <th>UOM</th>
                            <SortableTh label="Qty Purchased" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Avg Rate (₹)" sortKey="avgRate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Total Purchases (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((it: any, idx: number) => (
                              <tr key={it.itemId || it.id || `item-purch-${idx}`}>
                                <td className="font-medium text-[#243247]">{it.itemName || it.name}</td>
                                <td className="tabular-nums text-[#66758A]">{it.itemCode || it.sku}</td>
                                <td className="text-[#66758A]">{it.category || "—"}</td>
                                <td className="tabular-nums text-[#66758A]">{it.uom || "PCS"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{it.totalQuantity}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(it.avgRate)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(it.totalPurchases)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "pp-suppliers",
                  label: "Total Suppliers",
                  value: reportData.summary?.totalSuppliers || 0,
                  tone: "blue",
                  icon: <Users className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pp-total",
                  label: "Total Purchases",
                  value: formatReportInr(reportData.summary?.totalPurchases),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pp-paid",
                  label: "Total Paid",
                  value: formatReportInr(reportData.summary?.totalPaid),
                  tone: "purple",
                  icon: <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pp-payable",
                  label: "Balance Payable",
                  value: formatReportInr(reportData.summary?.totalPayable),
                  tone: "amber",
                  icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedParties = sortRowsWithConfig(parties, sortConfig, (p: any, key: string) => {
                switch (key) {
                  case "name":
                    return p.partyName || p.name || "";
                  case "bills":
                    return Number(p.billCount || 0);
                  case "purchases":
                    return Number(p.totalPurchases || 0);
                  case "paid":
                    return Number(p.totalPaid || 0);
                  case "payable":
                    return Number(p.balancePayable || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedParties);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-17">
                      <table className="w-full min-w-[800px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Supplier Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Phone</th>
                            <th>GSTIN</th>
                            <SortableTh label="Bills Count" sortKey="bills" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Purchases (₹)" sortKey="purchases" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Paid (₹)" sortKey="paid" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Balance Payable (₹)" sortKey="payable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ વેપારી મળ્યા નથી" : "No suppliers match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((p: any, idx: number) => (
                              <tr key={p.partyId || p.id || `party-purch-${idx}`}>
                                <td className="font-medium text-[#243247]">{p.partyName || p.name}</td>
                                <td className="tabular-nums text-[#66758A]">{p.phone || "—"}</td>
                                <td className="tabular-nums text-[#66758A]">{p.gstin || "—"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{p.billCount || 0}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(p.totalPurchases)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(p.totalPaid)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(p.balancePayable)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "pr-count",
                  label: "Total Returns",
                  value: reportData.summary?.totalReturns || 0,
                  tone: "blue",
                  icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pr-taxable",
                  label: "Taxable Reversal",
                  value: formatReportInr(reportData.summary?.totalTaxable),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pr-total",
                  label: "Total Debit Note Amount",
                  value: formatReportInr(reportData.summary?.grandTotal),
                  tone: "amber",
                  icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedReturns = sortRowsWithConfig(returns, sortConfig, (r: any, key: string) => {
                switch (key) {
                  case "doc":
                    return r.debitNoteNumber || r.returnNumber || "";
                  case "date":
                    return r.returnDate || "";
                  case "supplier":
                    return r.partyName || r.party?.name || "";
                  case "taxable":
                    return Number(r.taxableAmount || 0);
                  case "total":
                    return Number(r.grandTotal || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedReturns);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-18">
                      <table className="w-full min-w-[700px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Debit Note #" sortKey="doc" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Supplier Name" sortKey="supplier" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Reason</th>
                            <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Debit Amount (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ ડેબિટ નોટ મળી નથી" : "No returns found matching search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((r: any, idx: number) => (
                              <tr key={r.id || `debit-note-${idx}`}>
                                <td className="tabular-nums font-medium text-[#397DBB]">{r.debitNoteNumber || r.returnNumber}</td>
                                <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(r.returnDate)}</td>
                                <td className="font-medium text-[#243247]">{r.partyName || r.party?.name}</td>
                                <td className="text-[#66758A]">{r.reason || "—"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(r.taxableAmount)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(r.grandTotal)}</td>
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
          /* Stock Summary */
          <div className="space-y-4">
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

              const sortedItems = sortRowsWithConfig(items, sortConfig, (it: any, key: string) => {
                switch (key) {
                  case "name":
                    return it.name || it.itemName || "";
                  case "batch":
                    return it.batchNumber || "";
                  case "code":
                    return it.sku || it.barcode || it.itemCode || "";
                  case "purchaseRate":
                    return Number(it.purchaseRate || 0);
                  case "salePrice":
                    return Number(it.retailPrice || it.salePrice || 0);
                  case "qty":
                    return Number(it.currentStockQuantity ?? it.currentStock ?? 0);
                  case "valuation":
                    return Number(it.totalValuation ?? it.valuation ?? 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);

              return (
                <>
                  <ReportSummaryCards
                    metrics={[
                      {
                        id: "ss-items",
                        label: "Total Items",
                        value: items.length,
                        tone: "blue",
                        icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
                      },
                      {
                        id: "ss-qty",
                        label: "Total Stock Quantity",
                        value: Math.round(Number(displayQuantity)).toLocaleString("en-IN"),
                        tone: "purple",
                        icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
                      },
                      {
                        id: "ss-val",
                        label: "Total Stock Value",
                        value: formatReportInr(displayValuation),
                        tone: "green",
                        icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                      },
                    ]}
                  />

                  <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                    <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                      <DraggableReportTable storageKey="main-reports-19">
                        <table className="w-full min-w-[750px] text-left border-collapse">
                          <thead>
                            <tr>
                              <SortableTh label="Item Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label="Batch Number" sortKey="batch" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label="Item Code" sortKey="code" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label="Purchase Price" sortKey="purchaseRate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <SortableTh label="Selling Price" sortKey="salePrice" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <SortableTh label="Stock Quantity" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <SortableTh label="Stock Value" sortKey="valuation" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                  {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No items match your search"}
                                </td>
                              </tr>
                            ) : (
                              paginatedList.map((it: any, idx: number) => (
                                <tr key={it.id || it.itemId || it.sku || `stock-item-${idx}`}>
                                  <td className="font-medium text-[#243247]">{it.name || it.itemName}</td>
                                  <td className="tabular-nums text-[#66758A]">{it.batchNumber || "—"}</td>
                                  <td className="tabular-nums text-[#66758A]">{it.sku || it.barcode || it.itemCode || "—"}</td>
                                  <td className="text-right tabular-nums text-[#243247]">
                                    {Number(it.purchaseRate || 0) > 0 ? formatReportInr(it.purchaseRate) : "—"}
                                  </td>
                                  <td className="text-right tabular-nums text-[#243247]">
                                    {Number(it.retailPrice || it.salePrice || 0) > 0 ? formatReportInr(it.retailPrice || it.salePrice) : "—"}
                                  </td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {Number(it.currentStockQuantity ?? it.currentStock ?? 0).toFixed(1)} {it.uomSymbol || it.uom || "PCS"}
                                  </td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {formatReportInr(it.totalValuation ?? it.valuation ?? 0)}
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "sm-txns",
                  label: "Total Transactions",
                  value: (reportData.transactions || []).length,
                  tone: "blue",
                  icon: <RefreshCw className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "sm-in",
                  label: "Total Inward Qty",
                  value: reportData.totalInward || 0,
                  tone: "green",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "sm-out",
                  label: "Total Outward Qty",
                  value: reportData.totalOutward || 0,
                  tone: "amber",
                  icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedTxns = sortRowsWithConfig(transactions, sortConfig, (t: any, key: string) => {
                switch (key) {
                  case "date":
                    return t.date ? String(t.date).slice(0, 10) : "";
                  case "docType":
                    return t.docType || "";
                  case "item":
                    return t.item || t.itemName || "";
                  case "qty":
                    return Number(t.quantity || 0);
                  case "rate":
                    return Number(t.rate || 0);
                  case "valuation":
                    return Number(t.valuation || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedTxns);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-20">
                      <table className="w-full min-w-[750px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Document Type" sortKey="docType" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Item Name" sortKey="item" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Godown / Warehouse</th>
                            <SortableTh label="Quantity" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Rate (₹)" sortKey="rate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Valuation (₹)" sortKey="valuation" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ વ્યવહાર મળ્યા નથી" : "No stock transactions match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((t: any, idx: number) => (
                              <tr key={t.id || `tx-${idx}`}>
                                <td className="tabular-nums text-[#66758A] whitespace-nowrap">{t.date ? formatReportShortDate(String(t.date).slice(0, 10)) : "—"}</td>
                                <td className="font-medium text-[#243247]">{t.docType}</td>
                                <td className="font-medium text-[#243247]">{t.item || t.itemName}</td>
                                <td className="text-[#66758A]">{t.warehouse || "Default"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{t.quantity}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(t.rate)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(t.valuation)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ib-total",
                  label: "Total Batches",
                  value: reportData.summary?.totalBatches || 0,
                  tone: "blue",
                  icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ib-soon",
                  label: "Expiring Soon (30d)",
                  value: reportData.summary?.expiringSoonCount || 0,
                  tone: "amber",
                  icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ib-expired",
                  label: "Expired Batches",
                  value: reportData.summary?.expiredCount || 0,
                  tone: "rose",
                  icon: <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawBatches = reportData.batches || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const batches = rawBatches.filter((b: any) => {
                if (!q) return true;
                const it = (b.itemName || "").toLowerCase();
                const batch = (b.batchNumber || "").toLowerCase();
                return it.includes(q) || batch.includes(q);
              });

              const sortedBatches = sortRowsWithConfig(batches, sortConfig, (b: any, key: string) => {
                switch (key) {
                  case "item":
                    return b.itemName || "";
                  case "batch":
                    return b.batchNumber || "";
                  case "expiry":
                    return b.expiryDate || "";
                  case "days":
                    return b.daysToExpiry ?? 999999;
                  case "stock":
                    return Number(b.currentStock || 0);
                  case "valuation":
                    return Number(b.valuation || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedBatches);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-21">
                      <table className="w-full min-w-[800px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Item Name" sortKey="item" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Batch Number" sortKey="batch" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Mfg Date</th>
                            <SortableTh label="Expiry Date" sortKey="expiry" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Days Left" sortKey="days" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Stock Qty" sortKey="stock" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Valuation (₹)" sortKey="valuation" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <th className="text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ બેચ મળ્યા નથી" : "No batches match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((b: any, idx: number) => (
                              <tr key={b.id || `batch-${idx}`}>
                                <td className="font-medium text-[#243247]">{b.itemName}</td>
                                <td className="tabular-nums font-medium text-[#243247]">{b.batchNumber}</td>
                                <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(b.mfgDate)}</td>
                                <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(b.expiryDate)}</td>
                                <td className="text-right tabular-nums text-[#243247]">
                                  {b.daysToExpiry !== null ? `${b.daysToExpiry}d` : "—"}
                                </td>
                                <td className="text-right tabular-nums text-[#243247]">{b.currentStock} {b.uom}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(b.valuation)}</td>
                                <td className="text-center">
                                  <ReportStatusBadge
                                    status={b.status}
                                    tone={b.status === "EXPIRED" ? "overdue" : b.status === "EXPIRING_SOON" ? "partially_paid" : "paid"}
                                  />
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ls-count",
                  label: "Items Below Reorder Level",
                  value: reportData.summary?.totalLowStockCount || 0,
                  tone: "amber",
                  icon: <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawItems = reportData.items || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const items = rawItems.filter((it: any) => {
                if (!q) return true;
                const name = (it.name || it.itemName || "").toLowerCase();
                const cat = (it.category || "").toLowerCase();
                return name.includes(q) || cat.includes(q);
              });

              const sortedItems = sortRowsWithConfig(items, sortConfig, (it: any, key: string) => {
                switch (key) {
                  case "name":
                    return it.name || it.itemName || "";
                  case "stock":
                    return Number(it.currentStock || 0);
                  case "min":
                    return Number(it.minStockLevel || 0);
                  case "deficit":
                    return Number(it.deficit || 0);
                  case "reorder":
                    return Number(it.reorderQuantity || 0);
                  case "rate":
                    return Number(it.purchaseRate || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-22">
                      <table className="w-full min-w-[750px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Item Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Category</th>
                            <SortableTh label="Current Stock" sortKey="stock" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Min Level" sortKey="min" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Deficit" sortKey="deficit" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Suggested Reorder" sortKey="reorder" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Purchase Rate (₹)" sortKey="rate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ આઇટમ મળી નથી" : "No low stock items match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((it: any, idx: number) => (
                              <tr key={it.id || it.itemId || `low-${idx}`}>
                                <td className="font-medium text-[#243247]">{it.name}</td>
                                <td className="text-[#66758A]">{it.category || "—"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{it.currentStock} {it.uom}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{it.minStockLevel}</td>
                                <td className="text-right tabular-nums font-medium text-[#C75B5B]">{it.deficit}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{it.reorderQuantity}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(it.purchaseRate)}</td>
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
          /* Party Statement (Ledger) */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "pl-closing",
                  label:
                    reportData?.closingBalance?.type === "CR"
                      ? "Total Payable (Cr)"
                      : "Total Receivable (Dr)",
                  value: selectedPartyId
                    ? `${formatReportInr(
                      Math.abs(
                        Number(
                          reportData?.closingBalance?.amount ??
                          reportData?.summary?.closingBalance ??
                          reportData?.summary?.totalReceivable ??
                          0
                        )
                      )
                    )} ${reportData?.closingBalance?.type || "DR"}`
                    : "—",
                  subtext: selectedPartyId
                    ? `Opening: ${formatReportInr(
                      Math.abs(
                        Number(
                          reportData?.openingBalance?.amount ??
                          reportData?.summary?.openingBalance ??
                          0
                        )
                      )
                    )} ${reportData?.openingBalance?.type || "DR"}`
                    : undefined,
                  tone: "blue",
                  icon: <RefreshCw className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pl-overdue",
                  label: "Overdue Amount",
                  value: selectedPartyId
                    ? formatReportInr(
                      Number(
                        reportData?.summary?.overdueAmount ??
                        (reportData?.closingBalance?.type === "DR" ? reportData?.closingBalance?.amount : 0) ??
                        0
                      )
                    )
                    : "—",
                  tone: "amber",
                  icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pl-sales",
                  label: "Total Debit",
                  value: selectedPartyId
                    ? formatReportInr(
                      Number(
                        reportData?.summary?.totalSales ??
                        reportData?.summary?.totalDebits ??
                        reportData?.totalDebit ??
                        0
                      )
                    )
                    : "—",
                  tone: "purple",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pl-received",
                  label: "Total Credit",
                  value: selectedPartyId
                    ? formatReportInr(
                      Number(
                        reportData?.summary?.totalReceived ??
                        reportData?.summary?.totalCredits ??
                        reportData?.totalCredit ??
                        0
                      )
                    )
                    : "—",
                  tone: "green",
                  icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {!selectedPartyId ? (
              <div className="py-20 text-center space-y-3 bg-white border border-[#DCE3EC] rounded-[10px] shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#EAF2FA] border border-[#DCE3EC] flex items-center justify-center text-[#397DBB]">
                  <Search className="w-5 h-5" />
                </div>
                <p className="text-[13px] font-medium text-[#66758A]">
                  {lang === "gu" ? "રિપોર્ટ જોવા માટે પ્રથમ પાર્ટી પસંદ કરો" : "Select a Party first to see the ledger statement"}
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
                const displayNo = getPartyLedgerDisplayNumber(t).toLowerCase();
                const vNo = (t.voucherNumber || "").toLowerCase();
                const rNo = (t.referenceNo || "").toLowerCase();
                return narr.includes(q) || vType.includes(q) || displayNo.includes(q) || vNo.includes(q) || rNo.includes(q);
              });

              if (txns.length === 0 && openingAmt <= 0) {
                return (
                  <div className="py-14 text-center text-[13px] text-[#8A96A8] bg-white border border-[#DCE3EC] rounded-[10px] shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                    {rawTxns.length === 0
                      ? (lang === "gu" ? "આ સમયગાળા માટે કોઈ વ્યવહાર મળ્યા નથી." : "No transactions recorded for this party in the selected date range.")
                      : (lang === "gu" ? "કોઈ વ્યવહાર ફિલ્ટર સાથે મેળ ખાતો નથી." : "No transactions match your search filter.")}
                  </div>
                );
              }
              const { paginatedList, safePage, totalEntries } = paginateList(txns);
              const showOpeningRow = safePage === 1 && !q;
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-23">
                      <table className="w-full min-w-[780px] text-left border-collapse">
                        <thead>
                          <tr>
                            <th className="whitespace-nowrap">Date</th>
                            <th className="whitespace-nowrap">Voucher Type</th>
                            <th className="whitespace-nowrap">Voucher / Inv No</th>
                            <th className="whitespace-nowrap">Narration</th>
                            <th className="text-right whitespace-nowrap">Debit (Dr)</th>
                            <th className="text-right whitespace-nowrap">Credit (Cr)</th>
                            <th className="text-right whitespace-nowrap">Balance Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {showOpeningRow && (
                            <tr className="bg-[#FFFBEB]/60">
                              <td className="tabular-nums text-[#66758A] whitespace-nowrap">
                                {reportData?.period?.fromDate ? formatReportShortDate(reportData.period.fromDate) : "—"}
                              </td>
                              <td className="font-medium text-[#B47B27] whitespace-nowrap">
                                OPENING
                              </td>
                              <td className="tabular-nums text-[#8A96A8] whitespace-nowrap">—</td>
                              <td
                                className="text-[#43536A] max-w-[340px] truncate"
                                title={
                                  lang === "gu"
                                    ? "શરૂઆતની બાકી (ગયા વર્ષની બાકી)"
                                    : "Opening Balance (Carried forward from previous year)"
                                }
                              >
                                {lang === "gu"
                                  ? "શરૂઆતની બાકી (ગયા વર્ષની બાકી)"
                                  : "Opening Balance (Carried forward from previous year)"}
                              </td>
                              <td className="text-right tabular-nums text-[#243247] whitespace-nowrap">
                                {openingType === "DR"
                                  ? formatReportInr(Math.abs(openingAmt))
                                  : "—"}
                              </td>
                              <td className="text-right tabular-nums text-[#243247] whitespace-nowrap">
                                {openingType === "CR"
                                  ? formatReportInr(Math.abs(openingAmt))
                                  : "—"}
                              </td>
                              <td className="text-right tabular-nums font-medium text-[#243247] whitespace-nowrap">
                                {formatReportInr(Math.abs(openingAmt))} {openingType}
                              </td>
                            </tr>
                          )}
                          {paginatedList.map((t: any, idx: number) => {
                            const displayNo = getPartyLedgerDisplayNumber(t) || "—";
                            const hasDistinctVoucherNo =
                              Boolean(t.voucherNumber) &&
                              String(t.voucherNumber).trim() !== displayNo;
                            return (
                            <tr key={t.id || `txn-${idx}`}>
                              <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(t.date || t.voucherDate)}</td>
                              <td className="font-medium text-[#243247] whitespace-nowrap">{t.voucherType || t.type}</td>
                              <td
                                className="tabular-nums font-medium text-[#397DBB] whitespace-nowrap"
                                title={hasDistinctVoucherNo ? `Voucher No: ${t.voucherNumber}` : undefined}
                              >
                                {displayNo}
                              </td>
                              <td
                                className="text-[#66758A] max-w-[340px] truncate"
                                title={formatPartyLedgerNarration(t) || ""}
                              >
                                {formatPartyLedgerNarration(t) || "—"}
                              </td>
                              <td className="text-right tabular-nums text-[#243247] whitespace-nowrap">{t.debit ? formatReportInr(t.debit) : "—"}</td>
                              <td className="text-right tabular-nums text-[#243247] whitespace-nowrap">{t.credit ? formatReportInr(t.credit) : "—"}</td>
                              <td className="text-right tabular-nums font-medium text-[#243247] whitespace-nowrap">
                                {formatReportInr(t.balance || t.runningBalance || 0)}
                                {t.balanceType ? (
                                  <span className={`ml-1 text-[10px] font-medium ${t.balanceType === "CR" ? "text-[#27966A]" : "text-[#66758A]"}`}>
                                    {t.balanceType}
                                  </span>
                                ) : null}
                              </td>
                            </tr>
                            );
                          })}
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "pa-total",
                  label: "Total Receivables",
                  value: formatReportInr(reportData.summary?.totalReceivable),
                  tone: "blue",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pa-notdue",
                  label: "Not Due",
                  value: formatReportInr(reportData.summary?.notDue),
                  tone: "green",
                  icon: <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pa-30",
                  label: "0 - 30 Days Overdue",
                  value: formatReportInr(reportData.summary?.overdue0to30),
                  tone: "amber",
                  icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pa-90",
                  label: "90+ Days Overdue",
                  value: formatReportInr(reportData.summary?.overdue90Plus),
                  tone: "rose",
                  icon: <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawParties = reportData.parties || reportData.aging || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const parties = rawParties.filter((p: any) => {
                if (!q) return true;
                const name = (p.partyName || "").toLowerCase();
                const phone = (p.phone || "").toLowerCase();
                return name.includes(q) || phone.includes(q);
              });

              const sortedParties = sortRowsWithConfig(parties, sortConfig, (p: any, key: string) => {
                switch (key) {
                  case "name":
                    return p.partyName || "";
                  case "creditDays":
                    return Number(p.creditDays || 0);
                  case "notDue":
                    return Number(p.notDue || 0);
                  case "d30":
                    return Number(p.overdue0to30 || 0);
                  case "d60":
                    return Number(p.overdue31to60 || 0);
                  case "d90":
                    return Number(p.overdue61to90 || 0);
                  case "d90p":
                    return Number(p.overdue90Plus || 0);
                  case "totalDue":
                    return Number(p.totalDue || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedParties);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-24">
                      <table className="w-full min-w-[850px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Customer Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Phone</th>
                            <SortableTh label="Credit Days" sortKey="creditDays" sortConfig={sortConfig} onSort={handleSort} align="center" />
                            <SortableTh label="Not Due (₹)" sortKey="notDue" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="0 - 30 Days (₹)" sortKey="d30" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="31 - 60 Days (₹)" sortKey="d60" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="61 - 90 Days (₹)" sortKey="d90" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="90+ Days (₹)" sortKey="d90p" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Total Due (₹)" sortKey="totalDue" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ ગ્રાહક મળ્યા નથી" : "No customer aging records match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((p: any, idx: number) => (
                              <tr key={p.partyId || p.id || `party-aging-${idx}`}>
                                <td className="font-medium text-[#243247]">{p.partyName}</td>
                                <td className="tabular-nums text-[#66758A]">{p.phone || "—"}</td>
                                <td className="text-center tabular-nums text-[#66758A]">{p.creditDays || 0}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(p.notDue)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(p.overdue0to30)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(p.overdue31to60)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(p.overdue61to90)}</td>
                                <td className="text-right tabular-nums font-medium text-[#C75B5B]">{formatReportInr(p.overdue90Plus)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(p.totalDue)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "out-parties",
                  label: "Total Parties",
                  value: reportData.summary?.totalParties || 0,
                  tone: "blue",
                  icon: <Users className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "out-recv",
                  label: "Total Receivables (Debtors)",
                  value: formatReportInr(reportData.summary?.totalReceivables),
                  tone: "green",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "out-pay",
                  label: "Total Payables (Creditors)",
                  value: formatReportInr(reportData.summary?.totalPayables),
                  tone: "amber",
                  icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "out-net",
                  label: "Net Outstanding",
                  value: formatReportInr(reportData.summary?.netOutstanding),
                  tone: "purple",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              // The Outstanding Balances endpoint has returned `balances`
              // (and older deployments return `parties`) while the summary
              // is always at the top level. Reading only `items` made the
              // cards show data but left the table empty.
              const rowSources = [
                reportData?.items,
                reportData?.balances,
                reportData?.parties,
                reportData?.data,
                Array.isArray(reportData) ? reportData : undefined,
              ];
              const rawItems = rowSources.find((rows) => Array.isArray(rows) && rows.length > 0)
                || rowSources.find((rows) => Array.isArray(rows))
                || [];
              const normalizedItems = rawItems.map((row: any) => {
                const party = row.party || {};
                const rawBal = Number(row.ledgerBalance ?? row.outstandingBalance ?? row.balance ?? row.netOutstanding ?? row.outstanding ?? 0);
                const partyType = row.partyType || row.type || party.partyType || party.type || "PARTY";
                const balanceType = row.balanceType || (partyType === "SUPPLIER" ? (rawBal < 0 ? "DR" : "CR") : (rawBal < 0 ? "CR" : "DR"));
                const outstandingCategory =
                  row.outstandingCategory ||
                  (balanceType === "CR" ? "CREDITOR" : "DEBTOR");
                return {
                  ...row,
                  partyId: row.partyId || party.id,
                  name: row.name || row.partyName || party.name || "—",
                  partyType,
                  outstandingCategory,
                  effectivePartyType: row.effectivePartyType || (outstandingCategory === "CREDITOR" ? "SUPPLIER" : "CUSTOMER"),
                  phone: row.phone || row.mobile || party.phone || party.mobile || "",
                  gstin: row.gstin || row.gstNumber || party.gstin || "",
                  unpaidInvoicesCount: Number(row.unpaidInvoicesCount ?? row.unpaidBills ?? row.unpaidBillCount ?? 0),
                  salesOutstanding: Number(row.salesOutstanding ?? row.receivable ?? row.receivables ?? 0),
                  purchaseOutstanding: Number(row.purchaseOutstanding ?? row.payable ?? row.payables ?? 0),
                  ledgerBalance: Math.abs(rawBal),
                  balanceType,
                };
              });
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const items = normalizedItems.filter((b: any) => {
                // For parties created as BOTH Debtor and Creditor (or whose closing balance flipped),
                // classify under Debtors or Creditors based on closing balance (Dr. / Cr.).
                if (outstandingPartyFilter === "CUSTOMER" && b.outstandingCategory !== "DEBTOR") return false;
                if (outstandingPartyFilter === "SUPPLIER" && b.outstandingCategory !== "CREDITOR") return false;
                if (!q) return true;
                const name = (b.name || "").toLowerCase();
                const phone = (b.phone || "").toLowerCase();
                const gstin = (b.gstin || "").toLowerCase();
                return name.includes(q) || phone.includes(q) || gstin.includes(q);
              });

              const sortedItems = sortRowsWithConfig(items, sortConfig, (b: any, key: string) => {
                switch (key) {
                  case "name":
                    return b.name || "";
                  case "type":
                    return b.partyType || "";
                  case "unpaid":
                    return Number(b.unpaidInvoicesCount || 0);
                  case "salesOut":
                    return Number(b.salesOutstanding || 0);
                  case "purchOut":
                    return Number(b.purchaseOutstanding || 0);
                  case "ledgerBal":
                    return Number(b.ledgerBalance || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-25">
                      <table className="w-full min-w-[850px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Party Name" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Type" sortKey="type" sortConfig={sortConfig} onSort={handleSort} align="center" />
                            <th>Phone</th>
                            <th>GSTIN</th>
                            <SortableTh label="Unpaid Bills" sortKey="unpaid" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Sales Outstanding (₹)" sortKey="salesOut" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Purchase Outstanding (₹)" sortKey="purchOut" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Ledger Balance (₹)" sortKey="ledgerBal" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ પાર્ટી મળી નથી" : "No outstanding parties match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((b: any, idx: number) => (
                              <tr key={b.partyId || b.id || `outst-${idx}`}>
                                <td className="font-medium text-[#243247]">{b.name}</td>
                                <td className="text-center">
                                  <div className="inline-flex flex-col items-center gap-0.5">
                                    <ReportStatusBadge
                                      status={b.outstandingCategory === "CREDITOR" ? "CREDITOR" : "DEBTOR"}
                                      tone={b.outstandingCategory === "CREDITOR" ? "partially_paid" : "issued"}
                                    />
                                    {b.partyType === "BOTH" && (
                                      <span className="text-[10px] text-[#8A96A8]">Both</span>
                                    )}
                                  </div>
                                </td>
                                <td className="tabular-nums text-[#66758A]">{b.phone || "—"}</td>
                                <td className="tabular-nums text-[#66758A]">{b.gstin || "—"}</td>
                                <td className="text-right tabular-nums text-[#243247]">{b.unpaidInvoicesCount}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(b.salesOutstanding)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(b.purchaseOutstanding)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">
                                  {formatReportInr(Math.abs(b.ledgerBalance))}{" "}
                                  <span className={`text-[10px] font-semibold ${b.balanceType === "CR" ? "text-[#C75B5B]" : "text-[#27966A]"}`}>
                                    {b.balanceType === "CR" ? "Cr." : "Dr."}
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
          ) : activeTab === "profit-loss" ? (
          /* Profit & Loss */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "pnl-gross",
                  label: "Gross Profit",
                  value: formatReportInr(reportData.tradingAccount?.tradingGrossProfit ?? reportData.grossProfit ?? reportData.summary?.grossProfit ?? 0),
                  tone: "blue",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pnl-net",
                  label: "Net Profit",
                  value: formatReportInr(reportData.tradingAccount?.tradingNetProfit ?? reportData.netProfit ?? reportData.summary?.netProfit ?? 0),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pnl-cogs",
                  label: "Cost of Goods Sold",
                  value: formatReportInr(reportData.tradingAccount?.costOfGoodsSold ?? reportData.costOfGoodsSold ?? 0),
                  tone: "amber",
                  icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "pnl-stock",
                  label: "Closing Stock Valuation",
                  value: formatReportInr(reportData.tradingAccount?.closingStockValuation ?? reportData.closingStockValuation ?? 0),
                  tone: "purple",
                  icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="border border-[#CCD6E2] rounded-[9px] overflow-hidden bg-white shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                <div className="flex justify-between items-center px-4 py-2.5 bg-[#F1F4F8] border-b border-[#DCE3EC] font-medium text-[#43536A] text-[12px]">
                  <span className="tracking-wide uppercase">EXPENSES (DEBIT)</span>
                  <span className="tabular-nums text-[#243247]">{formatReportInr(reportData.summary?.totalExpenses ?? reportData.totalExpenses ?? 0)}</span>
                </div>
                <div className="p-4 space-y-3.5 text-[13px]">
                  <div>
                    <div className="flex justify-between font-medium text-[#243247]">
                      <span>Direct Expenses</span>
                      <span className="tabular-nums text-[#243247]">
                        {formatReportInr(reportData.directExpenses?.total ?? reportData.summary?.directExpenses ?? (typeof reportData.directExpenses === "number" ? reportData.directExpenses : 0))}
                      </span>
                    </div>
                    {Array.isArray(reportData.directExpenses?.accounts) && reportData.directExpenses.accounts.length > 0 && (
                      <div className="pl-3 mt-1.5 space-y-1 border-l border-[#DCE3EC]">
                        {reportData.directExpenses.accounts.map((acc: any) => (
                          <div key={acc.id || acc.name} className="flex justify-between text-[12px] text-[#66758A]">
                            <span>{acc.name}</span>
                            <span className="tabular-nums">{formatReportInr(acc.amount || 0)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[#243247]">
                      <span>Indirect Expenses</span>
                      <span className="tabular-nums text-[#243247]">
                        {formatReportInr(reportData.indirectExpenses?.total ?? reportData.summary?.indirectExpenses ?? (typeof reportData.indirectExpenses === "number" ? reportData.indirectExpenses : 0))}
                      </span>
                    </div>
                    {Array.isArray(reportData.indirectExpenses?.accounts) && reportData.indirectExpenses.accounts.length > 0 && (
                      <div className="pl-3 mt-1.5 space-y-1 border-l border-[#DCE3EC]">
                        {reportData.indirectExpenses.accounts.map((acc: any) => (
                          <div key={acc.id || acc.name} className="flex justify-between text-[12px] text-[#66758A]">
                            <span>{acc.name}</span>
                            <span className="tabular-nums">{formatReportInr(acc.amount || 0)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="border border-[#CCD6E2] rounded-[9px] overflow-hidden bg-white shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
                <div className="flex justify-between items-center px-4 py-2.5 bg-[#F1F4F8] border-b border-[#DCE3EC] font-medium text-[#43536A] text-[12px]">
                  <span className="tracking-wide uppercase">INCOME (CREDIT)</span>
                  <span className="tabular-nums text-[#243247]">{formatReportInr(reportData.summary?.totalIncome ?? reportData.totalIncome ?? 0)}</span>
                </div>
                <div className="p-4 space-y-3.5 text-[13px]">
                  <div>
                    <div className="flex justify-between font-medium text-[#243247]">
                      <span>Direct Income / Sales</span>
                      <span className="tabular-nums text-[#243247]">
                        {formatReportInr(reportData.directIncome?.total ?? reportData.summary?.directIncome ?? (typeof reportData.directIncome === "number" ? reportData.directIncome : 0))}
                      </span>
                    </div>
                    {Array.isArray(reportData.directIncome?.accounts) && reportData.directIncome.accounts.length > 0 && (
                      <div className="pl-3 mt-1.5 space-y-1 border-l border-[#DCE3EC]">
                        {reportData.directIncome.accounts.map((acc: any) => (
                          <div key={acc.id || acc.name} className="flex justify-between text-[12px] text-[#66758A]">
                            <span>{acc.name}</span>
                            <span className="tabular-nums">{formatReportInr(acc.amount || 0)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[#243247]">
                      <span>Indirect Income</span>
                      <span className="tabular-nums text-[#243247]">
                        {formatReportInr(reportData.indirectIncome?.total ?? reportData.summary?.indirectIncome ?? (typeof reportData.indirectIncome === "number" ? reportData.indirectIncome : 0))}
                      </span>
                    </div>
                    {Array.isArray(reportData.indirectIncome?.accounts) && reportData.indirectIncome.accounts.length > 0 && (
                      <div className="pl-3 mt-1.5 space-y-1 border-l border-[#DCE3EC]">
                        {reportData.indirectIncome.accounts.map((acc: any) => (
                          <div key={acc.id || acc.name} className="flex justify-between text-[12px] text-[#66758A]">
                            <span>{acc.name}</span>
                            <span className="tabular-nums">{formatReportInr(acc.amount || 0)}</span>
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
            <ReportSummaryCards
              metrics={[
                {
                  id: "bs-assets",
                  label: "Total Assets",
                  value: formatReportInr(totalAssets),
                  tone: "blue",
                  icon: <Layers className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "bs-liab",
                  label: "Total Liabilities & Equity",
                  value: formatReportInr(totalLiabilitiesAndEquity),
                  tone: "purple",
                  icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "bs-net",
                  label: "Net Profit / (Loss)",
                  value: formatReportInr(netIncomeTotal),
                  tone: netIncomeTotal >= 0 ? "green" : "rose",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "bs-diff",
                  label: "Books Status",
                  value: isBalanced ? "Balanced" : formatReportInr(differenceAmount),
                  subtext: isBalanced ? "Assets = Liabilities + Equity" : "Opening difference",
                  tone: isBalanced ? "green" : "amber",
                  icon: <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {!isBalanced && differenceAmount > 0.01 && (
              <div className="p-3 bg-[#FFF5E5] border border-[#E7D4B2] rounded-[9px] text-[#8A5A17] text-[12px] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#B47B27] shrink-0" />
                  <span>
                    <span className="font-medium">Unbalanced Books Notice:</span> There is an accounting difference of {formatReportInr(differenceAmount)} between Total Assets ({formatReportInr(totalAssets)}) and Total Liabilities &amp; Equity ({formatReportInr(totalLiabilitiesAndEquity)}). This difference originates from unbalanced opening balances in the General Ledger.
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DCE3EC] border border-[#CCD6E2] rounded-[9px] overflow-hidden bg-white shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
              {/* LIABILITIES COLUMN */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="bg-[#F1F4F8] px-4 py-2.5 border-b border-[#DCE3EC]">
                    <span className="text-[11px] font-medium text-[#43536A] uppercase tracking-wider">
                      LIABILITIES &amp; CAPITAL
                    </span>
                  </div>

                  <div className="divide-y divide-[#E0E6ED] text-[13px]">
                    {/* Capital */}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Capital &amp; Owner Equity</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(capitalTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            "/accounting/vouchers/new?type=JOURNAL&accountName=Proprietor+Capital+Account&narration=Owner+Capital+Investment"
                          )
                        }
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Current Liability */}
                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Current Liabilities</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(currentLiabilitiesTotal)}
                        </span>
                      </div>
                      <div className="pl-3 space-y-1.5 text-[#66758A] text-[12px]">
                        <div className="flex justify-between">
                          <span>Duties &amp; Taxes (Tax Payable)</span>
                          <span className="tabular-nums">
                            {formatReportInr(taxPayableTotal)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Accounts Payable (Sundry Creditors)</span>
                          <span className="tabular-nums">
                            {formatReportInr(creditorsTotal)}
                          </span>
                        </div>
                        {otherLiabilitiesTotal !== 0 && (
                          <div className="flex justify-between">
                            <span>Other Current Liabilities</span>
                            <span className="tabular-nums">
                              {formatReportInr(otherLiabilitiesTotal)}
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
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Loans */}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Loans &amp; Borrowings</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(loansTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            "/accounting/vouchers/new?type=RECEIPT&narration=Bank+or+Director+Loan+Received"
                          )
                        }
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Net Income */}
                    <div className="p-3.5 flex items-center justify-between font-medium text-[#243247] bg-[#F6F8FB]">
                      <span className="flex items-center gap-1.5">
                        <span>Net Profit / (Loss) for the Period</span>
                      </span>
                      <span
                        className={`tabular-nums font-medium ${netIncomeTotal >= 0 ? "text-[#243247]" : "text-[#C75B5B]"
                          }`}
                      >
                        {formatReportInr(netIncomeTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Total Liabilities & Equity Footer */}
                <div className="bg-[#FAFBFD] px-4 py-3 border-t border-[#DCE3EC] flex items-center justify-between font-medium text-[#243247] text-[13px]">
                  <span>Total Liabilities &amp; Equity</span>
                  <span className="tabular-nums">
                    {formatReportInr(totalLiabilitiesAndEquity)}
                  </span>
                </div>
              </div>

              {/* ASSETS COLUMN */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="bg-[#F1F4F8] px-4 py-2.5 border-b border-[#DCE3EC]">
                    <span className="text-[11px] font-medium text-[#43536A] uppercase tracking-wider">
                      ASSETS
                    </span>
                  </div>

                  <div className="divide-y divide-[#E0E6ED] text-[13px]">
                    {/* Current Assets */}
                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Current Assets</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(cashInHandTotal + bankTotal + debtorsTotal + taxReceivableTotal + inventoryInAssetsTotal)}
                        </span>
                      </div>

                      <div className="pl-3 space-y-1.5 text-[#66758A] text-[12px]">
                        <div className="flex justify-between">
                          <span>Cash In Hand</span>
                          <span className="tabular-nums">
                            {formatReportInr(Math.abs(cashInHandTotal))} {cashInHandTotal < 0 ? "Cr." : "Dr."}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Cash In Bank</span>
                          <span className="tabular-nums">
                            {formatReportInr(Math.abs(bankTotal))} {bankTotal < 0 ? "Cr." : "Dr."}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Accounts Receivables (Sundry Debtors)</span>
                          <span className="tabular-nums">
                            {formatReportInr(debtorsTotal)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duties &amp; Taxes (ITC Tax Receivable)</span>
                          <span className="tabular-nums">
                            {formatReportInr(taxReceivableTotal)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span title="In periodic inventory mode, physical stock valuation is maintained in Inventory/Stock module.">
                            Stock-in-hand (General Ledger Asset)
                          </span>
                          <span className="tabular-nums">
                            {formatReportInr(inventoryInAssetsTotal)}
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
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer block pt-0.5"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Fixed Assets */}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Fixed Assets</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(fixedAssetsTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            "/accounting/vouchers/new?type=PAYMENT&narration=Purchase+of+Fixed+Asset"
                          )
                        }
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Investments */}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Investments</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(investmentsTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            "/accounting/vouchers/new?type=PAYMENT&narration=Investment+Purchase"
                          )
                        }
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>

                    {/* Loans Advance */}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between font-medium text-[#243247]">
                        <span className="flex items-center gap-1.5">
                          <span>Loans &amp; Advances</span>
                          <span className="text-[#8A96A8] font-normal text-[11px]">i</span>
                        </span>
                        <span className="tabular-nums">
                          {formatReportInr(loanAdvancesTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            "/accounting/vouchers/new?type=PAYMENT&narration=Staff+Advance+or+Security+Deposit"
                          )
                        }
                        className="text-[12px] text-[#397DBB] hover:underline font-medium cursor-pointer"
                      >
                        + Add New Entry
                      </button>
                    </div>
                  </div>
                </div>

                {/* Total Assets Footer */}
                <div className="bg-[#FAFBFD] px-4 py-3 border-t border-[#DCE3EC] flex items-center justify-between font-medium text-[#243247] text-[13px]">
                  <span>Total Assets</span>
                  <span className="tabular-nums">
                    {formatReportInr(totalAssets)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          );
              })()
          ) : activeTab === "expense-category" ? (
          /* Expense Category Report */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ec-cats",
                  label: "Expense Categories",
                  value: reportData.summary?.totalCategories || 0,
                  tone: "blue",
                  icon: <Tag className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ec-total",
                  label: "Total Expenses",
                  value: formatReportInr(reportData.summary?.totalExpenseAmount),
                  tone: "rose",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawCategories = reportData.categories || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const categories = rawCategories.filter((c: any) => {
                if (!q) return true;
                const name = (c.categoryName || "").toLowerCase();
                const grp = (c.groupName || "").toLowerCase();
                return name.includes(q) || grp.includes(q);
              });

              const sortedCats = sortRowsWithConfig(categories, sortConfig, (c: any, key: string) => {
                switch (key) {
                  case "name":
                    return c.categoryName || "";
                  case "group":
                    return c.groupName || "";
                  case "vouchers":
                    return Number(c.voucherCount || 0);
                  case "total":
                    return Number(c.totalAmount || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedCats);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-26">
                      <table className="w-full min-w-[650px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Expense Category / Ledger" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Account Group" sortKey="group" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Voucher Entries" sortKey="vouchers" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Total Amount (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ કેટેગરી મળી નથી" : "No expense categories match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((c: any, idx: number) => (
                              <tr key={c.id || `exp-cat-${idx}`}>
                                <td className="font-medium text-[#243247]">{c.categoryName}</td>
                                <td className="text-[#66758A]">{c.groupName}</td>
                                <td className="text-right tabular-nums text-[#243247]">{c.voucherCount}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(c.totalAmount)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "hsn-sum-codes",
                  label: "Total HSN Codes",
                  value: reportData.summary?.totalHsns || 0,
                  tone: "blue",
                  icon: <Tag className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "hsn-sum-qty",
                  label: "Total Qty Sold",
                  value: reportData.summary?.totalQuantity || "0.00",
                  tone: "purple",
                  icon: <Package className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "hsn-sum-tax",
                  label: "Taxable Amount",
                  value: formatReportInr(reportData.summary?.totalTaxable),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "hsn-sum-val",
                  label: "Total Outward Value",
                  value: formatReportInr(reportData.summary?.totalValue),
                  tone: "blue",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawRecords = reportData.records || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const records = rawRecords.filter((h: any) => {
                if (!q) return true;
                const code = (h.hsnCode || "").toLowerCase();
                const desc = (h.description || "").toLowerCase();
                return code.includes(q) || desc.includes(q);
              });

              const sortedRecords = sortRowsWithConfig(records, sortConfig, (h: any, key: string) => {
                switch (key) {
                  case "code":
                    return h.hsnCode || "";
                  case "qty":
                    return Number(h.totalQuantity || 0);
                  case "taxable":
                    return Number(h.totalTaxable || 0);
                  case "total":
                    return Number(h.totalValue || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedRecords);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-27">
                      <table className="w-full min-w-[850px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="HSN / SAC Code" sortKey="code" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Description</th>
                            <th>UOM</th>
                            <SortableTh label="Total Qty" sortKey="qty" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Taxable (₹)" sortKey="taxable" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <th className="text-right">CGST (₹)</th>
                            <th className="text-right">SGST (₹)</th>
                            <th className="text-right">IGST (₹)</th>
                            <SortableTh label="Total Value (₹)" sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ HSN કોડ મળ્યા નથી" : "No HSN records match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((h: any, idx: number) => (
                              <tr key={h.hsnCode || `hsn-${idx}`}>
                                <td className="tabular-nums font-medium text-[#397DBB]">{h.hsnCode}</td>
                                <td className="font-medium text-[#243247]">{h.description}</td>
                                <td className="tabular-nums text-[#66758A]">{h.uom}</td>
                                <td className="text-right tabular-nums text-[#243247]">{h.totalQuantity}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(h.totalTaxable)}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(h.cgstAmount)}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(h.sgstAmount)}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(h.igstAmount)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(h.totalValue)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "rp-opening",
                  label: "Opening Balance",
                  value: `${formatReportInr(
                    Math.abs(
                      Number(
                        reportData.openingBalance?.amount ??
                          reportData.summary?.openingCashBankBalance ??
                          0
                      )
                    )
                  )} ${
                    String(
                      reportData.openingBalance?.type ??
                        reportData.summary?.openingCashBankType ??
                        "DR"
                    ).toUpperCase() === "CR"
                      ? "Cr."
                      : "Dr."
                  }`,
                  tone: "blue",
                  icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "rp-receipts",
                  label: "Total Receipts (Inflows)",
                  value: formatReportInr(reportData.summary?.totalReceipts),
                  tone: "green",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "rp-payments",
                  label: "Total Payments (Outflows)",
                  value: formatReportInr(reportData.summary?.totalPayments),
                  tone: "rose",
                  icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "rp-closing",
                  label: "Closing Balance",
                  value: `${formatReportInr(
                    Math.abs(
                      Number(
                        reportData.closingBalance?.amount ??
                          reportData.summary?.closingCashBankBalance ??
                          0
                      )
                    )
                  )} ${
                    String(
                      reportData.closingBalance?.type ??
                        reportData.summary?.closingCashBankType ??
                        "DR"
                    ).toUpperCase() === "CR"
                      ? "Cr."
                      : "Dr."
                  }`,
                  tone: "purple",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedItems = sortRowsWithConfig(items, sortConfig, (v: any, key: string) => {
                switch (key) {
                  case "voucherNumber":
                    return v.voucherNumber || "";
                  case "date":
                    return v.voucherDate || "";
                  case "type":
                    return v.voucherType || "";
                  case "party":
                    return v.partyOrAccountName || "";
                  case "amount":
                    return Number(v.totalAmount || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedItems);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-28">
                      <table className="w-full min-w-[800px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Voucher No" sortKey="voucherNumber" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Type" sortKey="type" sortConfig={sortConfig} onSort={handleSort} align="center" />
                            <SortableTh label="Party / Ledger Account" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Bank / Cash Ledger</th>
                            <th>Narration</th>
                            <SortableTh label="Amount (₹)" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ વાઉચર મળ્યા નથી" : "No receipt/payment vouchers match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((v: any, idx: number) => (
                              <tr key={v.id || v.voucherNumber || `vouch-${idx}`}>
                                <td className="tabular-nums font-medium text-[#397DBB] whitespace-nowrap">{v.voucherNumber}</td>
                                <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(v.voucherDate)}</td>
                                <td className="text-center">
                                  <ReportStatusBadge
                                    status={v.voucherType}
                                    tone={
                                      v.voucherType === "RECEIPT"
                                        ? "paid"
                                        : v.voucherType === "PAYMENT"
                                          ? "overdue"
                                          : "issued"
                                    }
                                  />
                                </td>
                                <td className="font-medium text-[#243247]">{v.partyOrAccountName}</td>
                                <td className="tabular-nums text-[#66758A]">{v.bankCashAccount}</td>
                                <td className="text-[#66758A] max-w-xs truncate">{formatPartyLedgerNarration(v) || "—"}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(v.totalAmount)}</td>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "tb-pdr",
                  label: "Period Debits",
                  value: formatReportInr(reportData.totals?.totalPeriodDebit),
                  tone: "blue",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "tb-pcr",
                  label: "Period Credits",
                  value: formatReportInr(reportData.totals?.totalPeriodCredit),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "tb-cdr",
                  label: "Closing Debit Total",
                  value: formatReportInr(reportData.totals?.totalClosingDebit),
                  tone: "purple",
                  icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "tb-ccr",
                  label: "Closing Credit Total",
                  value: formatReportInr(reportData.totals?.totalClosingCredit),
                  tone: "amber",
                  icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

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

              const sortedAccounts = sortRowsWithConfig(accounts, sortConfig, (a: any, key: string) => {
                switch (key) {
                  case "code":
                    return a.accountCode || "";
                  case "name":
                    return a.accountName || "";
                  case "group":
                    return a.groupName || "";
                  case "pdr":
                    return Number(a.periodDebit || 0);
                  case "pcr":
                    return Number(a.periodCredit || 0);
                  case "cdr":
                    return Number(a.closingDebit || 0);
                  case "ccr":
                    return Number(a.closingCredit || 0);
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedAccounts);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-29">
                      <table className="w-full min-w-[850px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Account Code" sortKey="code" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Ledger Account" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Group" sortKey="group" sortConfig={sortConfig} onSort={handleSort} />
                            <th className="text-center">Nature</th>
                            <SortableTh label="Period Debit (₹)" sortKey="pdr" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Period Credit (₹)" sortKey="pcr" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Closing Debit (₹)" sortKey="cdr" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Closing Credit (₹)" sortKey="ccr" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ ખાતા મળ્યા નથી" : "No ledger accounts match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((a: any, idx: number) => (
                              <tr key={a.accountCode || a.accountName || `acc-${idx}`}>
                                <td className="tabular-nums text-[#66758A]">{a.accountCode || "—"}</td>
                                <td className="font-medium text-[#243247]">{a.accountName}</td>
                                <td className="text-[#66758A]">{a.groupName}</td>
                                <td className="text-center">
                                  <ReportStatusBadge status={a.nature || "LEDGER"} tone="cancelled" />
                                </td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(a.periodDebit)}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(a.periodCredit)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(a.closingDebit)}</td>
                                <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(a.closingCredit)}</td>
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
          /* Daybook (Rojmel / Daily Register) */
          <div className="space-y-4">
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
                  if (filterTransactionType === "Journal" && !vType.includes("journal")) return false;
                  if (filterTransactionType === "Contra" && !vType.includes("contra")) return false;
                  if (filterTransactionType === "Credit Note" && !vType.includes("credit")) return false;
                  if (filterTransactionType === "Debit Note" && !vType.includes("debit")) return false;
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

              const sortedEntries = sortRowsWithConfig(filteredEntries, sortConfig, (e: any, key: string) => {
                const moneyIn = Number(e.credit) > 0 ? Number(e.credit) : (e.type === "JAMA" ? Number(e.totalAmount || 0) : 0);
                const moneyOut = Number(e.debit) > 0 ? Number(e.debit) : (e.type === "UDHAR" ? Number(e.totalAmount || 0) : 0);
                const totalAmt = Number(e.totalAmount || (moneyIn > 0 ? moneyIn : moneyOut));
                switch (key) {
                  case "date":
                    return e.date || reportData.date || "";
                  case "party":
                    return e.partyName || formatPartyLedgerNarration(e) || "";
                  case "voucherNumber":
                    return e.voucherNumber || "";
                  case "total":
                    return totalAmt;
                  case "in":
                    return moneyIn;
                  case "out":
                    return moneyOut;
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedEntries);

              return (
                <>
                  <ReportSummaryCards
                    metrics={[
                      {
                        id: "db-in",
                        label: "Total Money In",
                        value: formatReportInr(totalMoneyIn),
                        tone: "green",
                        icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                      },
                      {
                        id: "db-out",
                        label: "Total Money Out",
                        value: formatReportInr(totalMoneyOut),
                        tone: "rose",
                        icon: <CreditCard className="w-4 h-4" strokeWidth={1.8} />,
                      },
                      {
                        id: "db-net",
                        label: "Net Cash Flow",
                        value: formatReportInr(netAmount),
                        tone: netAmount >= 0 ? "blue" : "amber",
                        icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                      },
                      {
                        id: "db-closing",
                        label: "Closing Cash",
                        value: `${formatReportInr(Math.abs(Number(reportData.closingCashBalance || 0)))} ${
                          Number(reportData.closingCashBalance || 0) < 0 || reportData.closingCashType === "CR"
                            ? "Cr."
                            : "Dr."
                        }`,
                        tone: "purple",
                        icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                      },
                    ]}
                  />

                  <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                    <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                      <DraggableReportTable storageKey="main-reports-30">
                        <table className="w-full min-w-[850px] text-left border-collapse">
                          <thead>
                            <tr>
                              <SortableTh label={lang === "gu" ? "તારીખ" : "Date"} sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label={lang === "gu" ? "પાર્ટીનું નામ" : "Party Name"} sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                              <th>{lang === "gu" ? "વ્યવહાર પ્રકાર" : "Transaction Type"}</th>
                              <SortableTh label={lang === "gu" ? "વ્યવહાર નં." : "Transaction No."} sortKey="voucherNumber" sortConfig={sortConfig} onSort={handleSort} />
                              <SortableTh label={lang === "gu" ? "કુલ રકમ" : "Total Amount"} sortKey="total" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <SortableTh label={lang === "gu" ? "આવેલી રકમ" : "Money In"} sortKey="in" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <SortableTh label={lang === "gu" ? "ગયેલી રકમ" : "Money Out"} sortKey="out" sortConfig={sortConfig} onSort={handleSort} align="right" />
                              <th className="text-right">{lang === "gu" ? "બાકી રકમ" : "Balance Amount"}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedList.length === 0 ? (
                              <tr>
                                <td colSpan={8} className="py-8 text-center text-[#8A96A8]">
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
                                if ((vType.includes("SALES") || vType.includes("INVOICE")) && (e.invoiceId || e.sourceEntityId)) {
                                  targetLink = `/sales/invoices/${e.invoiceId || e.sourceEntityId}`;
                                } else if (vType.includes("PURCHASE") && (e.purchaseInvoiceId || e.sourceEntityId)) {
                                  targetLink = `/purchases/invoices/${e.purchaseInvoiceId || e.sourceEntityId}`;
                                } else if ((vType.includes("RECEIPT") || vType.includes("PAYMENT_IN")) && vId) {
                                  targetLink = `/sales/payment-in/${vId}`;
                                } else if ((vType.includes("PAYMENT_OUT") || vType.includes("PAYMENT")) && vId) {
                                  targetLink = `/purchases/payment-out/${vId}`;
                                } else if (e.voucherNumber) {
                                  targetLink = `/accounting/vouchers?search=${encodeURIComponent(e.voucherNumber)}`;
                                }

                                const rowBal = Number(e.balanceAmount ?? reportData.closingCashBalance ?? 0);
                                const rowBalType = e.balanceType
                                  ? e.balanceType === "CR" ? "Cr." : "Dr."
                                  : rowBal < 0 ? "Cr." : "Dr.";

                                return (
                                  <tr
                                    key={e.id || idx}
                                    onClick={() => targetLink && router.push(targetLink)}
                                    className={targetLink ? "cursor-pointer" : ""}
                                  >
                                    <td className="tabular-nums text-[#66758A] whitespace-nowrap">{formatReportShortDate(e.date || reportData.date)}</td>
                                    <td className="font-medium text-[#243247]">{party}</td>
                                    <td>
                                      <ReportStatusBadge
                                        status={e.voucherType || e.type || "Transaction"}
                                        tone={e.type === "JAMA" || moneyIn > 0 ? "paid" : e.type === "JOURNAL" ? "issued" : "overdue"}
                                      />
                                    </td>
                                    <td className="tabular-nums font-medium text-[#397DBB]">{e.voucherNumber || "—"}</td>
                                    <td className="text-right tabular-nums font-medium text-[#243247]">
                                      {formatReportInr(totalAmt)}
                                    </td>
                                    <td className="text-right tabular-nums text-[#27966A] font-medium">
                                      {moneyIn > 0 ? formatReportInr(moneyIn) : "—"}
                                    </td>
                                    <td className="text-right tabular-nums text-[#C75B5B] font-medium">
                                      {moneyOut > 0 ? formatReportInr(moneyOut) : "—"}
                                    </td>
                                    <td className="text-right tabular-nums text-[#66758A] whitespace-nowrap">
                                      {formatReportInr(Math.abs(rowBal))}{" "}
                                      <span className={`text-[10px] font-semibold ${rowBalType === "Cr." ? "text-[#C75B5B]" : "text-[#27966A]"}`}>
                                        {rowBalType}
                                      </span>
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
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "cf-open",
                  label: "Opening Cash & Bank",
                  value: `${formatReportInr(Math.abs(Number(reportData.openingCashAndBank || 0)))} ${
                    Number(reportData.openingCashAndBank || 0) < 0 ? "Cr." : "Dr."
                  }`,
                  tone: "blue",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "cf-op",
                  label: "Net Operating Cash",
                  value: formatReportInr(reportData.operatingActivities?.netOperatingCashFlow),
                  tone: "green",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "cf-inv",
                  label: "Net Investing & Financing",
                  value: formatReportInr(
                    Number(reportData.investingActivities?.netInvestingCashFlow || 0) +
                    Number(reportData.financingActivities?.netFinancingCashFlow || 0)
                  ),
                  tone: "amber",
                  icon: <RefreshCw className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "cf-close",
                  label: "Closing Cash & Bank",
                  value: `${formatReportInr(Math.abs(Number(reportData.closingCashAndBank || 0)))} ${
                    Number(reportData.closingCashAndBank || 0) < 0 ? "Cr." : "Dr."
                  }`,
                  tone: "purple",
                  icon: <Scale className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
              <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                <DraggableReportTable storageKey="main-reports-31">
                  <table className="w-full min-w-[650px] text-left border-collapse">
                    <thead>
                      <tr>
                        <th>Activity Classification</th>
                        <th>Particulars / Source</th>
                        <th className="text-right">Inflow / (Outflow) (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-[#F6F8FB] font-medium text-[#243247]">
                        <td colSpan={2}>1. CASH FLOW FROM OPERATING ACTIVITIES</td>
                        <td className="text-right tabular-nums">{formatReportInr(reportData.operatingActivities?.netOperatingCashFlow)}</td>
                      </tr>
                      <tr>
                        <td className="text-[#66758A] pl-6">Inflow</td>
                        <td className="text-[#243247]">Receipts from Customers &amp; Sales</td>
                        <td className="text-right tabular-nums text-[#27966A] font-medium">{formatReportInr(reportData.operatingActivities?.inflows?.totalInflows)}</td>
                      </tr>
                      <tr>
                        <td className="text-[#66758A] pl-6">Outflow</td>
                        <td className="text-[#243247]">Payments to Suppliers &amp; Operating Expenses</td>
                        <td className="text-right tabular-nums text-[#C75B5B] font-medium">({formatReportInr(reportData.operatingActivities?.outflows?.totalOutflows)})</td>
                      </tr>

                      <tr className="bg-[#F6F8FB] font-medium text-[#243247]">
                        <td colSpan={2}>2. CASH FLOW FROM INVESTING ACTIVITIES</td>
                        <td className="text-right tabular-nums">{formatReportInr(reportData.investingActivities?.netInvestingCashFlow)}</td>
                      </tr>

                      <tr className="bg-[#F6F8FB] font-medium text-[#243247]">
                        <td colSpan={2}>3. CASH FLOW FROM FINANCING ACTIVITIES</td>
                        <td className="text-right tabular-nums">{formatReportInr(reportData.financingActivities?.netFinancingCashFlow)}</td>
                      </tr>

                      <tr className="bg-[#FAFBFD] font-medium text-[#243247] border-t-2 border-[#CCD6E2]">
                        <td colSpan={2}>NET INCREASE / (DECREASE) IN CASH &amp; CASH EQUIVALENTS</td>
                        <td className="text-right tabular-nums text-[14px] text-[#243247]">{formatReportInr(reportData.netChangeInCashAndBank)}</td>
                      </tr>
                    </tbody>
                  </table>
                </DraggableReportTable>
              </div>
            </div>
          </div>
          ) : activeTab === "audit-trail" ? (
          /* Audit Trail */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "at-events",
                  label: "Total Security Audit Events",
                  value: reportData.summary?.totalLogs || 0,
                  tone: "blue",
                  icon: <ShieldAlert className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const rawLogs = reportData.logs || [];
              const q = (filterPartyQuery || "").trim().toLowerCase();
              const logs = rawLogs.filter((l: any) => {
                if (!q) return true;
                const u = (l.userName || "").toLowerCase();
                const act = (l.action || "").toLowerCase();
                const ent = (l.entityName || "").toLowerCase();
                const reference = (l.referenceLabel || "").toLowerCase();
                return u.includes(q) || act.includes(q) || ent.includes(q) || reference.includes(q);
              });

              const sortedLogs = sortRowsWithConfig(logs, sortConfig, (l: any, key: string) => {
                switch (key) {
                  case "timestamp":
                    return l.timestamp || "";
                  case "user":
                    return l.userName || "";
                  case "action":
                    return l.action || "";
                  case "entity":
                    return l.entityName || "";
                  default:
                    return "";
                }
              });

              const { paginatedList, safePage, totalEntries } = paginateList(sortedLogs);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="main-reports-32">
                      <table className="w-full min-w-[750px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Timestamp" sortKey="timestamp" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="User / Performed By" sortKey="user" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Action" sortKey="action" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Module / Entity" sortKey="entity" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Reference</th>
                            <th>Diff Summary</th>
                            <th className="text-right">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedList.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-[#8A96A8]">
                                {lang === "gu" ? "કોઈ ઓડિટ ઇવેન્ટ્સ મળ્યા નથી" : "No audit trail events match your search"}
                              </td>
                            </tr>
                          ) : (
                            paginatedList.map((l: any, idx: number) => {
                              const changesCount = l.changes?.length || 0;
                              const actionUpper = String(l.action || "").toUpperCase();
                              return (
                                <tr
                                  key={l.id || `audit-${idx}`}
                                  className="cursor-pointer"
                                  onClick={() => {
                                    setSelectedAuditLog(l);
                                    setIsAuditDrawerOpen(true);
                                  }}
                                >
                                  <td className="tabular-nums text-[#66758A] whitespace-nowrap">
                                    {new Date(l.timestamp).toLocaleString("en-IN")}
                                  </td>
                                  <td className="font-medium text-[#243247]">{l.userName || "System"}</td>
                                  <td>
                                    <ReportStatusBadge
                                      status={l.action || "EVENT"}
                                      tone={
                                        actionUpper.includes("DELETE")
                                          ? "overdue"
                                          : actionUpper.includes("CREATE")
                                            ? "paid"
                                            : "issued"
                                      }
                                    />
                                  </td>
                                  <td className="tabular-nums text-[#243247]">{l.entityName}</td>
                                  <td className="text-[#243247]">
                                    <div className="text-[12px] font-medium leading-5">
                                      {l.referenceLabel || `${l.entityName || "Record"} record`}
                                    </div>
                                    {l.referenceHint && (
                                      <div className="text-[11px] leading-4 text-[#7B8798]">{l.referenceHint}</div>
                                    )}
                                  </td>
                                  <td className="text-[#243247]">
                                    {changesCount > 0 ? (
                                      <span className="text-[12px] font-medium text-[#243247]">
                                        {changesCount} {changesCount === 1 ? "field changed" : "fields changed"}
                                      </span>
                                    ) : l.action?.includes("CREATE") ? (
                                      <span className="text-[12px] text-[#66758A]">Created</span>
                                    ) : l.action?.includes("DELETE") ? (
                                      <span className="text-[12px] text-[#66758A]">Deleted</span>
                                    ) : (
                                      <span className="text-[12px] text-[#8A96A8]">—</span>
                                    )}
                                  </td>
                                  <td className="text-right" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      onClick={() => {
                                        setSelectedAuditLog(l);
                                        setIsAuditDrawerOpen(true);
                                      }}
                                      className="px-2.5 py-1 text-[12px] font-medium text-[#43536A] bg-white border border-[#DCE3EC] rounded-[6px] hover:bg-[#F6F8FB] transition-colors cursor-pointer"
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
          /* GSTR-1 Return Preparation & Statutory Outward Supplies */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "gstr1-inv",
                  label: lang === "gu" ? "કુલ ઇનવોઇસ" : "Total Invoices",
                  value: reportData.summary?.totalInvoices ?? reportData.salesInvoices?.length ?? 0,
                  tone: "blue",
                  icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "gstr1-taxable",
                  label: lang === "gu" ? "કરપાત્ર કિંમત" : "Taxable Value",
                  value: formatReportInr(reportData.summary?.totalTaxable ?? reportData.totalTaxable ?? 0),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "gstr1-tax",
                  label: lang === "gu" ? "કુલ જીએસટી કર" : "Total GST Tax",
                  value: formatReportInr(reportData.summary?.totalTax ?? 0),
                  subtext: `C: ₹${Number(reportData.summary?.totalCgst ?? reportData.totalCgst ?? 0).toFixed(2)} | S: ₹${Number(reportData.summary?.totalSgst ?? reportData.totalSgst ?? 0).toFixed(2)} | I: ₹${Number(reportData.summary?.totalIgst ?? reportData.totalIgst ?? 0).toFixed(2)}`,
                  tone: "purple",
                  icon: <Percent className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "gstr1-turnover",
                  label: lang === "gu" ? "કુલ ટર્નઓવર" : "Gross Turnover",
                  value: formatReportInr(reportData.summary?.grossTurnover ?? reportData.grossTurnover ?? 0),
                  tone: "blue",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {/* 2. Subtabs Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCE3EC] pb-2.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setGstr1SubTab("sales");
                    setGstr1Page(1);
                  }}
                  className={`px-3.5 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${gstr1SubTab === "sales"
                      ? "bg-[#397DBB] text-white border-[#397DBB]"
                      : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                    }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{lang === "gu" ? "વેચાણ" : "Sales"}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${gstr1SubTab === "sales" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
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
                  className={`px-3.5 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${gstr1SubTab === "credit-notes"
                      ? "bg-[#397DBB] text-white border-[#397DBB]"
                      : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                    }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{lang === "gu" ? "વેચાણ પરત / ક્રેડિટ નોટ" : "Sales Return / Credit Note"}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${gstr1SubTab === "credit-notes" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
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
                  className={`px-3.5 py-1.5 text-[12px] font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer border ${gstr1SubTab === "debit-notes"
                      ? "bg-[#397DBB] text-white border-[#397DBB]"
                      : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                    }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{lang === "gu" ? "ખરીદ પરત / ડેબિટ નોટ" : "Purchase Return / Debit Note"}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${gstr1SubTab === "debit-notes" ? "bg-white/20 text-white" : "bg-[#F1F4F8] text-[#43536A]"
                    }`}>
                    {reportData.debitNotes?.length || 0}
                  </span>
                </button>
              </div>
            </div>

            {/* 3. Statutory Two-Tier Table with Paginated Slices */}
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
                const paginatedRows = isPrinting ? rows : rows.slice(startIdx, startIdx + gstr1PageSize);

                return (
                  <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full max-w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                    <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                      <DraggableReportTable storageKey="main-reports-33">
                        <table className="w-full min-w-[950px] text-left border-collapse">
                          <thead>
                            {/* Group Header Tier 1 */}
                            <tr>
                              <th colSpan={2} className="text-left">
                                {lang === "gu" ? "ગ્રાહક વિગતો" : "Customer Details"}
                              </th>
                              <th colSpan={2} className="text-center">
                                {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                              </th>
                              <th colSpan={8} className="text-center text-[#243247]">
                                {lang === "gu" ? "ઇનવોઇસ અને કર વિગતો" : "Invoice & Tax Details"}
                              </th>
                            </tr>
                            {/* Column Header Tier 2 */}
                            <tr>
                              <th className="min-w-[130px]">GSTIN</th>
                              <th className="min-w-[160px]">{lang === "gu" ? "ગ્રાહકનું નામ" : "Customer Name"}</th>
                              <th className="text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                              <th className="min-w-[120px]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "ઇનવોઇસ નંબર" : "Invoice Number"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "તારીખ" : "Invoice Date"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "કુલ રકમ (₹)" : "Invoice Value"}</th>
                              <th className="text-center tabular-nums">{lang === "gu" ? "કર દર (%)" : "Total Tax(%)"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                              <th className="text-right tabular-nums">CGST</th>
                              <th className="text-right tabular-nums">SGST / UTGST</th>
                              <th className="text-right tabular-nums">IGST</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedRows.map((r: any, idx: number) => {
                              const d = r.invoiceDate ? new Date(r.invoiceDate) : null;
                              const dateFormatted = d && !isNaN(d.getTime())
                                ? formatReportShortDate(r.invoiceDate)
                                : (r.invoiceDate || "—");

                              return (
                                <tr key={r.id || idx}>
                                  <td className="tabular-nums text-[#66758A]">
                                    {r.gstin ? (
                                      <span className="text-[#243247] font-medium">{r.gstin}</span>
                                    ) : (
                                      <span className="text-[#8A96A8]">—</span>
                                    )}
                                  </td>
                                  <td className="font-medium text-[#243247]">
                                    {r.customerName}
                                  </td>
                                  <td className="text-center tabular-nums text-[#66758A]">
                                    {r.stateCode || "—"}
                                  </td>
                                  <td className="text-[#66758A]">
                                    {r.stateName || "—"}
                                  </td>
                                  <td className="tabular-nums font-medium text-[#397DBB]">
                                    {r.invoiceNumber}
                                  </td>
                                  <td className="tabular-nums text-[#66758A] whitespace-nowrap">
                                    {dateFormatted}
                                  </td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {formatReportInr(r.invoiceValue)}
                                  </td>
                                  <td className="text-center tabular-nums text-[#66758A]">
                                    {r.taxRate}%
                                  </td>
                                  <td className="text-right tabular-nums text-[#243247]">
                                    {formatReportInr(r.taxableValue)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#66758A]">
                                    {formatReportInr(r.cgst)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#66758A]">
                                    {formatReportInr(r.sgst)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#66758A]">
                                    {formatReportInr(r.igst)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                          {/* Column Totals Footer */}
                          <tfoot>
                            <tr className="bg-[#FAFBFD] border-t border-[#DCE3EC] font-medium text-[#243247]">
                              <td colSpan={4}>
                                {lang === "gu" ? "કુલ વેચાણ સમરી" : "Total Outward Supplies"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                              </td>
                              <td colSpan={2} className="tabular-nums text-[#8A96A8]">—</td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalInvVal)}
                              </td>
                              <td className="text-center tabular-nums text-[#8A96A8]">—</td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalTaxable)}
                              </td>
                              <td className="text-right tabular-nums">
                                {formatReportInr(totalCgst)}
                              </td>
                              <td className="text-right tabular-nums">
                                {formatReportInr(totalSgst)}
                              </td>
                              <td className="text-right tabular-nums">
                                {formatReportInr(totalIgst)}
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
                const paginatedRows = isPrinting ? rows : rows.slice(startIdx, startIdx + gstr1PageSize);

                return (
                  <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full max-w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                    <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                      <DraggableReportTable storageKey="main-reports-34">
                        <table className="w-full min-w-[950px] text-left border-collapse">
                          <thead>
                            <tr>
                              <th colSpan={2} className="text-left">
                                {lang === "gu" ? "ગ્રાહક વિગતો" : "Customer Details"}
                              </th>
                              <th colSpan={2} className="text-center">
                                {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                              </th>
                              <th colSpan={8} className="text-center text-[#243247]">
                                {lang === "gu" ? "ક્રેડિટ નોટ વિગતો" : "Credit Note Details"}
                              </th>
                            </tr>
                            <tr>
                              <th className="min-w-[130px]">GSTIN</th>
                              <th className="min-w-[160px]">{lang === "gu" ? "ગ્રાહકનું નામ" : "Customer Name"}</th>
                              <th className="text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                              <th className="min-w-[120px]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "ક્રેડિટ નોટ #" : "Credit Note #"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "તારીખ" : "Date"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "મૂળ બિલ #" : "Orig Invoice #"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "નોટ વેલ્યુ (₹)" : "Note Value"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                              <th className="text-right tabular-nums">CGST</th>
                              <th className="text-right tabular-nums">SGST</th>
                              <th className="text-right tabular-nums">IGST</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedRows.map((r: any, idx: number) => {
                              const d = r.noteDate ? new Date(r.noteDate) : null;
                              const dateFormatted = d && !isNaN(d.getTime())
                                ? formatReportShortDate(r.noteDate)
                                : (r.noteDate || "—");

                              return (
                                <tr key={r.id || idx}>
                                  <td className="tabular-nums text-[#66758A] font-medium">{r.gstin || "—"}</td>
                                  <td className="font-medium text-[#243247]">{r.customerName}</td>
                                  <td className="text-center tabular-nums text-[#66758A]">{r.stateCode || "—"}</td>
                                  <td className="text-[#66758A]">{r.stateName || "—"}</td>
                                  <td className="tabular-nums font-medium text-[#397DBB]">{r.noteNumber}</td>
                                  <td className="tabular-nums text-[#66758A] whitespace-nowrap">{dateFormatted}</td>
                                  <td className="tabular-nums text-[#66758A]">{r.originalInvoiceNumber || "—"}</td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {formatReportInr(r.noteValue)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#243247]">
                                    {formatReportInr(r.taxableValue)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.cgst)}</td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.sgst)}</td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.igst)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot>
                            <tr className="bg-[#FAFBFD] border-t border-[#DCE3EC] font-medium text-[#243247]">
                              <td colSpan={4}>
                                {lang === "gu" ? "કુલ ક્રેડિટ નોટ્સ સમરી" : "Total Credit Notes"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                              </td>
                              <td colSpan={3} className="tabular-nums text-[#8A96A8]">—</td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalVal)}
                              </td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalTaxable)}
                              </td>
                              <td className="text-right tabular-nums">{formatReportInr(totalCgst)}</td>
                              <td className="text-right tabular-nums">{formatReportInr(totalSgst)}</td>
                              <td className="text-right tabular-nums">{formatReportInr(totalIgst)}</td>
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
                const paginatedRows = isPrinting ? rows : rows.slice(startIdx, startIdx + gstr1PageSize);

                return (
                  <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full max-w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                    <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                      <DraggableReportTable storageKey="main-reports-35">
                        <table className="w-full min-w-[950px] text-left border-collapse">
                          <thead>
                            <tr>
                              <th colSpan={2} className="text-left">
                                {lang === "gu" ? "વેપારી વિગતો" : "Supplier Details"}
                              </th>
                              <th colSpan={2} className="text-center">
                                {lang === "gu" ? "સપ્લાયનું સ્થળ" : "Place of Supply"}
                              </th>
                              <th colSpan={8} className="text-center text-[#243247]">
                                {lang === "gu" ? "ડેબિટ નોટ વિગતો" : "Debit Note Details"}
                              </th>
                            </tr>
                            <tr>
                              <th className="min-w-[130px]">GSTIN</th>
                              <th className="min-w-[160px]">{lang === "gu" ? "વેપારીનું નામ" : "Supplier Name"}</th>
                              <th className="text-center w-[70px]">{lang === "gu" ? "સ્ટેટ કોડ" : "State Code"}</th>
                              <th className="min-w-[120px]">{lang === "gu" ? "રાજ્યનું નામ" : "State Name"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "ડેબિટ નોટ #" : "Debit Note #"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "તારીખ" : "Date"}</th>
                              <th className="tabular-nums">{lang === "gu" ? "મૂળ બિલ #" : "Orig Bill #"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "નોટ વેલ્યુ (₹)" : "Note Value"}</th>
                              <th className="text-right tabular-nums">{lang === "gu" ? "કરપાત્ર (₹)" : "Taxable Value"}</th>
                              <th className="text-right tabular-nums">CGST</th>
                              <th className="text-right tabular-nums">SGST</th>
                              <th className="text-right tabular-nums">IGST</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedRows.map((r: any, idx: number) => {
                              const d = r.noteDate ? new Date(r.noteDate) : null;
                              const dateFormatted = d && !isNaN(d.getTime())
                                ? formatReportShortDate(r.noteDate)
                                : (r.noteDate || "—");

                              return (
                                <tr key={r.id || idx}>
                                  <td className="tabular-nums text-[#66758A] font-medium">{r.gstin || "—"}</td>
                                  <td className="font-medium text-[#243247]">{r.supplierName || r.customerName}</td>
                                  <td className="text-center tabular-nums text-[#66758A]">{r.stateCode || "—"}</td>
                                  <td className="text-[#66758A]">{r.stateName || "—"}</td>
                                  <td className="tabular-nums font-medium text-[#397DBB]">{r.noteNumber}</td>
                                  <td className="tabular-nums text-[#66758A] whitespace-nowrap">{dateFormatted}</td>
                                  <td className="tabular-nums text-[#66758A]">{r.originalInvoiceNumber || "—"}</td>
                                  <td className="text-right tabular-nums font-medium text-[#243247]">
                                    {formatReportInr(r.noteValue)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#243247]">
                                    {formatReportInr(r.taxableValue)}
                                  </td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.cgst)}</td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.sgst)}</td>
                                  <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.igst)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot>
                            <tr className="bg-[#FAFBFD] border-t border-[#DCE3EC] font-medium text-[#243247]">
                              <td colSpan={4}>
                                {lang === "gu" ? "કુલ ડેબિટ નોટ્સ સમરી" : "Total Debit Notes"} ({totalEntries} {lang === "gu" ? "રેકોર્ડ" : "records"})
                              </td>
                              <td colSpan={3} className="tabular-nums text-[#8A96A8]">—</td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalVal)}
                              </td>
                              <td className="text-right tabular-nums text-[#243247]">
                                {formatReportInr(totalTaxable)}
                              </td>
                              <td className="text-right tabular-nums">{formatReportInr(totalCgst)}</td>
                              <td className="text-right tabular-nums">{formatReportInr(totalSgst)}</td>
                              <td className="text-right tabular-nums">{formatReportInr(totalIgst)}</td>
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

            {/* 4. Statutory Verification Notice */}
            <div className="p-3.5 bg-[#EDF3FC] border border-[#DCE3EC] rounded-[9px] text-[12px] text-[#43536A] flex items-start sm:items-center gap-2.5">
              <Info className="w-4 h-4 text-[#397DBB] shrink-0 mt-0.5 sm:mt-0" />
              <p className="leading-relaxed">
                {lang === "gu"
                  ? "IRP/પોર્ટલ પર પુશ થયેલ ઇનવોઇસ સરકારી જીએસટી પોર્ટલ પર આપમેળે દેખાશે. તેમ છતાં, કોઈપણ ક્ષતિ નિવારવા માટે ફાઇલિંગ વખતે કરદાતાએ તમામ ડેટાની યોગ્ય ચકાસણી કરવી જોઈએ."
                  : "Invoices pushed to IRP/portal will be auto-populated on govt GST portal. However, the taxpayer should still verify all the data in this report at the time of filing to avoid any errors."}
              </p>
            </div>
          </div>
          ) : activeTab === "gstr-3b" ? (
          /* GSTR-3B Statutory Summary */
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "g3b-status",
                  label: "Filing Status",
                  value: reportData.filingStatus || "AUTO_COMPUTED",
                  tone: "blue",
                  icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "g3b-taxable",
                  label: "Taxable Outward Supplies",
                  value: formatReportInr(reportData.table3_1_outwardSupplies?.taxableAmount),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "g3b-tax",
                  label: "Total Outward Tax",
                  value: formatReportInr(
                    Number(reportData.table3_1_outwardSupplies?.cgst || 0) +
                    Number(reportData.table3_1_outwardSupplies?.sgst || 0) +
                    Number(reportData.table3_1_outwardSupplies?.igst || 0)
                  ),
                  tone: "purple",
                  icon: <Percent className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
              <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                <DraggableReportTable storageKey="main-reports-36">
                  <table className="w-full min-w-[700px] text-left border-collapse">
                    <thead>
                      <tr>
                        <th>Table Schedule</th>
                        <th className="text-right">Taxable Value (₹)</th>
                        <th className="text-right">IGST (₹)</th>
                        <th className="text-right">CGST (₹)</th>
                        <th className="text-right">SGST (₹)</th>
                        <th className="text-right">Cess (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="font-medium text-[#243247]">3.1 (a) Outward Taxable Supplies</td>
                        <td className="text-right tabular-nums font-medium text-[#243247]">{formatReportInr(reportData.table3_1_outwardSupplies?.taxableAmount)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table3_1_outwardSupplies?.igst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table3_1_outwardSupplies?.cgst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table3_1_outwardSupplies?.sgst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table3_1_outwardSupplies?.cess)}</td>
                      </tr>
                      <tr>
                        <td className="font-medium text-[#243247]">4 (A) (5) All Other Eligible ITC</td>
                        <td className="text-right tabular-nums text-[#8A96A8]">—</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table4_eligibleItc?.allOtherItc?.igst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table4_eligibleItc?.allOtherItc?.cgst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table4_eligibleItc?.allOtherItc?.sgst)}</td>
                        <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(reportData.table4_eligibleItc?.allOtherItc?.cess)}</td>
                      </tr>
                    </tbody>
                  </table>
                </DraggableReportTable>
              </div>
            </div>
          </div>
          ) : (
          /* Generic Table for any remaining report */
          <div className="space-y-4">
            <div className="p-4 bg-white border border-[#DCE3EC] rounded-[10px] flex items-center justify-between shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
              <div>
                <h3 className="text-[15px] font-medium text-[#243247]">{currentTabMeta.label}</h3>
                <p className="text-[12px] text-[#66758A] mt-0.5">Authoritative financial records for {formatReportShortDate(startDate)} to {formatReportShortDate(endDate)}</p>
              </div>
              <ReportStatusBadge status="Statutory Compliant" tone="paid" />
            </div>

            <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
              <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                <DraggableReportTable storageKey="main-reports-37">
                  <table className="w-full min-w-[600px] text-left border-collapse">
                    <thead>
                      <tr>
                        <th>Field / Record</th>
                        <th className="text-right">Debit (Dr) / Value</th>
                        <th className="text-right">Credit (Cr) / Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(reportData.summary || reportData.totals || reportData)
                        .filter(([k]) => typeof reportData[k] !== "object")
                        .map(([key, value]: any) => (
                          <tr key={key}>
                            <td className="font-medium text-[#243247] capitalize">{key.replace(/([A-Z])/g, " $1")}</td>
                            <td className="text-right tabular-nums text-[#8A96A8]">—</td>
                            <td className="text-right tabular-nums font-medium text-[#243247]">
                              {typeof value === "number" ? formatReportInr(value) : String(value)}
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
    </UniversalReportLayout>
  )
}

{/* CA Sharing Modal */ }
{
  isCaModalOpen && (
    <CaSharingModal
      isOpen={isCaModalOpen}
      onClose={() => setIsCaModalOpen(false)}
      lang={lang}
      companyName={currentCompany?.tradeName || currentCompany?.legalName || "My Business"}
      reportName={currentTabMeta.label}
      onSendReportEmail={async (to, caName) => {
        const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
        const isSalesReg = activeTab === "sales-register" || activeTab === "sales-summary";
        const rawRows = isSalesReg
          ? filterSalesRegisterInvoices(reportData?.items || reportData?.invoices || [], {
              query: filterPartyQuery,
              status: filterInvoiceStatus,
              invoiceType: filterInvoiceType,
              staff: filterStaff,
              isStaffSummary: activeTab === "sales-summary",
            })
          : reportData?.transactions || reportData?.entries || reportData?.items || reportData?.invoices || reportData?.parties || [];
        const rows = isSalesReg ? buildSalesRegisterSpreadsheetRows(rawRows) : rawRows;
        const result = await sendAppEmail({
          to, category: "report", companyName,
          subject: `${currentTabMeta.label} — ${companyName}`,
          heading: currentTabMeta.label,
          intro: `${companyName} has shared the attached ${currentTabMeta.label} with ${caName || "your CA"}.`,
          details: [{ label: "Report", value: currentTabMeta.label }, { label: "Period", value: `${startDate} to ${endDate}` }],
          note: "The complete Excel report is attached.",
          text: `Attached: ${currentTabMeta.label} Excel report.`,
          attachments: [buildSpreadsheetAttachment({ filename: `${currentTabMeta.label}-${startDate}-to-${endDate}`, sheetName: currentTabMeta.label, rows: Array.isArray(rows) ? rows : [rows] })],
        });
        if (!result.delivered) throw new Error(result.message || "Email delivery was not confirmed.");
      }}
    />
  )
}

{/* Email Excel Modal */ }
{
  isEmailModalOpen && (
    <EmailExcelModal
      isOpen={isEmailModalOpen}
      onClose={() => setIsEmailModalOpen(false)}
      reportName={currentTabMeta.label}
      lang={lang}
      onSendEmail={async (email, notes) => {
        const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
        const isSalesReg = activeTab === "sales-register" || activeTab === "sales-summary";
        const rawReportRows = isSalesReg
          ? filterSalesRegisterInvoices(reportData?.items || reportData?.invoices || [], {
              query: filterPartyQuery,
              status: filterInvoiceStatus,
              invoiceType: filterInvoiceType,
              staff: filterStaff,
              isStaffSummary: activeTab === "sales-summary",
            })
          : reportData?.transactions || reportData?.entries || reportData?.items ||
            reportData?.invoices || reportData?.parties || reportData?.balances || [];
        const reportRows = isSalesReg ? buildSalesRegisterSpreadsheetRows(rawReportRows) : rawReportRows;
        const result = await sendAppEmail({
          to: email,
          category: "report",
          companyName,
          subject: `${currentTabMeta.label} (${startDate} to ${endDate}) — ${companyName}`,
          heading: currentTabMeta.label,
          intro: notes?.trim() || `${companyName} has shared the ${currentTabMeta.label} report with you.`,
          details: [
            { label: "Report", value: currentTabMeta.label },
            { label: "Period", value: `${startDate} to ${endDate}` },
            { label: "Business", value: companyName },
          ],
          note: "The complete Excel report is attached to this email.",
          text: `Please find attached the ${currentTabMeta.label} Excel report from ${companyName}.`,
          attachments: [buildSpreadsheetAttachment({
            filename: `${currentTabMeta.label}-${startDate}-to-${endDate}`,
            sheetName: currentTabMeta.label,
            rows: Array.isArray(reportRows) ? reportRows : [reportRows],
          })],
        });
        if (result && result.delivered === false) {
          throw new Error(result.message || "Email was not delivered. Configure SMTP on the server.");
        }
      }}
    />
  )
}

{/* Floating Keyboard Navigation Toast */ }
{
  navToast && (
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
  )
}
    </div >
  );
}
