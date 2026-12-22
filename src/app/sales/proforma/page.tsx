"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/auth-context";
import { apiClient, extractList } from "../../../lib/api-client";
import { Modal } from "../../../components/ui/modal";
import { ExportDropdown } from "../../../components/ui/export-dropdown";
import { ExportColumn } from "../../../lib/export/export-types";
import { QuickSettingsModal, DEFAULT_QUICK_SETTINGS, QuickSettingsConfig } from "@/components/invoice/quick-settings-modal";
import { ShortcutsModal } from "@/components/invoice/shortcuts-modal";
import { ScorecardRibbon, ScorecardSegment } from "@/components/design-system/scorecard-ribbon";
import { formatInr } from "@/components/design-system/tokens";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { CustomSelect } from "@/components/ui/dropdown-system";
import { Phone, X, Ban, ShieldAlert } from "lucide-react";
import { formatDate } from "@/lib/date-utils";

interface ProformaInvoiceItem {
  id: string;
  itemId?: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  totalAmount: number;
  item?: { id: string; name: string };
}

interface ProformaInvoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  status: "DRAFT" | "UNPAID" | "PARTIALLY_PAID" | "PAID" | "CANCELLED" | "CLOSED";
  category: "PROFORMA_INVOICE" | "TAX_INVOICE";
  partyId?: string;
  partyName?: string;
  party?: { id: string; name: string; gstin?: string; phone?: string };
  totalAmount: number;
  grandTotal?: number;
  items?: ProformaInvoiceItem[];
  notes?: string;
}

type DateRangePreset =
  | "LAST_365_DAYS"
  | "TODAY"
  | "YESTERDAY"
  | "THIS_WEEK"
  | "THIS_MONTH"
  | "LAST_30_DAYS"
  | "CURRENT_FY"
  | "PREVIOUS_FY"
  | "ALL";

const DATE_PRESET_LABELS: Record<DateRangePreset, string> = {
  LAST_365_DAYS: "Last 365 Days",
  TODAY: "Today",
  YESTERDAY: "Yesterday",
  THIS_WEEK: "This Week",
  THIS_MONTH: "This Month",
  LAST_30_DAYS: "Last 30 Days",
  CURRENT_FY: "Current FY",
  PREVIOUS_FY: "Previous FY",
  ALL: "All Time",
};

