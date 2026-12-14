"use client";

import { DraggableReportTable } from "../../../components/reports/draggable-report-table";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/lib/api-client";
import { sendAppEmail } from "@/lib/send-app-email";
import { CustomDatePicker } from "@/components/ui/custom-datepicker";
import {
  UniversalReportLayout,
  ReportSummaryCards,
  ReportStatusBadge,
  ReportLoadingState,
  ReportPagination,
  SortableTh,
  ReportSortConfig,
  formatReportInr,
  formatReportShortDate,
} from "@/components/reports/universal";
import { TrendingUp, Users, Download, Percent, IndianRupee, Search } from "lucide-react";
import { executeExport } from "@/lib/export/export-engine";
import { buildSpreadsheetAttachment } from "@/lib/email-document-attachments";
import { CaSharingModal } from "../components/ca-sharing-modal";
import { EmailExcelModal } from "../components/email-excel-modal";
import { ReportPrintHeader, ReportPrintFooter } from "@/components/ui/report-print-header";

type TabType = "pnl" | "salesperson" | "tds_tcs";

function sortRows<T>(rows: T[], sortConfig: ReportSortConfig | null, accessor: (row: T, key: string) => any): T[] {
  if (!sortConfig) return rows;
  const dir = sortConfig.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = accessor(a, sortConfig.key);
    const vb = accessor(b, sortConfig.key);
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
    return String(va ?? "").localeCompare(String(vb ?? "")) * dir;
  });
}

