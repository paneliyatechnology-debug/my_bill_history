"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { apiClient, extractList } from "@/lib/api-client";
import { sendAppEmail } from "@/lib/send-app-email";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/badge";
import { DataTable, ColumnDef } from "@/components/ui/data-table";
import { CustomSelect, CustomCombobox } from "@/components/ui/dropdown-system";
import { DraggableReportTable } from "@/components/reports/draggable-report-table";
import { LedgerVoucherEntriesModal } from "@/components/accounting/ledger-voucher-entries-modal";
import { executeExport } from "@/lib/export/export-engine";
import { getTodayDate } from "@/lib/date-utils";
import { buildSpreadsheetAttachment } from "@/lib/email-document-attachments";
import { CaSharingModal } from "@/app/reports/components/ca-sharing-modal";
import { EmailExcelModal } from "@/app/reports/components/email-excel-modal";
import { ReportPrintHeader, ReportPrintFooter } from "@/components/ui/report-print-header";
import {
  UniversalReportLayout,
  ReportStatusBadge,
  ReportLoadingState,
  ReportPagination,
  SortableTh,
  ReportSortConfig,
  formatReportInr,
} from "@/components/reports/universal";
import { Check, Zap, AlertCircle, Banknote, Landmark, FileText, FolderTree, Receipt, TrendingUp, Users, Search } from "lucide-react";

interface LedgerAccount {
  id: string;
  code: string;
  name: string;
  nameGujarati?: string;
  groupId: string;
  group?: {
    name: string;
    nature?: string;
    classification?: string;
  };
  openingBalance: number;
  openingType?: "DR" | "CR";
  openingBalanceType?: "DEBIT" | "CREDIT" | "DR" | "CR";
  currentBalance?: number;
  isActive: boolean;
  isBankLedger?: boolean;
  isCashLedger?: boolean;
}

function getLedgerOpeningSide(l: LedgerAccount): "Dr." | "Cr." {
  const raw = String(l.openingType || l.openingBalanceType || "DR").toUpperCase();
  return raw === "CR" || raw === "CREDIT" ? "Cr." : "Dr.";
}

function getLedgerCurrentSide(l: LedgerAccount): "Dr." | "Cr." {
  const nature = String(l.group?.nature || "").toUpperCase();
  const normalSide: "Dr." | "Cr." =
    nature === "LIABILITY" || nature === "EQUITY" || nature === "INCOME"
      ? "Cr."
      : "Dr.";
  const bal = Number(l.currentBalance ?? l.openingBalance ?? 0);
  if (bal >= 0) return normalSide;
  return normalSide === "Dr." ? "Cr." : "Dr.";
}

function formatCashBankWithDrCr(val: number): string {
  const num = Number(val || 0);
  const side = num < 0 ? "Cr." : "Dr.";
  return `${formatReportInr(Math.abs(num))} ${side}`;
}

interface GroupOption {
  id: string;
  name: string;
  nature?: string;
  classification?: string;
}