export default function ProformaInvoiceListingPage() {
  const router = useRouter();
  const { lang, tenantContext, currentCompany, hasPermission } = useAuth();

  const [invoices, setInvoices] = useState<ProformaInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRangePreset, setDateRangePreset] = useState<DateRangePreset>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "OPEN" | "CLOSED" | "CANCELLED">("ALL");

  // Actions dropdown
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Modals
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [convertMenuAnchor, setConvertMenuAnchor] = useState<{
    inv: ProformaInvoice;
    top: number;
    right: number;
  } | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<ProformaInvoice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<ProformaInvoice | null>(null);

  // Settings & Shortcuts
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [quickSettings, setQuickSettings] = useState<QuickSettingsConfig>(DEFAULT_QUICK_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Keyboard shortcut F2: New Proforma Invoice
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        router.push("/sales/proforma/create");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  // Click outside listener for action menus
  useEffect(() => {
    function handleClickOutside() {
      setActiveActionMenuId(null);
    }
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res: any = await apiClient.get("/invoices/sales", {
        category: "PROFORMA_INVOICE",
        limit: 150,
      });
      const list = extractList<ProformaInvoice>(res);
      setInvoices(list);
    } catch (err: any) {
      setError(err.message || "Failed to load proforma invoices.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchInvoices();
    }
  }, [tenantContext.companyId, fetchInvoices]);

  // KPI Calculations
  const kpis = useMemo(() => {
    let totalValue = 0;
    let openCount = 0;
    let openValue = 0;
    let closedCount = 0;
    let closedValue = 0;
    let cancelledCount = 0;

    invoices.forEach((inv) => {
      const amt = Number(inv.grandTotal !== undefined ? inv.grandTotal : inv.totalAmount || 0);
      totalValue += amt;

      const isClosed = inv.status === "CLOSED" || inv.status === "PAID" || inv.category === "TAX_INVOICE";
      if (inv.status === "CANCELLED") {
        cancelledCount += 1;
      } else if (isClosed) {
        closedCount += 1;
        closedValue += amt;
      } else {
        openCount += 1;
        openValue += amt;
      }
    });

    return {
      totalCount: invoices.length,
      totalValue,
      openCount,
      openValue,
      closedCount,
      closedValue,
      cancelledCount,
    };
  }, [invoices]);

  // Filtered List
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const isClosed = inv.status === "CLOSED" || inv.status === "PAID" || inv.category === "TAX_INVOICE";

      // Status filter
      if (statusFilter === "OPEN" && (isClosed || inv.status === "CANCELLED")) return false;
      if (statusFilter === "CLOSED" && !isClosed) return false;
      if (statusFilter === "CANCELLED" && inv.status !== "CANCELLED") return false;

      // Date filter
      if (dateRangePreset === "THIS_MONTH") {
        const curMonth = new Date().toISOString().substring(0, 7);
        if (!inv.invoiceDate?.startsWith(curMonth)) return false;
      }

      // Search
      if (searchQuery.trim()) {
        const s = searchQuery.toLowerCase();
        const matchesNo = inv.invoiceNumber?.toLowerCase().includes(s);
        const matchesParty = (inv.party?.name || inv.partyName || "").toLowerCase().includes(s);
        const matchesPhone = inv.party?.phone?.includes(s);
        const matchesGstin = inv.party?.gstin?.toLowerCase().includes(s);
        if (!matchesNo && !matchesParty && !matchesPhone && !matchesGstin) return false;
      }

      return true;
    });
  }, [invoices, statusFilter, dateRangePreset, searchQuery]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateRangePreset, searchQuery]);

  const totalInvoices = filteredInvoices.length;
  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  // Scorecard segments for ribbon
  const scorecardSegments: ScorecardSegment[] = [
    {
      id: "all",
      label: "Total Proforma Recorded",
      labelGujarati: "કુલ પ્રોફોર્મા બિલ",
      value: kpis.totalValue,
      isCurrency: true,
      subtext: `${invoices.length} Proforma Invoices`,
      subtextGujarati: `${invoices.length} પ્રોફોર્મા બિલ`,
      badge: DATE_PRESET_LABELS[dateRangePreset],
      variant: "primary",
      isActive: statusFilter === "ALL",
      onClick: () => setStatusFilter("ALL"),
    },
    {
      id: "closed",
      label: "Converted to Tax Invoices",
      labelGujarati: "પાકા બિલમાં બદલાયેલ",
      value: kpis.closedValue,
      isCurrency: true,
      subtext: `${kpis.closedCount} Invoices Finalized`,
      subtextGujarati: `${kpis.closedCount} પાકા બિલ બનેલ`,
      variant: "success",
      isActive: statusFilter === "CLOSED",
      onClick: () => setStatusFilter("CLOSED"),
    },
    {
      id: "open",
      label: "Open / Pending Proforma",
      labelGujarati: "બાકી પ્રોફોર્મા બિલ",
      value: kpis.openValue,
      isCurrency: true,
      subtext: `${kpis.openCount} Awaiting Finalization`,
      subtextGujarati: `${kpis.openCount} પેન્ડિંગ બિલ`,
      variant: "warning",
      isActive: statusFilter === "OPEN",
      onClick: () => setStatusFilter("OPEN"),
    },
    {
      id: "cancelled",
      label: "Cancelled / Void",
      labelGujarati: "રદ થયેલ પ્રોફોર્મા",
      value: kpis.cancelledCount,
      isCurrency: false,
      subtext: "Voided Proforma",
      subtextGujarati: "રદ થયેલ",
      variant: "neutral",
      isActive: statusFilter === "CANCELLED",
      onClick: () => setStatusFilter("CANCELLED"),
    },
  ];

  // Convert to Tax Invoice handler
  const handleConvertToTaxInvoice = async (inv: ProformaInvoice) => {
    setActiveActionMenuId(null);
    try {
      const res: any = await apiClient.post(
        `/invoices/sales/${inv.id}/issue`,
        { allowNegativeStock: true },
        undefined,
        `issue_proforma_${Date.now()}`,
      );
      setToastMessage(`Proforma #${inv.invoiceNumber} successfully converted to Tax Invoice #${res?.invoiceNumber || ""}!`);
      setTimeout(() => setToastMessage(null), 5000);
      await fetchInvoices();
    } catch (err: any) {
      setToastMessage(err.message || "Failed to convert proforma invoice.");
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  // Cancel Submit
  const handleCancelSubmit = async () => {
    if (!selectedInvoice) return;
    try {
      await apiClient.post(`/invoices/sales/${selectedInvoice.id}/cancel`, {
        cancellationReason: cancelReason || "Customer cancelled proforma",
      });
      setIsCancelModalOpen(false);
      setSelectedInvoice(null);
      setCancelReason("");
      setToastMessage("Proforma invoice cancelled.");
      setTimeout(() => setToastMessage(null), 3000);
      await fetchInvoices();
    } catch (err: any) {
      alert(err.message || "Failed to cancel proforma invoice.");
    }
  };

  // Delete Invoice
  const handleDeleteInvoice = async () => {
    if (!invoiceToDelete) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/invoices/sales/${invoiceToDelete.id}`);
      setInvoiceToDelete(null);
      setToastMessage("Proforma invoice deleted successfully.");
      setTimeout(() => setToastMessage(null), 3000);
      await fetchInvoices();
    } catch (err: any) {
      alert(err.message || "Failed to delete proforma invoice.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Export Columns definition
  const exportColumns: ExportColumn[] = [
    { key: "invoiceDate", header: "Date", width: 12 },
    { key: "invoiceNumber", header: "Proforma #", width: 15 },
    { key: "partyName", header: "Customer", width: 25 },
    { key: "amount", header: "Amount", width: 15, align: "right" },
    { key: "status", header: "Status", width: 15 },
  ];

  const exportData = useMemo(() => {
    return filteredInvoices.map((inv) => ({
      invoiceDate: inv.invoiceDate ? formatDate(inv.invoiceDate) : "",
      invoiceNumber: inv.invoiceNumber,
      partyName: inv.party?.name || inv.partyName || "Cash Customer",
      amount: formatInr(inv.grandTotal !== undefined ? inv.grandTotal : inv.totalAmount || 0),
      status: inv.status,
    }));
  }, [filteredInvoices]);

  if (!hasPermission("proforma_invoices", "view")) {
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
    <div className="space-y-4 max-w-7xl mx-auto min-w-0 pb-16 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl animate-in slide-in-from-bottom-2 duration-150 border border-slate-800">
          <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP UNIFIED COMMAND STRIP */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:px-6 sm:py-3.5 rounded-2xl border border-[#E2E8E5] shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="typo-badge font-semibold uppercase tracking-widest text-[#1677E8]">
              {lang === "gu" ? "વેચાણ અને પ્રોફોર્મા" : "SALES & PROFORMA"}
            </span>
            <span className="text-slate-300">•</span>
            <span className="typo-badge font-semibold text-slate-500 typo-tabular">
              {filteredInvoices.length} {lang === "gu" ? "પ્રોફોર્મા બિલ" : "Proforma Invoices"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="typo-page-title text-[#182230]">
              {lang === "gu" ? "પ્રોફોર્મા ઇનવોઇસ રજિસ્ટર" : "Proforma Invoices"}
            </h1>
            <button
              type="button"
              onClick={fetchInvoices}
              title="Refresh Proforma Invoices"
              className="p-1 text-slate-400 hover:text-[#0F172A] rounded-md transition-colors"
            >
              <svg className={`w-4 h-4 ${isLoading ? "animate-spin text-[#1677E8]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ExportDropdown
            columns={exportColumns}
            data={exportData}
            metadata={{
              title: "Proforma Invoices Register",
              fileName: "proforma_invoices_register",
              companyName: currentCompany?.tradeName || currentCompany?.legalName || "My Business",
              filterDescription: DATE_PRESET_LABELS[dateRangePreset],
              totalCount: filteredInvoices.length,
            }}
            lang={lang}
            themeColor="purple"
            buttonVariant="compact"
          />

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white typo-btn-secondary text-[#182230] hover:bg-[#F8FAFC] hover:border-[#93C5FD] transition-colors shadow-2xs cursor-pointer"
            title="Print Register"
          >
            <svg className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Print</span>
          </button>

          {hasPermission("proforma_invoices", "create") && (
            <Link
              href="/sales/proforma/create"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-[#1677E8] hover:bg-[#1268D3] text-white typo-btn-primary shadow-md shadow-[#0F172A]/20 hover:shadow-lg hover:shadow-[#0F172A]/30 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>{lang === "gu" ? " નવું પ્રોફોર્મા બિલ" : " Create Proforma"}</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. SCORECARD RIBBON */}
      <ScorecardRibbon segments={scorecardSegments} lang={lang} />

      {/* 3. CONTROLS BAR: SEARCH, DATE SELECTOR & STATUS SEGMENTS */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 bg-white p-3 rounded-2xl border border-[#E2E8E5] shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
          {/* Omni Search Box */}
          <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
            <span className="absolute left-3 top-2.5 text-slate-400">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "gu" ? "શોધો: પ્રોફોર્મા નં, ગ્રાહક..." : "Search proforma #, customer..."}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F6F7F1] py-2 pl-9 pr-8 text-[13px] text-[#182230] placeholder-slate-400 focus:bg-white focus:border-[#1677E8] focus:ring-1 focus:ring-[#1677E8] focus:outline-none transition-colors h-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Date Range Selector */}
          <CustomSelect
            value={dateRangePreset}
            onChange={(val) => setDateRangePreset(val as DateRangePreset)}
            options={Object.entries(DATE_PRESET_LABELS).map(([key, label]) => ({
              value: key,
              label,
            }))}
            fullWidth={false}
            className="w-full sm:w-44 shrink-0"
          />
        </div>

        {/* Status segment pills switcher */}
        <div className="flex items-center gap-1 bg-[#F6F7F1] p-1 rounded-xl border border-[#E2E8E5] self-start lg:self-auto shrink-0">
          {(
            [
              { key: "ALL", label: "All" },
              { key: "OPEN", label: "Open" },
              { key: "CLOSED", label: "Converted" },
              { key: "CANCELLED", label: "Void" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-white text-[#0F172A] shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between shadow-2xs">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* 4. ENTERPRISE DATA GRID */}
      <div className="overflow-visible rounded-2xl border border-[#E2E8E5] bg-white shadow-xs">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="min-w-full text-left text-xs border-collapse">
            <thead className="bg-[#F8FAF9] border-b border-[#E2E8E5] text-[#5A6B66] typo-table-th uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Date & Validity</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Proforma #</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Customer / Party</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Amount</th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">Status</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center typo-card-desc text-[#5A6B66]">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#1677E8] border-t-transparent" />
                      <span>{lang === "gu" ? "લોડ થઈ રહ્યું છે..." : "Loading proforma invoices..."}</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-20 text-center text-[#5A6B66]">
                    <div className="flex flex-col items-center justify-center max-w-md mx-auto">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F172A] mb-3 shadow-inner">
                        <svg className="w-7 h-7 text-[#1677E8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="typo-empty-heading text-[#1A2E2B]">
                        {lang === "gu" ? "કોઈ પ્રોફોર્મા બિલ મળ્યા નથી." : "No proforma invoices found"}
                      </p>
                      <p className="typo-empty-desc text-slate-500 mt-1">
                        {searchQuery
                          ? "No transactions match your current search filters."
                          : "Create proforma invoices for customers and convert them to GST Tax Invoices in 1-click."}
                      </p>
            
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                paginatedInvoices.map((inv) => {
                  const isClosed = inv.status === "CLOSED" || inv.status === "PAID" || inv.category === "TAX_INVOICE";
                  const amt = inv.grandTotal !== undefined ? inv.grandTotal : inv.totalAmount || 0;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => inv?.id && router.push(`/sales/invoices/${inv.id}`)}
                      className={`hover:bg-[#F8FAFC]/70 transition-colors group cursor-pointer ${
                        inv.status === "CANCELLED" ? "opacity-60 bg-slate-50/50" : ""
                      }`}
                    >
                      {/* Date & Validity */}
                      <td className="px-4 py-3 whitespace-nowrap typo-table-td text-[#182230]">
                        <div>
                          {formatDate(inv.invoiceDate, "—")}
                        </div>
                        {inv.dueDate && (
                          <div className="typo-card-desc text-slate-400 mt-0.5">
                            Due: {formatDate(inv.dueDate)}
                          </div>
                        )}
                      </td>

                      {/* Proforma Number */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/sales/invoices/${inv.id}`}
                            className="typo-invoice-no text-[#0F172A] hover:text-[#1677E8] hover:underline transition-colors"
                          >
                            {inv.invoiceNumber}
                          </Link>
                          <span className="typo-badge font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200/60">
                            Proforma
                          </span>
                        </div>
                      </td>

                      {/* Customer / Party */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-[#1A2E2B] typo-table-td">
                          {inv.party?.name || inv.partyName || "Cash Customer"}
                        </div>
                        <div className="flex items-center gap-2 typo-card-desc typo-tabular text-slate-400 mt-0.5">
                          {inv.party?.phone && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {inv.party.phone}</span>}
                          {inv.party?.gstin && <span>GST: {inv.party.gstin}</span>}
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-3 text-right typo-table-amount text-[#182230] whitespace-nowrap">
                        {formatInr(amt)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {isClosed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full typo-badge font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Converted</span>
                          </span>
                        ) : inv.status === "CANCELLED" ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full typo-badge font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                            Void
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full typo-badge font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {!isClosed && inv.status !== "CANCELLED" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                if (convertMenuAnchor?.inv.id === inv.id) {
                                  setConvertMenuAnchor(null);
                                  return;
                                }
                                const rect = e.currentTarget.getBoundingClientRect();
                                setConvertMenuAnchor({
                                  inv,
                                  top: rect.bottom + 6,
                                  right: window.innerWidth - rect.right,
                                });
                              }}
                              className="px-2.5 py-1 text-[13px] font-medium text-white bg-[#1677E8] hover:bg-[#1268D3] rounded-lg shadow-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Convert proforma invoice"
                            >
                              <svg className="w-3.5 h-3.5 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              <span>Convert</span>
                              <span className="text-[10px] opacity-80">▾</span>
                            </button>
                          )}

                          <Link
                            href={`/sales/invoices/${inv.id}`}
                            className="p-1.5 text-[13px] text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg font-medium transition-colors border border-[#E2E8F0]"
                            title="View / Print PDF"
                          >
                            View
                          </Link>

                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const res: any = await apiClient.get(`/sales/invoices/${inv.id}`);
                                const fullData = res?.data || res || inv;
                                localStorage.setItem("billing_clone_invoice", JSON.stringify(fullData));
                              } catch {
                                localStorage.setItem("billing_clone_invoice", JSON.stringify(inv));
                              }
                              router.push("/sales/proforma/create");
                            }}
                            className="p-1.5 text-[13px] text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors border border-[#E2E8F0] cursor-pointer"
                            title="Copy / Duplicate Proforma"
                          >
                            Copy
                          </button>

                          {inv.status !== "CANCELLED" && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setIsCancelModalOpen(true);
                              }}
                              className="p-1.5 text-[13px] text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                              title={isClosed ? "Void Proforma & Linked Invoice" : "Cancel Proforma"}
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setInvoiceToDelete(inv)}
                            className="p-1.5 text-[13px] text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Proforma"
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
        </div>
        <DataTablePagination
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(totalInvoices / pageSize))}
          totalItems={totalInvoices}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* MODALS */}
      <QuickSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={quickSettings}
        onSave={(newCfg) => setQuickSettings(newCfg)}
        initialTab="invoice"
      />

      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />

      {/* Cancel Proforma Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Proforma Invoice"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Are you sure you want to cancel proforma invoice{" "}
            <strong>#{selectedInvoice?.invoiceNumber}</strong>?
          </p>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Cancellation Reason</label>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Quotation rejected or deal cancelled"
              className="w-full p-2.5 border border-[#E2E8F0] rounded-xl text-[13px] bg-[#F6F7F1] focus:bg-white focus:border-[#1677E8] focus:outline-none h-10"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCancelModalOpen(false)}
              className="h-9 px-3 border border-[#E2E8F0] rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleCancelSubmit}
              className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium shadow-xs cursor-pointer"
            >
              Cancel Proforma
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(invoiceToDelete)}
        onClose={() => setInvoiceToDelete(null)}
        title="Delete Proforma Invoice"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Are you sure you want to permanently delete proforma invoice{" "}
            <strong>#{invoiceToDelete?.invoiceNumber}</strong>?
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setInvoiceToDelete(null)}
              className="h-9 px-3 border border-[#E2E8F0] rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteInvoice}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Convert Dropdown Menu */}
      {convertMenuAnchor && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setConvertMenuAnchor(null)}
          />
          <div
            style={{ top: convertMenuAnchor.top, right: convertMenuAnchor.right }}
            className="fixed z-50 w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 flex flex-col gap-0.5 text-left"
          >
            <button
              type="button"
              onClick={() => {
                const invId = convertMenuAnchor.inv.id;
                setConvertMenuAnchor(null);
                router.push(`/sales/delivery-challan/create?fromProforma=${invId}`);
              }}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
            >
              Convert to Delivery Challan
            </button>
            <div className="my-0.5 border-t border-slate-100" />
            <button
              type="button"
              onClick={() => {
                const target = convertMenuAnchor.inv;
                setConvertMenuAnchor(null);
                handleConvertToTaxInvoice(target);
              }}
              className="w-full text-left px-3 py-2 text-xs font-semibold text-[#1677E8] hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
            >
              Convert to Tax Invoice
            </button>
          </div>
        </>
      )}
    </div>
  );
}