export default function TallyInsightsReportsPage() {
  const { tenantContext, lang, currentCompany, currentFY } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("pnl");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<ReportSortConfig | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [isExportingXml, setIsExportingXml] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isCaModalOpen, setIsCaModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [pnlData, setPnlData] = useState<any>({ summary: {}, records: [] });
  const [salespersonData, setSalespersonData] = useState<any>({ summary: {}, records: [] });
  const [tdsTcsData, setTdsTcsData] = useState<any>({ summary: {}, records: [] });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onBefore = () => setIsPrinting(true);
    const onAfter = () => setIsPrinting(false);
    window.addEventListener("beforeprint", onBefore);
    window.addEventListener("afterprint", onAfter);
    return () => {
      window.removeEventListener("beforeprint", onBefore);
      window.removeEventListener("afterprint", onAfter);
    };
  }, []);

  const handlePrintReport = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setIsPrinting(false), 500);
    }, 120);
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) =>
      prev && prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
    setSortConfig(null);
  }, [activeTab, searchQuery]);

  const fetchReport = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: any = {};
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;

      if (activeTab === "pnl") {
        const res = await apiClient.get("/reports/invoice-pnl", params);
        setPnlData(res || { summary: {}, records: [] });
      } else if (activeTab === "salesperson") {
        const res = await apiClient.get("/reports/salesperson-summary", params);
        setSalespersonData(res || { summary: {}, records: [] });
      } else {
        const res = await apiClient.get("/reports/tds-tcs-summary", params);
        setTdsTcsData(res || { summary: {}, records: [] });
      }
    } catch (err: any) {
      setError(err.message || "Failed to load report.");
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, fromDate, toDate]);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchReport();
    }
  }, [fetchReport, tenantContext.companyId]);

  const handleDownloadTallyXml = async () => {
    setIsExportingXml(true);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set("fromDate", fromDate);
      if (toDate) params.set("toDate", toDate);
      await apiClient.downloadCsv(
        `/reports/tally-xml?${params.toString()}`,
        `tally-export-${fromDate || "all"}-${toDate || "all"}.xml`,
      );
    } catch (err: any) {
      setError(err.message || "Tally XML export failed.");
    } finally {
      setIsExportingXml(false);
    }
  };

  const filteredPnl = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (pnlData.records || []).filter((r: any) => {
      if (!q) return true;
      return (
        String(r.invoiceNumber || "").toLowerCase().includes(q) ||
        String(r.partyName || "").toLowerCase().includes(q) ||
        String(r.salespersonName || "").toLowerCase().includes(q)
      );
    });
    return sortRows(list, sortConfig, (r: any, k: string) => {
      switch (k) {
        case "invoice": return r.invoiceNumber || "";
        case "date": return r.invoiceDate || "";
        case "party": return r.partyName || "";
        case "revenue": return Number(r.revenue || 0);
        case "cost": return Number(r.cost || 0);
        case "profit": return Number(r.profit || 0);
        case "margin": return Number(r.marginPct || 0);
        default: return "";
      }
    });
  }, [pnlData.records, searchQuery, sortConfig]);

  const filteredSalesperson = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (salespersonData.records || []).filter((r: any) => {
      if (!q) return true;
      return String(r.salespersonName || "").toLowerCase().includes(q);
    });
    return sortRows(list, sortConfig, (r: any, k: string) => {
      switch (k) {
        case "name": return r.salespersonName || "";
        case "invoices": return Number(r.invoiceCount || 0);
        case "sales": return Number(r.totalSales || 0);
        case "collected": return Number(r.collectedAmount || 0);
        default: return "";
      }
    });
  }, [salespersonData.records, searchQuery, sortConfig]);

  const filteredTdsTcs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (tdsTcsData.records || []).filter((r: any) => {
      if (!q) return true;
      return (
        String(r.documentNumber || "").toLowerCase().includes(q) ||
        String(r.partyName || "").toLowerCase().includes(q) ||
        String(r.section || "").toLowerCase().includes(q) ||
        String(r.pan || "").toLowerCase().includes(q)
      );
    });
    return sortRows(list, sortConfig, (r: any, k: string) => {
      switch (k) {
        case "type": return r.type || "";
        case "doc": return r.documentNumber || "";
        case "date": return r.date || "";
        case "party": return r.partyName || "";
        case "rate": return Number(r.rate || 0);
        case "amount": return Number(r.amount || 0);
        default: return "";
      }
    });
  }, [tdsTcsData.records, searchQuery, sortConfig]);

  const paginate = <T,>(list: T[]) => {
    const totalEntries = list.length;
    if (isPrinting) {
      return { rows: list, safePage: 1, totalEntries };
    }
    const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    return {
      rows: list.slice(start, start + pageSize),
      safePage,
      totalEntries,
    };
  };

  const activeReportTitle =
    activeTab === "pnl"
      ? "Invoice-wise P&L"
      : activeTab === "salesperson"
      ? "Sales by Salesperson"
      : "TDS & TCS Summary";

  const handleDownloadExcel = async () => {
    setIsExportingExcel(true);
    setError(null);
    try {
      const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
      if (activeTab === "pnl") {
        await executeExport(
          "xlsx",
          [
            { header: "Invoice #", key: "invoiceNumber", type: "string", width: 18 },
            { header: "Date", key: "invoiceDate", type: "date", width: 14 },
            { header: "Customer", key: "partyName", type: "string", width: 26 },
            { header: "Salesperson", key: "salespersonName", type: "string", width: 20 },
            { header: "Revenue", key: "revenue", type: "currency", width: 16, align: "right" },
            { header: "Cost", key: "cost", type: "currency", width: 16, align: "right" },
            { header: "Profit", key: "profit", type: "currency", width: 16, align: "right" },
            { header: "Margin %", key: "marginPct", type: "number", width: 12, align: "right" },
          ],
          filteredPnl,
          {
            title: "Invoice-wise Profitability (P&L)",
            companyName,
            companyGstin: currentCompany?.gstin,
            dateRange: fromDate || toDate ? { startDate: fromDate, endDate: toDate } : undefined,
            fileName: "invoice-wise-pnl",
            sheetName: "Invoice PnL",
          }
        );
      } else if (activeTab === "salesperson") {
        await executeExport(
          "xlsx",
          [
            { header: "Salesperson", key: "salespersonName", type: "string", width: 26 },
            { header: "Invoices", key: "invoiceCount", type: "number", width: 14, align: "right" },
            { header: "Total Sales", key: "totalSales", type: "currency", width: 18, align: "right" },
            { header: "Collected Amount", key: "collectedAmount", type: "currency", width: 18, align: "right" },
          ],
          filteredSalesperson,
          {
            title: "Sales by Salesperson",
            companyName,
            companyGstin: currentCompany?.gstin,
            dateRange: fromDate || toDate ? { startDate: fromDate, endDate: toDate } : undefined,
            fileName: "sales-by-salesperson",
            sheetName: "Salesperson Summary",
          }
        );
      } else {
        await executeExport(
          "xlsx",
          [
            { header: "Type", key: "type", type: "string", width: 10 },
            { header: "Section", key: "section", type: "string", width: 14 },
            { header: "Doc #", key: "documentNumber", type: "string", width: 18 },
            { header: "Date", key: "date", type: "date", width: 14 },
            { header: "Party", key: "partyName", type: "string", width: 26 },
            { header: "PAN", key: "pan", type: "string", width: 14 },
            { header: "Rate %", key: "rate", type: "number", width: 10, align: "right" },
            { header: "Tax Amount", key: "amount", type: "currency", width: 16, align: "right" },
          ],
          filteredTdsTcs,
          {
            title: "TDS & TCS Summary",
            companyName,
            companyGstin: currentCompany?.gstin,
            dateRange: fromDate || toDate ? { startDate: fromDate, endDate: toDate } : undefined,
            fileName: "tds-tcs-summary",
            sheetName: "TDS TCS Summary",
          }
        );
      }
    } catch (err: any) {
      setError(err?.message || "Excel export failed.");
    } finally {
      setIsExportingExcel(false);
    }
  };

  const periodSubtitle = useMemo(() => {
    if (fromDate && toDate) {
      return `${formatReportShortDate(fromDate)} to ${formatReportShortDate(toDate)} • TallyPrime Interoperability`;
    }
    return "Invoice Profitability, Salesperson Summary, TDS/TCS & TallyPrime XML";
  }, [fromDate, toDate]);

  return (
    <div className="w-full max-w-full pb-12">
      <UniversalReportLayout
        header={{
          title: "Profitability, Salesperson, TDS/TCS & Tally XML",
          subtitle: periodSubtitle,
          backHref: "/reports",
          backLabel: "Reports Directory",
          rootLabel: "Reports",
          rootHref: "/reports",
          rightExtra: (
            <button
              type="button"
              onClick={handleDownloadTallyXml}
              disabled={isExportingXml}
              className="h-8 px-3 bg-[#397DBB] hover:bg-[#286BA9] text-white rounded-[8px] text-[12.5px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExportingXml ? "Exporting..." : "Export TallyPrime XML"}</span>
            </button>
          ),
          actions: {
            onShareCa: () => setIsCaModalOpen(true),
            onEmailExcel: () => setIsEmailModalOpen(true),
            onDownload: handleDownloadExcel,
            isDownloading: isExportingExcel,
            onPrint: handlePrintReport,
          },
        }}
        subNavigation={
          <div className="bg-white p-2.5 sm:px-3.5 rounded-[10px] border border-[#DCE3EC] shadow-[0_1px_3px_rgba(30,50,80,0.035)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("pnl")}
                className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                  activeTab === "pnl"
                    ? "bg-[#397DBB] text-white border-[#397DBB]"
                    : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Invoice-wise P&amp;L</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("salesperson")}
                className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                  activeTab === "salesperson"
                    ? "bg-[#397DBB] text-white border-[#397DBB]"
                    : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Sales by Salesperson</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("tds_tcs")}
                className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                  activeTab === "tds_tcs"
                    ? "bg-[#397DBB] text-white border-[#397DBB]"
                    : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                }`}
              >
                <Percent className="w-3.5 h-3.5" />
                <span>TDS &amp; TCS Summary</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#8A96A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search party, doc #, PAN..."
                  className="w-full h-10 pl-8 pr-3 text-[13px] text-[#243247] bg-white border border-[#DCE3EC] rounded-[8px] focus:outline-none focus:border-[#397DBB]"
                />
              </div>
              <div className="w-36">
                <CustomDatePicker
                  size="sm"
                  value={fromDate}
                  onChange={(val) => setFromDate(val)}
                  maxDate={toDate || undefined}
                  placeholder="From Date"
                />
              </div>
              <span className="text-[12px] text-[#8A96A8]">to</span>
              <div className="w-36">
                <CustomDatePicker
                  size="sm"
                  value={toDate}
                  onChange={(val) => setToDate(val)}
                  minDate={fromDate || undefined}
                  placeholder="To Date"
                />
              </div>
            </div>
          </div>
        }
      >
        <ReportPrintHeader
          title={activeReportTitle}
          company={currentCompany}
          startDate={fromDate || undefined}
          endDate={toDate || undefined}
          financialYear={currentFY?.name || "2026-27"}
        />

        {error && (
          <div className="p-3 bg-[#FCEEEE] border border-[#E7C8C8] rounded-[9px] text-[13px] text-[#C75B5B] font-medium">
            {error}
          </div>
        )}

        {isLoading ? (
          <ReportLoadingState title="Loading report data..." />
        ) : activeTab === "pnl" ? (
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ti-rev",
                  label: "Total Revenue (Taxable)",
                  value: formatReportInr(pnlData.summary?.totalRevenue || 0),
                  tone: "blue",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ti-cost",
                  label: "Estimated COGS",
                  value: formatReportInr(pnlData.summary?.totalCost || 0),
                  tone: "amber",
                  icon: <TrendingUp className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ti-profit",
                  label: "Gross Profit",
                  value: formatReportInr(pnlData.summary?.totalProfit || 0),
                  tone: "green",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ti-margin",
                  label: "Avg. Margin %",
                  value: `${pnlData.summary?.avgMarginPct ?? 0}%`,
                  tone: "purple",
                  icon: <Percent className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const { rows, safePage, totalEntries } = paginate(filteredPnl);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="tally-insights-1">
                      <table className="w-full min-w-[780px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Invoice #" sortKey="invoice" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Customer" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                            <th>Salesperson</th>
                            <SortableTh label="Revenue" sortKey="revenue" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Cost" sortKey="cost" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Profit" sortKey="profit" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Margin %" sortKey="margin" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {rows.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-[#8A96A8]">No invoices found.</td>
                            </tr>
                          ) : (
                            rows.map((r: any) => (
                              <tr key={r.id}>
                                <td className="font-medium text-[#397DBB] tabular-nums whitespace-nowrap">{r.invoiceNumber}</td>
                                <td className="text-[#66758A] tabular-nums whitespace-nowrap">{formatReportShortDate(r.invoiceDate)}</td>
                                <td className="font-medium text-[#243247]">{r.partyName}</td>
                                <td className="text-[#66758A]">{r.salespersonName}</td>
                                <td className="text-right tabular-nums text-[#243247]">{formatReportInr(r.revenue)}</td>
                                <td className="text-right tabular-nums text-[#66758A]">{formatReportInr(r.cost)}</td>
                                <td className={`text-right font-medium tabular-nums ${r.profit >= 0 ? "text-[#27966A]" : "text-[#C75B5B]"}`}>
                                  {formatReportInr(r.profit)}
                                </td>
                                <td className="text-right font-medium tabular-nums text-[#243247]">{r.marginPct}%</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </DraggableReportTable>
                  </div>
                  <ReportPagination
                    currentPage={safePage}
                    pageSize={pageSize}
                    totalEntries={totalEntries}
                    onPageChange={setPage}
                    onPageSizeChange={(s) => {
                      setPageSize(s);
                      setPage(1);
                    }}
                    lang={lang}
                  />
                </div>
              );
            })()}
          </div>
        ) : activeTab === "salesperson" ? (
          (() => {
            const { rows, safePage, totalEntries } = paginate(filteredSalesperson);
            return (
              <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                  <DraggableReportTable storageKey="tally-insights-2">
                    <table className="w-full min-w-[620px] text-left border-collapse">
                      <thead>
                        <tr>
                          <SortableTh label="Salesperson" sortKey="name" sortConfig={sortConfig} onSort={handleSort} />
                          <SortableTh label="Invoices" sortKey="invoices" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          <SortableTh label="Total Sales" sortKey="sales" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          <SortableTh label="Collected Amount" sortKey="collected" sortConfig={sortConfig} onSort={handleSort} align="right" />
                        </tr>
                      </thead>
                      <tbody>
                        {rows.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-[#8A96A8]">No salesperson records found.</td>
                          </tr>
                        ) : (
                          rows.map((r: any) => (
                            <tr key={r.salespersonName}>
                              <td className="font-medium text-[#243247]">{r.salespersonName}</td>
                              <td className="text-right tabular-nums text-[#243247]">{r.invoiceCount}</td>
                              <td className="text-right font-medium tabular-nums text-[#243247]">{formatReportInr(r.totalSales)}</td>
                              <td className="text-right text-[#27966A] font-medium tabular-nums">{formatReportInr(r.collectedAmount)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </DraggableReportTable>
                </div>
                <ReportPagination
                  currentPage={safePage}
                  pageSize={pageSize}
                  totalEntries={totalEntries}
                  onPageChange={setPage}
                  onPageSizeChange={(s) => {
                    setPageSize(s);
                    setPage(1);
                  }}
                  lang={lang}
                />
              </div>
            );
          })()
        ) : (
          <div className="space-y-4">
            <ReportSummaryCards
              metrics={[
                {
                  id: "ti-tds",
                  label: "Total TDS Deducted (Purchases)",
                  value: formatReportInr(tdsTcsData.summary?.totalTds || 0),
                  tone: "amber",
                  icon: <Percent className="w-4 h-4" strokeWidth={1.8} />,
                },
                {
                  id: "ti-tcs",
                  label: "Total TCS Collected (Sales)",
                  value: formatReportInr(tdsTcsData.summary?.totalTcs || 0),
                  tone: "blue",
                  icon: <IndianRupee className="w-4 h-4" strokeWidth={1.8} />,
                },
              ]}
            />

            {(() => {
              const { rows, safePage, totalEntries } = paginate(filteredTdsTcs);
              return (
                <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
                  <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                    <DraggableReportTable storageKey="tally-insights-3">
                      <table className="w-full min-w-[780px] text-left border-collapse">
                        <thead>
                          <tr>
                            <SortableTh label="Type" sortKey="type" sortConfig={sortConfig} onSort={handleSort} align="center" />
                            <th>Section</th>
                            <SortableTh label="Doc #" sortKey="doc" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Date" sortKey="date" sortConfig={sortConfig} onSort={handleSort} />
                            <SortableTh label="Party" sortKey="party" sortConfig={sortConfig} onSort={handleSort} />
                            <th>PAN</th>
                            <SortableTh label="Rate" sortKey="rate" sortConfig={sortConfig} onSort={handleSort} align="right" />
                            <SortableTh label="Tax Amount" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} align="right" />
                          </tr>
                        </thead>
                        <tbody>
                          {rows.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-8 text-center text-[#8A96A8]">No TDS or TCS transactions recorded yet.</td>
                            </tr>
                          ) : (
                            rows.map((r: any, i: number) => (
                              <tr key={`${r.documentNumber}-${i}`}>
                                <td className="text-center">
                                  <ReportStatusBadge status={r.type} tone={r.type === "TDS" ? "partially_paid" : "issued"} />
                                </td>
                                <td className="font-medium text-[#243247]">{r.section}</td>
                                <td className="font-medium text-[#397DBB] tabular-nums">{r.documentNumber}</td>
                                <td className="text-[#66758A] tabular-nums whitespace-nowrap">{formatReportShortDate(r.date)}</td>
                                <td className="font-medium text-[#243247]">{r.partyName}</td>
                                <td className="font-mono text-[12px] text-[#66758A]">{r.pan}</td>
                                <td className="text-right tabular-nums text-[#243247]">{r.rate}%</td>
                                <td className="text-right font-medium tabular-nums text-[#243247]">{formatReportInr(r.amount)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </DraggableReportTable>
                  </div>
                  <ReportPagination
                    currentPage={safePage}
                    pageSize={pageSize}
                    totalEntries={totalEntries}
                    onPageChange={setPage}
                    onPageSizeChange={(s) => {
                      setPageSize(s);
                      setPage(1);
                    }}
                    lang={lang}
                  />
                </div>
              );
            })()}
          </div>
        )}

        <ReportPrintFooter />
      </UniversalReportLayout>

      {isCaModalOpen && (
        <CaSharingModal
          isOpen={isCaModalOpen}
          onClose={() => setIsCaModalOpen(false)}
          lang={lang}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || "My Business"}
          reportName={activeReportTitle}
          onSendReportEmail={async (to, caName) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const rows = activeTab === "pnl" ? filteredPnl : activeTab === "salesperson" ? filteredSalesperson : filteredTdsTcs;
            const result = await sendAppEmail({
              to, category: "report", companyName, subject: `${activeReportTitle} — ${companyName}`, heading: activeReportTitle,
              intro: `${companyName} has shared the attached report with ${caName || "your CA"}.`,
              note: "The complete Excel report is attached.", text: `Attached: ${activeReportTitle} Excel report.`,
              attachments: [buildSpreadsheetAttachment({ filename: activeReportTitle, sheetName: activeReportTitle, rows })],
            });
            if (!result.delivered) throw new Error(result.message || "Email delivery was not confirmed.");
          }}
        />
      )}

      {isEmailModalOpen && (
        <EmailExcelModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          reportName={activeReportTitle}
          lang={lang}
          onSendEmail={async (email, notes) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const result = await sendAppEmail({
              to: email,
              category: "report",
              companyName,
              subject: `${activeReportTitle} — ${companyName}`,
              heading: activeReportTitle,
              intro: notes?.trim() || `${companyName} has shared the ${activeReportTitle} report with you.`,
              details: [
                { label: "Report", value: activeReportTitle },
                { label: "Period", value: fromDate && toDate ? `${fromDate} to ${toDate}` : "All Dates" },
                { label: "Business", value: companyName },
              ],
              note: "The complete Excel report is attached to this email.",
              text: `Please find attached the ${activeReportTitle} report from ${companyName}.`,
              attachments: [buildSpreadsheetAttachment({
                filename: activeReportTitle,
                sheetName: activeReportTitle,
                rows: activeTab === "pnl"
                  ? filteredPnl
                  : activeTab === "salesperson"
                    ? filteredSalesperson
                    : filteredTdsTcs,
              })],
            });
            if (result && result.delivered === false) {
              throw new Error(result.message || "Email was not delivered. Configure SMTP on the server.");
            }
          }}
        />
      )}
    </div>
  );
}