export default function FinanceLedgersPage() {
  const pathname = usePathname();
  const isReportRoute = pathname?.startsWith("/reports");
  const { lang, tenantContext, currentCompany, currentFY } = useAuth();
  const [ledgers, setLedgers] = useState<LedgerAccount[]>([]);
  const [groups, setGroups] = useState<GroupOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "BANK" | "CASH" | "EXPENSE" | "INCOME" | "CUSTOMERS_SUPPLIERS">("ALL");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [reportSort, setReportSort] = useState<ReportSortConfig | null>(null);
  const [reportPage, setReportPage] = useState(1);
  const [reportPageSize, setReportPageSize] = useState(10);
  const [isExportingReportExcel, setIsExportingReportExcel] = useState(false);
  const [isPrintingReport, setIsPrintingReport] = useState(false);
  const [isCaModalOpen, setIsCaModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  useEffect(() => {
    const onBefore = () => setIsPrintingReport(true);
    const onAfter = () => setIsPrintingReport(false);
    window.addEventListener("beforeprint", onBefore);
    window.addEventListener("afterprint", onAfter);
    return () => {
      window.removeEventListener("beforeprint", onBefore);
      window.removeEventListener("afterprint", onAfter);
    };
  }, []);

  const handlePrintReport = () => {
    setIsPrintingReport(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setIsPrintingReport(false), 500);
    }, 120);
  };

  // Create Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    nameGujarati: "",
    groupId: "",
    openingBalance: 0,
    openingBalanceType: "DEBIT" as "DEBIT" | "CREDIT",
  });

  // Edit Modal
  const [editingLedger, setEditingLedger] = useState<LedgerAccount | null>(null);
  const [selectedLedgerForEntries, setSelectedLedgerForEntries] = useState<LedgerAccount | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    nameGujarati: "",
    isActive: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchAllLedgers = async () => {
        const all: LedgerAccount[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const res: any = await apiClient.get("/ledgers", { limit: 1000, page });
          const batch = extractList<LedgerAccount>(res);
          all.push(...batch);
          totalPages = Number(res?.totalPages || 1);
          page++;
        } while (page <= totalPages && page <= 20);
        return all;
      };
      const [allLedgers, groupsRes]: any = await Promise.all([
        fetchAllLedgers(),
        apiClient.get("/ledger-groups").catch(() => []),
      ]);
      setLedgers(allLedgers);
      setGroups(extractList<GroupOption>(groupsRes));
    } catch (err: any) {
      setError(err.message || "Failed to load ledger accounts.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tenantContext.companyId) {
      fetchData();
    }
  }, [tenantContext.companyId, fetchData]);

  // Seed COA if empty
  const [isSeeding, setIsSeeding] = useState(false);
  const handleSeedCOA = async () => {
    setIsSeeding(true);
    try {
      await apiClient.post("/ledger-groups/seed", {});
      setToastMessage(lang === "gu" ? "પ્રમાણભૂત ખાતાવહી સફળતાપૂર્વક તૈયાર થઈ ગઈ!" : "Standard Chart of Accounts seeded!");
      setTimeout(() => setToastMessage(null), 4000);
      await fetchData();
    } catch (err: any) {
      setError(err.message || "Failed to seed accounts.");
    } finally {
      setIsSeeding(false);
    }
  };

  // KPIs
  const kpis = useMemo(() => {
    let cashTotal = 0;
    let bankTotal = 0;

    ledgers.forEach((l) => {
      const gName = l.group?.name?.toLowerCase() || "";
      const isCash = l.isCashLedger || gName.includes("cash") || l.name.toLowerCase().includes("cash") || l.name.includes("રોકડ");
      const isBank = l.isBankLedger || gName.includes("bank") || l.name.toLowerCase().includes("bank") || l.name.includes("બેંક");

      const bal = Number(l.currentBalance ?? l.openingBalance ?? 0);

      if (isCash) cashTotal += bal;
      if (isBank) bankTotal += bal;
    });

    return {
      cashTotal,
      bankTotal,
      totalCount: ledgers.length,
      activeCount: ledgers.filter((l) => l.isActive).length,
    };
  }, [ledgers]);

  // Filtered List
  const filteredLedgers = useMemo(() => {
    return ledgers.filter((l) => {
      const gName = l.group?.name?.toLowerCase() || "";
      const gNature = l.group?.nature || "";
      const accName = l.name.toLowerCase();

      // Tab filter
      if (activeTab === "BANK") {
        const isBank = l.isBankLedger || gName.includes("bank") || accName.includes("bank") || l.name.includes("બેંક");
        if (!isBank) return false;
      } else if (activeTab === "CASH") {
        const isCash = l.isCashLedger || gName.includes("cash") || accName.includes("cash") || l.name.includes("રોકડ");
        if (!isCash) return false;
      } else if (activeTab === "EXPENSE") {
        const isExp = gNature === "EXPENSE" || gName.includes("expense");
        if (!isExp) return false;
      } else if (activeTab === "INCOME") {
        const isInc = gNature === "INCOME" || gName.includes("income") || gName.includes("sales");
        if (!isInc) return false;
      } else if (activeTab === "CUSTOMERS_SUPPLIERS") {
        const isParty = gName.includes("debtor") || gName.includes("creditor") || gName.includes("party") || gName.includes("customer") || gName.includes("supplier");
        if (!isParty) return false;
      }

      // Group dropdown filter
      if (groupFilter !== "ALL" && l.groupId !== groupFilter) return false;

      // Search term
      if (searchTerm.trim()) {
        const s = searchTerm.toLowerCase();
        const matchesCode = l.code?.toLowerCase().includes(s);
        const matchesName = l.name?.toLowerCase().includes(s);
        const matchesGu = l.nameGujarati?.toLowerCase().includes(s);
        const matchesGroup = l.group?.name?.toLowerCase().includes(s);
        if (!matchesCode && !matchesName && !matchesGu && !matchesGroup) return false;
      }

      return true;
    });
  }, [ledgers, activeTab, groupFilter, searchTerm]);

  // Handle Create
  const handleCreateLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      if (!formData.name.trim()) {
        throw new Error(lang === "gu" ? "ખાતાનું નામ જરૂરી છે." : "Account name is required.");
      }

      const gid = formData.groupId || (groups[0]?.id as string);
      if (!gid) {
        throw new Error(lang === "gu" ? "લેજર ગ્રૂપ પસંદ કરો." : "Please select a ledger group.");
      }

      await apiClient.post("/ledgers", {
        code: formData.code.trim(),
        name: formData.name.trim(),
        nameGujarati: formData.nameGujarati.trim() || undefined,
        groupId: gid,
        openingBalance: Number(formData.openingBalance) || 0,
        openingType: formData.openingBalanceType === "CREDIT" ? "CR" : "DR",
        openingBalanceType: formData.openingBalanceType,
      });

      setIsCreateModalOpen(false);
      setToastMessage(lang === "gu" ? "ખાતું સફળતાપૂર્વક ઉમેરાયું છે!" : "Ledger account created successfully!");
      setTimeout(() => setToastMessage(null), 4000);
      await fetchData();
    } catch (err: any) {
      setFormError(err.message || "Failed to create ledger account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit
  const handleUpdateLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLedger) return;

    setEditError(null);
    setIsEditing(true);

    try {
      await apiClient.patch(`/ledgers/${editingLedger.id}`, {
        name: editFormData.name.trim(),
        nameGujarati: editFormData.nameGujarati.trim() || undefined,
        isActive: editFormData.isActive,
      });

      setEditingLedger(null);
      setToastMessage(lang === "gu" ? "ખાતાની વિગતો અપડેટ થઈ ગઈ!" : "Ledger account updated successfully!");
      setTimeout(() => setToastMessage(null), 4000);
      await fetchData();
    } catch (err: any) {
      setEditError(err.message || "Failed to update ledger account.");
    } finally {
      setIsEditing(false);
    }
  };

  // Toggle active status
  const handleToggleStatus = async (ledger: LedgerAccount) => {
    try {
      if (ledger.isActive) {
        await apiClient.delete(`/ledgers/${ledger.id}`);
      } else {
        await apiClient.patch(`/ledgers/${ledger.id}`, { isActive: true });
      }
      setToastMessage(lang === "gu" ? "સ્થિતિ અપડેટ થઈ ગઈ!" : "Status updated!");
      setTimeout(() => setToastMessage(null), 3000);
      await fetchData();
    } catch (err: any) {
      setError(err.message || "Failed to change status.");
    }
  };

  const columns: ColumnDef<LedgerAccount>[] = [
    {
      header: lang === "gu" ? "ખાતા કોડ" : "Account Code",
      accessorKey: "code",
      sortable: true,
      cell: (l) => (
        <span className="tabular-nums font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-xs">
          {l.code}
        </span>
      ),
    },
    {
      header: lang === "gu" ? "ખાતાનું નામ" : "Account Name",
      accessorKey: "name",
      sortable: true,
      cell: (l) => (
        <div>
          <div className="font-bold text-slate-900">{l.name}</div>
          {lang === "gu" && l.nameGujarati && (
            <div className="text-[11px] font-medium text-slate-500">
              {l.nameGujarati}
            </div>
          )}
        </div>
      ),
    },
    {
      header: lang === "gu" ? "જૂથ / વર્ગ" : "Ledger Group",
      accessorKey: "groupId",
      sortable: true,
      cell: (l) => (
        <div>
          <div className="font-semibold text-slate-700 text-xs">
            {l.group?.name || "Standard Group"}
          </div>
          {l.group?.nature && (
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              {l.group.nature}
            </span>
          )}
        </div>
      ),
    },
    {
      header: lang === "gu" ? "શરૂઆતની સિલક (₹)" : "Opening Balance",
      accessorKey: "openingBalance",
      sortable: true,
      className: "text-right",
      cell: (l) => (
        <span className="tabular-nums text-slate-700 text-xs">
          ₹{Math.abs(Number(l.openingBalance || 0)).toLocaleString("en-IN", { minimumFractionDigits: 2 })}{" "}
          <span className="text-[10px] text-slate-400 font-sans">
            {getLedgerOpeningSide(l)}
          </span>
        </span>
      ),
    },
    {
      header: lang === "gu" ? "વર્તમાન સિલક (Live Balance)" : "Current Balance",
      accessorKey: "currentBalance",
      sortable: true,
      className: "text-right",
      cell: (l) => {
        const bal = Number(l.currentBalance ?? l.openingBalance ?? 0);
        const side = getLedgerCurrentSide(l);
        const isDr = side === "Dr.";
        return (
          <span
            className={`tabular-nums font-bold text-sm ${
              isDr ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            ₹{Math.abs(bal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}{" "}
            <span className="text-[10px] font-sans font-semibold">
              {side}
            </span>
          </span>
        );
      },
    },
    {
      header: lang === "gu" ? "સ્થિતિ" : "Status",
      accessorKey: "isActive",
      cell: (l) => (
        <StatusBadge status={l.isActive ? "ACTIVE" : "INACTIVE"} />
      ),
    },
    {
      header: lang === "gu" ? "ક્રિયા" : "Action",
      className: "text-right",
      cell: (l) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setSelectedLedgerForEntries(l)}
            className="p-1.5 text-[13px] text-primary hover:bg-primary/10 rounded-lg font-medium transition-colors cursor-pointer"
            title="View Voucher Entries"
          >
            {lang === "gu" ? "વાઉચર વિગત" : "View Entries"}
          </button>
          <button
            onClick={() => {
              setEditingLedger(l);
              setEditFormData({
                name: l.name,
                nameGujarati: l.nameGujarati || "",
                isActive: l.isActive,
              });
              setEditError(null);
            }}
            className="p-1.5 text-[13px] text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
            title="Edit Ledger"
          >
            {lang === "gu" ? "સુધારો" : "Edit"}
          </button>
          <button
            onClick={() => handleToggleStatus(l)}
            className={`p-1.5 text-xs rounded-lg font-semibold transition-colors ${
              l.isActive
                ? "text-rose-600 hover:bg-rose-50"
                : "text-emerald-600 hover:bg-emerald-50"
            }`}
            title={l.isActive ? "Deactivate" : "Activate"}
          >
            {l.isActive
              ? lang === "gu" ? "નિષ્ક્રિય" : "Disable"
              : lang === "gu" ? "સક્રિય" : "Enable"}
          </button>
        </div>
      ),
    },
  ];

  const handleReportSort = (key: string) => {
    setReportSort((prev) =>
      prev && prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
    setReportPage(1);
  };

  useEffect(() => {
    setReportPage(1);
  }, [activeTab, groupFilter, searchTerm]);

  const sortedReportLedgers = useMemo(() => {
    if (!reportSort) return filteredLedgers;
    const dir = reportSort.dir === "asc" ? 1 : -1;
    return [...filteredLedgers].sort((a, b) => {
      switch (reportSort.key) {
        case "code":
          return String(a.code || "").localeCompare(String(b.code || "")) * dir;
        case "name":
          return String(a.name || "").localeCompare(String(b.name || "")) * dir;
        case "group":
          return String(a.group?.name || "").localeCompare(String(b.group?.name || "")) * dir;
        case "opening":
          return (Number(a.openingBalance || 0) - Number(b.openingBalance || 0)) * dir;
        case "current":
          return (
            (Number(a.currentBalance ?? a.openingBalance ?? 0) -
              Number(b.currentBalance ?? b.openingBalance ?? 0)) *
            dir
          );
        default:
          return 0;
      }
    });
  }, [filteredLedgers, reportSort]);

  const reportPagination = useMemo(() => {
    const totalEntries = sortedReportLedgers.length;
    if (isPrintingReport) {
      return { rows: sortedReportLedgers, safePage: 1, totalEntries };
    }
    const totalPages = Math.max(1, Math.ceil(totalEntries / reportPageSize));
    const safePage = Math.min(Math.max(1, reportPage), totalPages);
    const start = (safePage - 1) * reportPageSize;
    return {
      rows: sortedReportLedgers.slice(start, start + reportPageSize),
      safePage,
      totalEntries,
    };
  }, [sortedReportLedgers, reportPage, reportPageSize, isPrintingReport]);

  const buildExportRows = useCallback(() => {
    return sortedReportLedgers.map((l) => {
      const opAmt = Math.abs(Number(l.openingBalance || 0));
      const opType = getLedgerOpeningSide(l);
      const curAmt = Math.abs(Number(l.currentBalance ?? l.openingBalance ?? 0));
      const curType = getLedgerCurrentSide(l);
      return {
        code: l.code || "Auto",
        name: l.name,
        groupName: l.group?.name || "Standard Group",
        nature: l.group?.nature || "—",
        openingBalance: `${opAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${opType}`,
        openingType: opType,
        currentBalance: `${curAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curType}`,
        currentType: curType,
        status: l.isActive ? "Active" : "Inactive",
      };
    });
  }, [sortedReportLedgers]);

  const handleDownloadReportExcel = async () => {
    setIsExportingReportExcel(true);
    setError(null);
    try {
      const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
      const rows = buildExportRows();
      await executeExport(
        "xlsx",
        [
          { header: "Account Code", key: "code", type: "string", width: 16 },
          { header: "Account Name", key: "name", type: "string", width: 28 },
          { header: "Ledger Group", key: "groupName", type: "string", width: 24 },
          { header: "Nature", key: "nature", type: "string", width: 14 },
          { header: "Opening Balance", key: "openingBalance", type: "string", width: 20, align: "right" },
          { header: "Opening Dr./Cr.", key: "openingType", type: "string", width: 14, align: "center" },
          { header: "Current Balance", key: "currentBalance", type: "string", width: 20, align: "right" },
          { header: "Current Dr./Cr.", key: "currentType", type: "string", width: 14, align: "center" },
          { header: "Status", key: "status", type: "string", width: 12 },
        ],
        rows,
        {
          title: "General Ledger & Chart of Accounts",
          companyName,
          companyGstin: currentCompany?.gstin,
          fileName: "general-ledger-accounts",
          sheetName: "General Ledger",
          generatedAt: getTodayDate(),
        }
      );
    } catch (err: any) {
      setError(err?.message || "Excel export failed.");
    } finally {
      setIsExportingReportExcel(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-fade-in text-xs font-semibold">
          <Check className="w-4 h-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isReportRoute ? (
        <UniversalReportLayout
          header={{
            title: lang === "gu" ? "સામાન્ય ખાતાવહી (General Ledger)" : "General Ledger & Chart of Accounts",
            subtitle:
              lang === "gu"
                ? "રોકડ, બેંક, ગ્રાહકો, સપ્લાયર્સ અને ખર્ચના ખાતાઓનું લાઈવ સિલક સંચાલન"
                : "Live balances, double-entry ledger accounts, and chart of accounts register",
            backHref: "/reports",
            backLabel: "Reports Directory",
            rootLabel: "Reports",
            rootHref: "/reports",
            rightExtra: (
              <div className="flex items-center flex-wrap gap-2">
                {ledgers.length === 0 && (
                  <button
                    onClick={handleSeedCOA}
                    disabled={isSeeding}
                    className="h-8 px-3 text-[12.5px] font-medium text-[#B47B27] bg-[#FFF5E5] hover:bg-[#FDEBD0] border border-[#E7D4B2] rounded-[8px] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isSeeding ? "Seeding..." : "Seed Chart of Accounts"}</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setFormData({
                      code: `ACC-${Date.now().toString().slice(-4)}`,
                      name: "",
                      nameGujarati: "",
                      groupId: groups[0]?.id || "",
                      openingBalance: 0,
                      openingBalanceType: "DEBIT",
                    });
                    setFormError(null);
                    setIsCreateModalOpen(true);
                  }}
                  className="h-8 px-3 text-[12.5px] font-medium text-white bg-[#397DBB] hover:bg-[#286BA9] rounded-[8px] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>+</span>
                  <span>{lang === "gu" ? "નવું ખાતું બનાવો" : "Create New Ledger"}</span>
                </button>
              </div>
            ),
            actions: {
              onShareCa: () => setIsCaModalOpen(true),
              onEmailExcel: () => setIsEmailModalOpen(true),
              onDownload: handleDownloadReportExcel,
              isDownloading: isExportingReportExcel,
              onPrint: handlePrintReport,
            },
          }}
          summaryMetrics={[
            {
              id: "gl-cash",
              label: lang === "gu" ? "કુલ રોકડ સિલક" : "Cash in Hand",
              value: formatCashBankWithDrCr(kpis.cashTotal),
              subtext: lang === "gu" ? "રોકડ ખાતાઓની કુલ સિલક" : "Sum of cash registers",
              tone: "green",
              icon: <Banknote className="w-4 h-4" strokeWidth={1.8} />,
            },
            {
              id: "gl-bank",
              label: lang === "gu" ? "કુલ બેંક સિલક" : "Total Bank Balances",
              value: formatCashBankWithDrCr(kpis.bankTotal),
              subtext: lang === "gu" ? "તમામ બેંક ખાતાઓની સિલક" : "Sum across active banks",
              tone: "blue",
              icon: <Landmark className="w-4 h-4" strokeWidth={1.8} />,
            },
            {
              id: "gl-active",
              label: lang === "gu" ? "કુલ સક્રિય ખાતાઓ" : "Active Ledgers",
              value: `${kpis.activeCount} / ${kpis.totalCount}`,
              subtext: lang === "gu" ? "સંચાલનમાં રહેલ ખાતાઓ" : "Active ledger accounts",
              tone: "purple",
              icon: <FileText className="w-4 h-4" strokeWidth={1.8} />,
            },
            {
              id: "gl-groups",
              label: lang === "gu" ? "ખાતાવહી ગ્રૂપ્સ" : "Account Groups",
              value: groups.length,
              subtext: lang === "gu" ? "નામા પેટા જૂથો" : "Standard balance sheet groups",
              tone: "amber",
              icon: <FolderTree className="w-4 h-4" strokeWidth={1.8} />,
            },
          ]}
          subNavigation={
            <div className="bg-white p-2.5 sm:px-3.5 rounded-[10px] border border-[#DCE3EC] shadow-[0_1px_3px_rgba(30,50,80,0.035)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "ALL", label: lang === "gu" ? "બધા (All)" : "All Ledgers" },
                  { id: "BANK", label: lang === "gu" ? "બેંક ખાતા" : "Banks" },
                  { id: "CASH", label: lang === "gu" ? "રોકડ ખાતા" : "Cash" },
                  { id: "EXPENSE", label: lang === "gu" ? "ખર્ચાઓ" : "Expenses" },
                  { id: "INCOME", label: lang === "gu" ? "આવક / વેચાણ" : "Income" },
                  { id: "CUSTOMERS_SUPPLIERS", label: lang === "gu" ? "ગ્રાહક / સપ્લાયર" : "Parties" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? "bg-[#397DBB] text-white border-[#397DBB]"
                        : "bg-white text-[#43536A] border-[#DCE3EC] hover:bg-[#F6F8FB]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#8A96A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={lang === "gu" ? "ખાતું શોધો..." : "Search accounts..."}
                    className="w-full h-10 text-[13px] pl-8 pr-3 bg-white border border-[#DCE3EC] rounded-[8px] text-[#243247] focus:border-[#397DBB] outline-none"
                  />
                </div>
                <div className="w-full sm:w-[190px]">
                  <CustomSelect
                    size="md"
                    value={groupFilter}
                    onChange={(val: any) => setGroupFilter(val)}
                    options={[
                      { value: "ALL", label: lang === "gu" ? "બધા જૂથ (All Groups)" : "All Groups" },
                      ...groups.map((g) => ({ value: g.id, label: g.name })),
                    ]}
                    triggerClassName="rounded-[8px] h-10 border-[#DCE3EC] bg-white text-[13px]"
                  />
                </div>
              </div>
            </div>
          }
        >
          <ReportPrintHeader
            title="General Ledger & Chart of Accounts"
            company={currentCompany}
            financialYear={currentFY?.name || "2026-27"}
          />

          {error && (
            <div className="p-3 bg-[#FCEEEE] border border-[#E7C8C8] rounded-[9px] text-[13px] text-[#C75B5B] font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isLoading ? (
            <ReportLoadingState title="Loading ledger accounts..." />
          ) : (
            <div className="accounting-report-grid border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] bg-white">
              <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
                <DraggableReportTable storageKey="general-ledger-report-1">
                  <table className="w-full min-w-[820px] text-left border-collapse">
                    <thead>
                      <tr>
                        <SortableTh label={lang === "gu" ? "ખાતા કોડ" : "Account Code"} sortKey="code" sortConfig={reportSort} onSort={handleReportSort} />
                        <SortableTh label={lang === "gu" ? "ખાતાનું નામ" : "Account Name"} sortKey="name" sortConfig={reportSort} onSort={handleReportSort} />
                        <SortableTh label={lang === "gu" ? "જૂથ / વર્ગ" : "Ledger Group"} sortKey="group" sortConfig={reportSort} onSort={handleReportSort} />
                        <SortableTh label={lang === "gu" ? "શરૂઆતની સિલક (₹)" : "Opening Balance"} sortKey="opening" sortConfig={reportSort} onSort={handleReportSort} align="right" />
                        <SortableTh label={lang === "gu" ? "વર્તમાન સિલક" : "Current Balance"} sortKey="current" sortConfig={reportSort} onSort={handleReportSort} align="right" />
                        <th className="text-center">{lang === "gu" ? "સ્થિતિ" : "Status"}</th>
                        <th className="text-right">{lang === "gu" ? "ક્રિયા" : "Action"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportPagination.rows.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-[#8A96A8]">
                            {lang === "gu" ? "કોઈ ખાતા મળ્યા નથી" : "No ledger accounts match your search"}
                          </td>
                        </tr>
                      ) : (
                        reportPagination.rows.map((l) => {
                          const bal = Number(l.currentBalance ?? l.openingBalance ?? 0);
                          const openingSide = getLedgerOpeningSide(l);
                          const currentSide = getLedgerCurrentSide(l);
                          const isDr = currentSide === "Dr.";
                          return (
                            <tr
                              key={l.id}
                              onClick={() => setSelectedLedgerForEntries(l)}
                              className="cursor-pointer"
                            >
                              <td className="tabular-nums font-medium text-[#397DBB]">{l.code || "Auto"}</td>
                              <td>
                                <div className="font-medium text-[#243247]">{l.name}</div>
                                {lang === "gu" && l.nameGujarati && (
                                  <div className="text-[11px] text-[#66758A]">{l.nameGujarati}</div>
                                )}
                              </td>
                              <td>
                                <div className="text-[#243247]">{l.group?.name || "Standard Group"}</div>
                                {l.group?.nature && (
                                  <span className="text-[11px] text-[#8A96A8] uppercase">{l.group.nature}</span>
                                )}
                              </td>
                              <td className="text-right tabular-nums text-[#66758A]">
                                {formatReportInr(Math.abs(Number(l.openingBalance || 0)))}{" "}
                                <span className="text-[11px]">{openingSide}</span>
                              </td>
                              <td className={`text-right tabular-nums font-medium ${isDr ? "text-[#27966A]" : "text-[#C75B5B]"}`}>
                                {formatReportInr(Math.abs(bal))}{" "}
                                <span className="text-[11px]">{currentSide}</span>
                              </td>
                              <td className="text-center">
                                <ReportStatusBadge
                                  status={l.isActive ? "Active" : "Inactive"}
                                  tone={l.isActive ? "paid" : "cancelled"}
                                />
                              </td>
                              <td className="text-right" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedLedgerForEntries(l)}
                                    className="px-2 py-1 text-[12px] text-[#397DBB] hover:bg-[#EAF2FA] rounded-[6px] font-medium transition-colors cursor-pointer"
                                  >
                                    {lang === "gu" ? "વાઉચર વિગત" : "View Entries"}
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingLedger(l);
                                      setEditFormData({
                                        name: l.name,
                                        nameGujarati: l.nameGujarati || "",
                                        isActive: l.isActive,
                                      });
                                      setEditError(null);
                                    }}
                                    className="px-2 py-1 text-[12px] text-[#43536A] hover:bg-[#F6F8FB] rounded-[6px] font-medium transition-colors cursor-pointer"
                                  >
                                    {lang === "gu" ? "સુધારો" : "Edit"}
                                  </button>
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
                currentPage={reportPagination.safePage}
                pageSize={reportPageSize}
                totalEntries={reportPagination.totalEntries}
                onPageChange={setReportPage}
                onPageSizeChange={(s) => {
                  setReportPageSize(s);
                  setReportPage(1);
                }}
                lang={lang}
              />
            </div>
          )}
          <ReportPrintFooter />
        </UniversalReportLayout>
      ) : (
        <>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-border shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/finance/vouchers"
              className="text-xs font-semibold text-muted hover:text-primary flex items-center gap-1"
            >
              <span>←</span>
              <span>{lang === "gu" ? "રોજમેળ & વાઉચરો" : "Cash Book & Vouchers"}</span>
            </Link>
          </div>
          <h1 className="typo-page-title text-[#182230]">
            {lang === "gu"
              ? "બેંક ખાતા અને ખાતાવહી (Bank & Ledger Accounts)"
              : "Bank & Ledger Accounts Register"}
          </h1>
          <p className="typo-page-subtitle text-muted mt-1">
            {lang === "gu"
              ? "રોકડ, બેંક, ગ્રાહકો, સપ્લાયર્સ અને ખર્ચના ખાતાઓનું લાઈવ સિલક સંચાલન"
              : "Live balances, double-entry accounts, and chart of accounts management"}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {ledgers.length === 0 && (
            <button
              onClick={handleSeedCOA}
              disabled={isSeeding}
              className="h-9 px-3.5 text-[13px] font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-700" />
              <span>{isSeeding ? "Seeding..." : "Seed Standard Chart of Accounts"}</span>
            </button>
          )}

          <button
            onClick={() => {
              setFormData({
                code: `ACC-${Date.now().toString().slice(-4)}`,
                name: "",
                nameGujarati: "",
                groupId: groups[0]?.id || "",
                openingBalance: 0,
                openingBalanceType: "DEBIT",
              });
              setFormError(null);
              setIsCreateModalOpen(true);
            }}
            className="h-9 px-3.5 text-[13px] font-medium text-white bg-primary hover:bg-primary-hover active:bg-primary-pressed rounded-xl shadow-card hover:shadow-hover transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>+</span>
            <span>{lang === "gu" ? "નવું ખાતું બનાવો" : "Create New Ledger"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>{lang === "gu" ? "કુલ રોકડ સિલક" : "Cash in Hand"}</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Banknote className="w-4 h-4 text-emerald-600" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCashBankWithDrCr(kpis.cashTotal)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">
            {lang === "gu" ? "રોકડ ખાતાઓની કુલ સિલક" : "Sum of all cash registers"}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>{lang === "gu" ? "કુલ બેંક સિલક" : "Total Bank Balances"}</span>
            <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Landmark className="w-4 h-4 text-blue-600" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCashBankWithDrCr(kpis.bankTotal)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">
            {lang === "gu" ? "તમામ બેંક ખાતાઓની સિલક" : "Sum across all active banks"}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>{lang === "gu" ? "કુલ સક્રિય ખાતાઓ" : "Active Ledgers"}</span>
            <span className="p-1.5 bg-violet-50 text-violet-600 rounded-lg">
              <FileText className="w-4 h-4 text-violet-600" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {kpis.activeCount} <span className="text-sm font-normal text-slate-400">/ {kpis.totalCount}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">
            {lang === "gu" ? "સંચાલનમાં રહેલ ખાતાઓ" : "Active ledger accounts"}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>{lang === "gu" ? "ખાતાવહી ગ્રૂપ્સ" : "Chart of Accounts Groups"}</span>
            <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <FolderTree className="w-4 h-4 text-amber-600" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {groups.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">
            {lang === "gu" ? "નામા પેટા જૂથો" : "Standard balance sheet groups"}
          </p>
        </div>
      </div>

      {/* Filter and Tab Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "ALL" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {lang === "gu" ? "બધા (All)" : "All Ledgers"}
          </button>
          <button
            onClick={() => setActiveTab("BANK")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "BANK" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Landmark className="w-3.5 h-3.5 text-blue-600" />
            <span>{lang === "gu" ? "બેંક ખાતા" : "Banks"}</span>
          </button>
          <button
            onClick={() => setActiveTab("CASH")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "CASH" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Banknote className="w-3.5 h-3.5 text-emerald-600" />
            <span>{lang === "gu" ? "રોકડ ખાતા" : "Cash"}</span>
          </button>
          <button
            onClick={() => setActiveTab("EXPENSE")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "EXPENSE" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Receipt className="w-3.5 h-3.5 text-rose-600" />
            <span>{lang === "gu" ? "ખર્ચાઓ" : "Expenses"}</span>
          </button>
          <button
            onClick={() => setActiveTab("INCOME")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "INCOME" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>{lang === "gu" ? "આવક / વેચાણ" : "Income"}</span>
          </button>
          <button
            onClick={() => setActiveTab("CUSTOMERS_SUPPLIERS")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "CUSTOMERS_SUPPLIERS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-violet-600" />
            <span>{lang === "gu" ? "ગ્રાહક / સપ્લાયર" : "Parties"}</span>
          </button>
        </div>

        {/* Search and Group Dropdown */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px]">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-slate-400" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === "gu" ? "ખાતું શોધો..." : "Search accounts..."}
              className="w-full text-[13px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none h-10"
            />
          </div>

          <div className="w-full sm:w-[200px]">
            <CustomSelect
              size="md"
              value={groupFilter}
              onChange={(val: any) => setGroupFilter(val)}
              options={[
                { value: "ALL", label: lang === "gu" ? "બધા જૂથ (All Groups)" : "All Groups" },
                ...groups.map((g) => ({ value: g.id, label: g.name })),
              ]}
              triggerClassName="rounded-xl h-10 border-slate-200 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* Main Ledgers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredLedgers}
          isLoading={isLoading}
          onRowClick={(l) => setSelectedLedgerForEntries(l)}
          searchPlaceholder={lang === "gu" ? "ખાતા કોડ અથવા નામ શોધો..." : "Search ledgers..."}
        />
      </div>
        </>
      )}

      {/* Create Ledger Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={lang === "gu" ? "નવું ખાતું બનાવો (Create Ledger)" : "Create Ledger Account"}
      >
        <form onSubmit={handleCreateLedger} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                {lang === "gu" ? "ખાતા કોડ *" : "Account Code *"}
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl tabular-nums font-normal text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                {lang === "gu" ? "લેજર જૂથ (Group) *" : "Ledger Group *"}
              </label>
              <CustomCombobox
                required
                value={formData.groupId}
                onChange={(val: any) => setFormData({ ...formData, groupId: val })}
                options={groups.map((g) => ({
                  value: g.id,
                  label: `${g.name} (${g.nature || "ASSET"})`,
                  group: g.nature || "General",
                }))}
                placeholder="Select ledger group..."
                searchPlaceholder="Search group..."
                triggerClassName="rounded-xl h-10 border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
              {lang === "gu" ? "ખાતાનું નામ (ઇંગ્લિશમાં) *" : "Account Name (English) *"}
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. HDFC Current A/c, State Bank of India, Office Rent"
              className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-normal text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
            />
          </div>

          {lang === "gu" && (
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                ખાતાનું નામ (ગુજરાતીમાં)
              </label>
              <input
                type="text"
                value={formData.nameGujarati}
                onChange={(e) => setFormData({ ...formData, nameGujarati: e.target.value })}
                placeholder="દા.ત. એચડીએફસી બેંક ખાતું, દુકાન ભાડું"
                className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                {lang === "gu" ? "શરૂઆતની સિલક (₹)" : "Opening Balance (₹)"}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.openingBalance === 0 || formData.openingBalance === ("" as any) ? "" : formData.openingBalance}
                onChange={(e) => setFormData({ ...formData, openingBalance: e.target.value === "" ? ("" as any) : Number(e.target.value) })}
                placeholder="0.00"
                className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl tabular-nums font-normal text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                {lang === "gu" ? "સિલક પ્રકાર" : "Balance Type"}
              </label>
              <CustomSelect
                value={formData.openingBalanceType}
                onChange={(val: any) => setFormData({ ...formData, openingBalanceType: val })}
                options={[
                  { value: "DEBIT", label: lang === "gu" ? "ઉધાર (Dr - મિલકત/બેંક/ખર્ચ)" : "DEBIT (Dr - Asset/Bank/Expense)" },
                  { value: "CREDIT", label: lang === "gu" ? "જમા (Cr - દેવું/આવક)" : "CREDIT (Cr - Liability/Income)" },
                ]}
                triggerClassName="rounded-xl h-10 border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {lang === "gu" ? "રદ કરો" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-[13px] font-medium text-white bg-primary hover:bg-primary-hover active:bg-primary-pressed rounded-xl shadow-card transition-all flex items-center gap-2"
            >
              {isSubmitting && (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              <span>{lang === "gu" ? "ખાતું સાચવો" : "Save Account"}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Ledger Modal */}
      <Modal
        isOpen={!!editingLedger}
        onClose={() => setEditingLedger(null)}
        title={
          editingLedger
            ? `${lang === "gu" ? "ખાતામાં ફેરફાર" : "Edit Account"} - ${editingLedger.code}`
            : ""
        }
      >
        {editingLedger && (
          <form onSubmit={handleUpdateLedger} className="space-y-4">
            {editError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                {lang === "gu" ? "ખાતાનું નામ (ઇંગ્લિશમાં) *" : "Account Name (English) *"}
              </label>
              <input
                type="text"
                required
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-normal text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
              />
            </div>

            {lang === "gu" && (
              <div>
                <label className="block text-[12px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                  ખાતાનું નામ (ગુજરાતીમાં)
                </label>
                <input
                  type="text"
                  value={editFormData.nameGujarati}
                  onChange={(e) => setEditFormData({ ...editFormData, nameGujarati: e.target.value })}
                  className="w-full text-[13px] p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 focus:bg-white focus:border-primary outline-none h-10"
                />
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="editIsActive"
                checked={editFormData.isActive}
                onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                className="rounded border-slate-300 text-primary focus:ring-primary w-4 h-4"
              />
              <label htmlFor="editIsActive" className="text-[12px] font-medium text-slate-800">
                {lang === "gu" ? "આ ખાતું સક્રિય છે (Active)" : "Account is active for transactions"}
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingLedger(null)}
                className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                {lang === "gu" ? "રદ કરો" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={isEditing}
                className="px-6 py-2.5 text-[13px] font-medium text-white bg-primary hover:bg-primary-hover active:bg-primary-pressed rounded-xl shadow-card transition-all flex items-center gap-2"
              >
                {isEditing && (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                <span>{lang === "gu" ? "ફેરફાર સાચવો" : "Update Account"}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {isReportRoute && isCaModalOpen && (
        <CaSharingModal
          isOpen={isCaModalOpen}
          onClose={() => setIsCaModalOpen(false)}
          lang={lang}
          companyName={currentCompany?.tradeName || currentCompany?.legalName || "My Business"}
          reportName="General Ledger & Chart of Accounts"
          onSendReportEmail={async (to, caName) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const result = await sendAppEmail({
              to, category: "report", companyName,
              subject: `General Ledger & Chart of Accounts — ${companyName}`,
              heading: "General Ledger & Chart of Accounts",
              intro: `${companyName} has shared the attached ledger report with ${caName || "your CA"}.`,
              details: [{ label: "Accounts", value: String(sortedReportLedgers.length) }],
              note: "The complete Excel ledger report is attached.", text: "Attached: General Ledger Excel report.",
              attachments: [buildSpreadsheetAttachment({ filename: "General-Ledger-Chart-of-Accounts", sheetName: "General Ledger", rows: buildExportRows() })],
            });
            if (!result.delivered) throw new Error(result.message || "Email delivery was not confirmed.");
          }}
        />
      )}

      {isReportRoute && isEmailModalOpen && (
        <EmailExcelModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          reportName="General Ledger & Chart of Accounts"
          lang={lang}
          onSendEmail={async (email, notes) => {
            const companyName = currentCompany?.tradeName || currentCompany?.legalName || "myownbillbook";
            const result = await sendAppEmail({
              to: email,
              category: "report",
              companyName,
              subject: `General Ledger & Chart of Accounts — ${companyName}`,
              heading: "General Ledger & Chart of Accounts",
              intro: notes?.trim() || `${companyName} has shared the General Ledger report with you.`,
              details: [
                { label: "Report", value: "General Ledger & Chart of Accounts" },
                { label: "Accounts", value: `${sortedReportLedgers.length} ledger accounts` },
                { label: "Business", value: companyName },
              ],
              note: "The complete Excel ledger report is attached to this email.",
              text: `Please find attached the General Ledger & Chart of Accounts report from ${companyName}.`,
              attachments: [buildSpreadsheetAttachment({
                filename: "General-Ledger-Chart-of-Accounts",
                sheetName: "General Ledger",
                rows: buildExportRows(),
              })],
            });
            if (result && result.delivered === false) {
              throw new Error(result.message || "Email was not delivered. Configure SMTP on the server.");
            }
          }}
        />
      )}

      <LedgerVoucherEntriesModal
        isOpen={Boolean(selectedLedgerForEntries)}
        onClose={() => setSelectedLedgerForEntries(null)}
        account={selectedLedgerForEntries}
      />
    </div>
  );
}
