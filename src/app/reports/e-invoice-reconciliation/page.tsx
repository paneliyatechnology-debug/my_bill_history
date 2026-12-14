"use client";

import { DraggableReportTable } from "../../../components/reports/draggable-report-table";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { einvoiceApi } from "@/lib/einvoice";
import { apiClient } from "@/lib/api-client";
import { sendAppEmail } from "@/lib/send-app-email";
import { executeExport } from "@/lib/export/export-engine";
import { buildSpreadsheetAttachment } from "@/lib/email-document-attachments";
import { CaSharingModal } from "../components/ca-sharing-modal";
import { EmailExcelModal } from "../components/email-excel-modal";
import { ReportPrintHeader, ReportPrintFooter } from "@/components/ui/report-print-header";
import {
  UniversalReportLayout,
  ReportStatusBadge,
  ReportPagination,
  SortableTh,
  ReportSortConfig,
  formatReportShortDate,
} from "@/components/reports/universal";
import { X, CheckCircle2, AlertTriangle, Clock, FileText, Search, ArrowLeft } from "lucide-react";

export default function EInvoiceReconciliationPage() {
  const { tenantContext, lang, currentCompany, currentFY } = useAuth();

  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [outcomeFilter, setOutcomeFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState<ReportSortConfig | null>(null);
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isCaModalOpen, setIsCaModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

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

  const loadLogs = useCallback(async () => {
    if (!tenantContext.companyId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await einvoiceApi.getAuditLogs({ limit: 100 });
      setLogs(res.rows || []);
    } catch (err: any) {
      setError(err.message || "Could not load audit log history.");
    } finally {
      setLoading(false);
    }
  }, [tenantContext.companyId]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleReconcile = async (documentId: string) => {
    if (!documentId) return;
    setReconcilingId(documentId);
    setActionMessage(null);
    try {
      const res = await einvoiceApi.reconcile(documentId);
      if (res.outcome === "RECOVERED" || res.outcome === "SUCCEEDED" || res.outcome === "RECONCILED") {
        setActionMessage({
          type: "success",
          text: res.message || "IRN registration successfully recovered and saved from IRP!",
        });
      } else if (res.outcome === "NOT_FOUND") {
        setActionMessage({
          type: "info",
          text: "IRP confirms no IRN exists for this document. It is safe to resubmit.",
        });
      } else {
        setActionMessage({
          type: "error",
          text: res.message || "Status check could not be completed with IRP.",
        });
      }
      await loadLogs();
    } catch (err: any) {
      setActionMessage({
        type: "error",
        text: err.message || "Reconciliation request failed.",
      });
    } finally {
      setReconcilingId(null);
    }
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) =>
      prev && prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
  };

  // Filtered + sorted rows
  const filteredLogs = useMemo(() => {
    const list = logs.filter((log) => {
      if (outcomeFilter !== "ALL") {
        if (outcomeFilter === "FAILED") {
          if (log.outcome !== "FAILED" && log.outcome !== "VALIDATION_FAILED") return false;
        } else if (log.outcome !== outcomeFilter) {
          return false;
        }
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchOp = log.operation?.toLowerCase().includes(q);
        const matchDoc = log.documentId?.toLowerCase().includes(q);
        const matchExt = log.externalDocumentNumber?.toLowerCase().includes(q);
        const matchErr = log.errorMessage?.toLowerCase().includes(q);
        const matchKey = log.idempotencyKey?.toLowerCase().includes(q);
        if (!matchOp && !matchDoc && !matchExt && !matchErr && !matchKey) return false;
      }
      return true;
    });

    if (!sortConfig) return list;
    const dir = sortConfig.dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      let va: any = "";
      let vb: any = "";
      if (sortConfig.key === "createdAt") {
        va = a.createdAt || "";
        vb = b.createdAt || "";
      } else if (sortConfig.key === "operation") {
        va = a.operation || "";
        vb = b.operation || "";
      } else if (sortConfig.key === "outcome") {
        va = a.outcome || "";
        vb = b.outcome || "";
      }
      return String(va).localeCompare(String(vb)) * dir;
    });
  }, [logs, outcomeFilter, search, sortConfig]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [outcomeFilter, search]);

  const paginatedLogs = useMemo(() => {
    if (isPrinting) return filteredLogs;
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize, isPrinting]);

  const handleDownloadExcel = async () => {
    setIsExportingExcel(true);
    try {
      const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
      await executeExport(
        "xlsx",
        [
          { header: "Timestamp", key: "createdAt", type: "date", width: 20 },
          { header: "Operation", key: "operation", type: "string", width: 22 },
          { header: "Environment", key: "environment", type: "string", width: 14 },
          { header: "Outcome", key: "outcome", type: "string", width: 18 },
          { header: "Document ID", key: "documentId", type: "string", width: 24 },
          { header: "IRN", key: "externalDocumentNumber", type: "string", width: 26 },
          { header: "Error Message", key: "errorMessage", type: "string", width: 32 },
          { header: "Correlation Key", key: "idempotencyKey", type: "string", width: 24 },
        ],
        filteredLogs,
        {
          title: "E-Invoice Reconciliation & Audit Logs",
          companyName,
          companyGstin: currentCompany?.gstin,
          fileName: "e-invoice-reconciliation-logs",
          sheetName: "IRP Audit Logs",
        }
      );
    } catch (err: any) {
      setActionMessage({ type: "error", text: err?.message || "Excel export failed." });
    } finally {
      setIsExportingExcel(false);
    }
  };

  const metrics = {
    total: logs.length,
    succeeded: logs.filter((l) => l.outcome === "SUCCEEDED").length,
    failed: logs.filter((l) => l.outcome === "FAILED" || l.outcome === "VALIDATION_FAILED").length,
    uncertain: logs.filter((l) => l.outcome === "UNKNOWN" || l.outcome === "PENDING").length,
  };

  return (
    <div className="w-full max-w-full pb-12">
      {/* Toast */}
      {actionMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-[9px] border px-4 py-3 shadow-lg text-[13px] font-medium ${
            actionMessage.type === "success"
              ? "bg-[#EAF6F0] border-[#BBE2CF] text-[#27966A]"
              : actionMessage.type === "error"
              ? "bg-[#FCEEEE] border-[#E7C8C8] text-[#C75B5B]"
              : "bg-[#EDF3FC] border-[#C5D8F2] text-[#397DBB]"
          }`}
        >
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="p-0.5 text-[#66758A] hover:text-[#243247] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <UniversalReportLayout
        header={{
          title: lang === "gu" ? "ઈ-ઇનવોઇસ રિકોન્સિલેશન અને ઓડિટ હિસ્ટ્રી" : "E-Invoice Reconciliation & Audit Logs",
          subtitle: "Track all IRP submission attempts, verify uncertain or timed-out requests, and safely reconcile government registration status.",
          backHref: "/sales/e-invoices",
          backLabel: "E-Invoices",
          rootLabel: "Reports",
          rootHref: "/reports",
          rightExtra: (
            <Link
              href="/sales/e-invoices"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#DCE3EC] bg-white h-8 px-2.5 text-[12.5px] font-medium text-[#43536A] hover:bg-[#F6F8FB] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to E-Invoices</span>
            </Link>
          ),
          actions: {
            onShareCa: () => setIsCaModalOpen(true),
            onEmailExcel: () => setIsEmailModalOpen(true),
            onDownload: handleDownloadExcel,
            isDownloading: isExportingExcel,
            onPrint: handlePrintReport,
          },
        }}
        summaryMetrics={[
          {
            id: "ei-total",
            label: "Total Events Logged",
            value: metrics.total,
            tone: "blue",
            icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
          },
          {
            id: "ei-success",
            label: "Confirmed Success",
            value: metrics.succeeded,
            tone: "green",
            icon: <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />,
          },
          {
            id: "ei-failed",
            label: "Failed / Rejected",
            value: metrics.failed,
            tone: "rose",
            icon: <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />,
          },
          {
            id: "ei-uncertain",
            label: "Pending / Uncertain",
            value: metrics.uncertain,
            tone: "amber",
            icon: <Clock className="w-4 h-4" strokeWidth={1.8} />,
          },
        ]}
        subNavigation={
          <div className="rounded-[10px] border border-[#DCE3EC] bg-white p-2.5 sm:px-3.5 shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium">
                {[
                  { id: "ALL", label: "All Events" },
                  { id: "SUCCEEDED", label: "Succeeded" },
                  { id: "FAILED", label: "Failed / Rejected" },
                  { id: "PENDING", label: "Pending" },
                  { id: "UNKNOWN", label: "Uncertain / Timed-out" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOutcomeFilter(tab.id)}
                    className={`rounded-[8px] px-3 py-1.5 border transition-colors cursor-pointer ${
                      outcomeFilter === tab.id
                        ? "bg-[#397DBB] text-white border-[#397DBB]"
                        : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#8A96A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by operation, key, error..."
                  className="w-full h-10 rounded-[8px] border border-[#DCE3EC] bg-white pl-8 pr-3 text-[13px] text-[#243247] focus:border-[#397DBB] focus:outline-none"
                />
              </div>
            </div>
          </div>
        }
      >
        <ReportPrintHeader
          title="E-Invoice Reconciliation & Audit Logs"
          company={currentCompany}
          financialYear={currentFY?.name || "2026-27"}
        />

        {/* Audit Log Table */}
        <div className="accounting-report-grid overflow-hidden rounded-[9px] border border-[#CCD6E2] bg-white shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
          <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
            <DraggableReportTable storageKey="e-invoice-recon-1">
              <table className="w-full min-w-[850px] text-left border-collapse">
                <thead>
                  <tr>
                    <SortableTh label="Timestamp" sortKey="createdAt" sortConfig={sortConfig} onSort={handleSort} />
                    <SortableTh label="Operation" sortKey="operation" sortConfig={sortConfig} onSort={handleSort} />
                    <SortableTh label="Outcome" sortKey="outcome" sortConfig={sortConfig} onSort={handleSort} align="center" />
                    <th>Document / IRN</th>
                    <th>Error / Safe Details</th>
                    <th>Correlation Key</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#66758A]">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#397DBB] border-t-transparent"></div>
                          <span className="text-[13px]">Loading audit entries...</span>
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#C75B5B]">
                        {error}
                      </td>
                    </tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#8A96A8]">
                        No reconciliation or audit records match the current filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedLogs.map((log) => {
                      const isSuccess = log.outcome === "SUCCEEDED";
                      const isFail = log.outcome === "FAILED" || log.outcome === "VALIDATION_FAILED";
                      const isUncertain = log.outcome === "UNKNOWN" || log.outcome === "PENDING";

                      return (
                        <tr key={log.id}>
                          <td className="tabular-nums text-[12px] text-[#66758A] whitespace-nowrap">
                            {formatReportShortDate(log.createdAt)} {new Date(log.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </td>

                          <td>
                            <span className="font-medium text-[#243247]">{log.operation}</span>
                            <div className="text-[11px] text-[#8A96A8] uppercase">{log.environment}</div>
                          </td>

                          <td className="text-center">
                            <ReportStatusBadge
                              status={log.outcome}
                              tone={isSuccess ? "paid" : isFail ? "overdue" : "partially_paid"}
                            />
                          </td>

                          <td>
                            {log.documentId && (
                              <Link
                                href={`/sales/e-invoices/${log.documentId}`}
                                className="font-medium text-[#397DBB] hover:underline block"
                              >
                                View Invoice
                              </Link>
                            )}
                            {log.externalDocumentNumber && (
                              <div className="tabular-nums text-[11px] text-[#66758A] truncate max-w-[140px]" title={log.externalDocumentNumber}>
                                IRN: {log.externalDocumentNumber.slice(0, 8)}...
                              </div>
                            )}
                          </td>

                          <td className="max-w-xs">
                            {log.errorMessage ? (
                              <div className="text-[12px] text-[#C75B5B] break-words">
                                {log.errorCode ? <span className="font-medium tabular-nums">[{log.errorCode}] </span> : null}
                                {log.errorMessage}
                              </div>
                            ) : isSuccess ? (
                              <span className="text-[12px] text-[#27966A]">Processed successfully</span>
                            ) : (
                              <span className="text-[12px] text-[#8A96A8]">—</span>
                            )}
                          </td>

                          <td className="tabular-nums font-mono text-[11px] text-[#66758A] truncate max-w-[140px]" title={log.idempotencyKey}>
                            {log.idempotencyKey}
                          </td>

                          <td className="text-right">
                            {log.documentId && (isUncertain || isFail) && (
                              <button
                                onClick={() => handleReconcile(log.documentId)}
                                disabled={reconcilingId === log.documentId}
                                className="rounded-[6px] bg-[#397DBB] px-2.5 py-1 text-[12px] font-medium text-white hover:bg-[#286BA9] transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                {reconcilingId === log.documentId ? "Checking..." : "Reconcile"}
                              </button>
                            )}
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
            currentPage={currentPage}
            pageSize={pageSize}
            totalEntries={filteredLogs.length}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            lang={lang}
          />
        </div>
        <ReportPrintFooter />
      </UniversalReportLayout>

      {isCaModalOpen && (
        <CaSharingModal
          isOpen={isCaModalOpen}
          onClose={() => setIsCaModalOpen(false)}
          lang={lang}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || "My Business"}
          reportName="E-Invoice Reconciliation & Audit Logs"
          onSendReportEmail={async (to, caName) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const result = await sendAppEmail({
              to, category: "report", companyName, subject: `E-Invoice Reconciliation & Audit Logs — ${companyName}`,
              heading: "E-Invoice Reconciliation & Audit Logs",
              intro: `${companyName} has shared the attached reconciliation report with ${caName || "your CA"}.`,
              note: "The complete Excel report is attached.", text: "Attached: E-Invoice Reconciliation Excel report.",
              attachments: [buildSpreadsheetAttachment({ filename: "E-Invoice-Reconciliation-Audit-Logs", sheetName: "E-Invoice Audit Logs", rows: filteredLogs })],
            });
            if (!result.delivered) throw new Error(result.message || "Email delivery was not confirmed.");
          }}
        />
      )}

      {isEmailModalOpen && (
        <EmailExcelModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          reportName="E-Invoice Reconciliation & Audit Logs"
          lang={lang}
          onSendEmail={async (email, notes) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const result = await sendAppEmail({
              to: email,
              category: "report",
              companyName,
              subject: `E-Invoice Reconciliation & Audit Logs — ${companyName}`,
              heading: "E-Invoice Reconciliation & Audit Logs",
              intro: notes?.trim() || `${companyName} has shared the E-Invoice Reconciliation report with you.`,
              details: [
                { label: "Report", value: "E-Invoice Reconciliation & Audit Logs" },
                { label: "Records", value: `${filteredLogs.length} audit events` },
                { label: "Business", value: companyName },
              ],
              note: "The complete E-Invoice reconciliation Excel document is attached to this email.",
              text: `Please find attached the E-Invoice Reconciliation report from ${companyName}.`,
              attachments: [buildSpreadsheetAttachment({
                filename: "E-Invoice-Reconciliation-Audit-Logs",
                sheetName: "E-Invoice Audit Logs",
                rows: filteredLogs,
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

