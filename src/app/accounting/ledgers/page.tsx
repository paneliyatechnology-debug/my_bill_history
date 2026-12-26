"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/auth-context";
import { apiClient, extractList } from "../../../lib/api-client";
import { Modal } from "../../../components/ui/modal";
import { StatusBadge } from "../../../components/ui/badge";
import { DataTable, ColumnDef } from "../../../components/ui/data-table";
import { CustomSelect, CustomCombobox } from "../../../components/ui/dropdown-system";
import { LedgerVoucherEntriesModal } from "@/components/accounting/ledger-voucher-entries-modal";
import { executeExport } from "@/lib/export/export-engine";
import { getTodayDate } from "@/lib/date-utils";

interface LedgerAccount {
  id: string;
  code?: string;
  name: string;
  nameGujarati?: string;
  groupId: string;
  partyId?: string;
  group?: { name: string; nature?: string; classification?: string };
  openingBalance: number;
  openingType: "DR" | "CR";
  currentBalance?: number;
  isActive: boolean;
}

interface GroupOption {
  id: string;
  name: string;
}

type LedgerAccountApiResponse = Omit<Partial<LedgerAccount>, "openingType"> & {
  openingType?: "DR" | "CR";
  openingBalanceType?: "DEBIT" | "CREDIT" | "DR" | "CR";
};

function normalizeLedgerAccount(account: LedgerAccountApiResponse): LedgerAccount {
  const rawOpeningType = account.openingType || account.openingBalanceType || "DR";
  return {
    id: account.id || "",
    code: account.code?.trim() || undefined,
    name: account.name || "Unnamed ledger",
    nameGujarati: account.nameGujarati,
    groupId: account.groupId || "",
    group: account.group,
    partyId: account.partyId,
    openingBalance: Number(account.openingBalance || 0),
    openingType: rawOpeningType === "CREDIT" || rawOpeningType === "CR" ? "CR" : "DR",
    currentBalance: account.currentBalance == null ? undefined : Number(account.currentBalance),
    isActive: account.isActive !== false,
  };
}

function getCurrentBalanceSide(account: LedgerAccount): "Dr." | "Cr." {
  const nature = account.group?.nature?.toUpperCase();
  const normalSide = nature === "LIABILITY" || nature === "EQUITY" || nature === "INCOME"
    ? "Cr."
    : "Dr.";
  const balance = Number(account.currentBalance ?? account.openingBalance ?? 0);

  if (balance >= 0) return normalSide;
  return normalSide === "Dr." ? "Cr." : "Dr.";
}

function formatOpeningTypeLabel(type?: string): "Dr." | "Cr." {
  return type === "CR" || type === "CREDIT" ? "Cr." : "Dr.";
}

export default function LedgersPage() {
  const router = useRouter();
  const { lang, tenantContext } = useAuth();
  const [ledgers, setLedgers] = useState<LedgerAccount[]>([]);
  const [groups, setGroups] = useState<GroupOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [specialFilter, setSpecialFilter] = useState<string>("ALL");
  const [selectedLedgerForEntries, setSelectedLedgerForEntries] = useState<LedgerAccount | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const f = sp.get("filter") || sp.get("type");
      if (f) setSpecialFilter(f.toLowerCase());
    }
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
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

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchAllLedgers = async () => {
        const all: LedgerAccountApiResponse[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const res: any = await apiClient.get("/accounting/ledgers", { limit: 1000, page });
          const batch = extractList<LedgerAccountApiResponse>(res);
          all.push(...batch);
          totalPages = Number(res?.totalPages || 1);
          page++;
        } while (page <= totalPages && page <= 20);
        return all;
      };
      const [allLedgers, groupsRes]: any = await Promise.all([
        fetchAllLedgers(),
        apiClient.get("/accounting/groups"),
      ]);
      setLedgers(allLedgers.map(normalizeLedgerAccount));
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

  const handleCreateLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    const openingBal = Number(formData.openingBalance) || 0;
    if (openingBal < 0) {
      setFormError("Opening balance cannot be negative. Use Debit/Credit type to indicate direction.");
      return;
    }
    setIsSubmitting(true);

    try {
      await apiClient.post(
        "/accounting/ledgers",
        {
          code: formData.code,
          name: formData.name,
          nameGujarati: formData.nameGujarati || undefined,
          groupId: formData.groupId || (groups[0]?.id as string),
          openingBalance: openingBal,
          openingType: formData.openingBalanceType === "DEBIT" ? "DR" : "CR",
        },
        undefined,
        `ledger-create-${formData.code}-${Date.now()}`,
      );

      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      setFormError(err.message || "Failed to create ledger account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = ledgers.filter((l) => {
    if (specialFilter === "cash_bank") {
      const isCashOrBank =
        Boolean((l as any).isCashLedger) ||
        Boolean((l as any).isBankLedger) ||
        l.group?.name?.toLowerCase().includes("cash") ||
        l.group?.name?.toLowerCase().includes("bank");
      if (!isCashOrBank) return false;
    }
    if (groupFilter !== "ALL" && l.groupId !== groupFilter) return false;
    return true;
  });

  const columns: ColumnDef<LedgerAccount>[] = [
    {
      header: lang === "gu" ? "ખાતા કોડ" : "Account Code",
      accessorKey: "code",
      sortable: true,
      cell: (l) => (
        l.code ? (
          <span className="typo-invoice-no text-slate-800">{l.code}</span>
        ) : (
          <span title="This is an automatically created party ledger without a manual account code." className="text-[11px] font-semibold text-slate-500">Auto</span>
        )
      ),
    },
    {
      header: lang === "gu" ? "ખાતાનું નામ" : "Account Name",
      accessorKey: "name",
      sortable: true,
      cell: (l) => (
        <div>
          <div className="typo-table-td font-medium text-slate-900">{l.name}</div>
          {lang === "gu" && l.nameGujarati && (
            <div className="text-[11px] font-normal text-slate-500">
              {l.nameGujarati}
            </div>
          )}
        </div>
      ),
    },
    {
      header: lang === "gu" ? "જૂથ" : "Ledger Group",
      accessorKey: "groupId",
      sortable: true,
      cell: (l) => (
        <span className="typo-table-td text-slate-600">{l.group?.name || "Standard Group"}</span>
      ),
    },
    {
      header: lang === "gu" ? "શરૂઆતની સિલક (₹)" : "Opening Balance (₹)",
      accessorKey: "openingBalance",
      sortable: true,
      align: "right",
      className: "text-right",
      headerClassName: "whitespace-nowrap",
      cell: (l) => (
        <span className="typo-table-amount text-slate-800">
          ₹{Math.abs(Number(l.openingBalance || 0)).toFixed(2)}{" "}
          <span className="text-[10px] text-slate-500 font-normal">
            {formatOpeningTypeLabel(l.openingType)}
          </span>
        </span>
      ),
    },
    {
      header: lang === "gu" ? "હાલની સિલક (₹)" : "Current Balance (₹)",
      accessorKey: "currentBalance",
      sortable: true,
      align: "right",
      className: "text-right",
      headerClassName: "whitespace-nowrap",
      cell: (l) => {
        const balance = Number(l.currentBalance ?? l.openingBalance ?? 0);
        const balanceType = getCurrentBalanceSide(l);
        return (
          <span className="typo-table-amount text-slate-800">
            ₹{Math.abs(balance).toFixed(2)}{" "}
            <span className="text-[10px] text-slate-500 font-normal">
              {balanceType}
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
      align: "right",
      className: "text-right",
      cell: (l) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedLedgerForEntries(l);
          }}
          className="px-2.5 py-1 text-xs font-semibold text-[#1677E8] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
        >
          {lang === "gu" ? "વાઉચર વિગત" : "View Entries"}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-[#E4EAF2] bg-white shadow-subtle">
        <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#1677E8]">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5V6.75A2.25 2.25 0 0 1 6.25 4.5h11.5A2.25 2.25 0 0 1 20 6.75V19.5M4 19.5h16M8 8h8m-8 3.5h8M8 15h3" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="typo-page-title leading-tight text-[#182230]">
                  {lang === "gu" ? "ખાતાઓનું રજિસ્ટર" : "Ledger Accounts"}
                </h1>
                {!isLoading && (
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {ledgers.length} {lang === "gu" ? "ખાતાઓ" : "accounts"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] text-[#667085]">
                {lang === "gu"
                  ? "ગ્રાહકો, સપ્લાયર્સ, બેંક, રોકડ અને ખર્ચના ખાતાઓનું સંચાલન કરો"
                  : "Manage customer, supplier, bank, cash, and expense accounts."}
              </p>
            </div>
          </div>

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
              setIsModalOpen(true);
            }}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1677E8] px-3.5 text-white shadow-xs transition-colors hover:bg-[#1268D3] active:bg-[#0D5FC4] w-full sm:w-auto"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[13px] font-semibold">{lang === "gu" ? "નવું ખાતું" : "Create Ledger"}</span>
          </button>
        </div>
        <div className="flex items-start gap-2 border-t border-[#EEF2F6] bg-[#F8FAFC] px-5 py-2.5 text-xs text-slate-600 sm:px-6">
          <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1677E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 9.75h.008v.008h-.008V9.75ZM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z" />
          </svg>
          <span>
            {lang === "gu"
              ? "Opening Balance શરૂઆતની દાખલ કરેલી સિલક છે; Current Balance માં posted invoices, receipts અને vouchers પછીની હાલની સિલક દેખાય છે."
              : "Opening Balance is entered at setup; Current Balance reflects posted invoices, receipts, and vouchers."}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {specialFilter === "cash_bank" && (
        <div className="flex items-center justify-between p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-800">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
            <span>
              {lang === "gu"
                ? "રોકડ અને બેંક ખાતા ફિલ્ટર સક્રિય છે (Cash & Bank Accounts Filter Active)"
                : "Filtered: Showing only Cash & Bank accounts"}
            </span>
          </div>
          <button
            onClick={() => setSpecialFilter("ALL")}
            className="text-xs font-bold text-sky-700 hover:text-sky-900 underline ml-2"
          >
            {lang === "gu" ? "બધા ખાતાઓ બતાવો" : "Show All Accounts"}
          </button>
        </div>
      )}

      {/* Main DataTable with Group Filter */}
      <DataTable<LedgerAccount>
        data={filtered}
        columns={columns}
        keyExtractor={(l) => l.id}
        searchPlaceholder={
          lang === "gu"
            ? "ખાતાનું નામ, કોડ થી શોધો..."
            : "Search ledger by name or code..."
        }
        searchKeys={["name", "code", "nameGujarati"]}
        defaultPageSize={10}
        isLoading={isLoading}
        onRowClick={(l) => {
          setSelectedLedgerForEntries(l);
        }}
        emptyMessage={
          lang === "gu"
            ? "કોઈ ખાતા મળ્યા નથી"
            : "No ledger accounts found. Click 'Create Ledger' to open an account."
        }
        exportFilename="ledgers_chart_of_accounts"
        onCustomExport={async (format, rows) => {
          const exportRows = rows.map((l) => {
            const opAmt = Math.abs(Number(l.openingBalance || 0));
            const opType = formatOpeningTypeLabel(l.openingType);
            const curAmt = Math.abs(Number(l.currentBalance ?? l.openingBalance ?? 0));
            const curType = getCurrentBalanceSide(l);
            return {
              code: l.code || "Auto",
              name: l.name,
              groupName: l.group?.name || "Standard Group",
              nature: l.group?.nature || "",
              openingBalance: `${opAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${opType}`,
              openingType: opType,
              currentBalance: `${curAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${curType}`,
              currentType: curType,
              status: l.isActive ? "Active" : "Inactive",
            };
          });
          await executeExport(
            format,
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
            exportRows,
            {
              title: "Ledger Accounts Report",
              fileName: "ledgers_chart_of_accounts",
              generatedAt: getTodayDate(),
            },
          );
        }}
        themeColor="saffron"
        toolbarChildren={
          groups.length > 0 ? (
            <div className="flex items-center gap-2 min-w-[200px]">
              <CustomSelect
                size="md"
                value={groupFilter}
                onChange={(val: any) => setGroupFilter(val)}
                options={[
                  { value: "ALL", label: lang === "gu" ? "તમામ જૂથ (All Groups)" : "All Ledger Groups" },
                  ...groups.map((g) => ({ value: g.id, label: g.name })),
                ]}
                triggerClassName="rounded-xl h-10 border-[#E5E7EB] bg-[#F8FAFC]"
              />
            </div>
          ) : undefined
        }
        mobileCardRender={(l) => (
          <div key={l.id || l.code} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="tabular-nums font-bold text-slate-800">{l.code || "Auto"}</span>
              <StatusBadge status={l.isActive ? "ACTIVE" : "INACTIVE"} />
            </div>
            <div>
              <div className="font-semibold text-slate-900">{l.name}</div>
              {lang === "gu" && l.nameGujarati && (
                <div className="text-xs text-slate-500">{l.nameGujarati}</div>
              )}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>{l.group?.name || "Standard Group"}</span>
              <span className="tabular-nums font-bold text-slate-900">
                ₹{Math.abs(Number(l.openingBalance || 0)).toFixed(2)}{" "}
                <span className="text-[10px] text-slate-500">
                  {formatOpeningTypeLabel(l.openingType)}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>{lang === "gu" ? "હાલની સિલક" : "Current Balance"}</span>
              <span className="tabular-nums font-bold text-slate-900">
                ₹{Math.abs(Number(l.currentBalance ?? l.openingBalance ?? 0)).toFixed(2)}{" "}
                <span className="text-[10px] text-slate-500">
                  {getCurrentBalanceSide(l)}
                </span>
              </span>
            </div>
          </div>
        )}
      />

      <LedgerVoucherEntriesModal
        isOpen={Boolean(selectedLedgerForEntries)}
        onClose={() => setSelectedLedgerForEntries(null)}
        account={selectedLedgerForEntries}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={lang === "gu" ? "નવું ખાતું ખોલો" : "Create Ledger Account"}
        titleGujarati="નામાનું ખાતું"
        maxWidth="md"
      >
        <form onSubmit={handleCreateLedger} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
              Account Code (optional)
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
              className="w-full text-[13px] p-2 bg-slate-50 border border-slate-300 rounded tabular-nums focus:bg-white h-10"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
              Account Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g. HDFC Bank Current A/c"
              className="w-full text-[13px] p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white h-10"
            />
          </div>

          {lang === "gu" && (
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
                નામ ગુજરાતીમાં (વૈકલ્પિક)
              </label>
              <input
                type="text"
                value={formData.nameGujarati}
                onChange={(e) =>
                  setFormData({ ...formData, nameGujarati: e.target.value })
                }
                placeholder="એચડીએફસી બેંક ખાતું"
                className="w-full text-[13px] p-2 bg-slate-50 border border-slate-300 rounded focus:bg-white h-10"
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
              Parent Ledger Group *
            </label>
            <CustomCombobox
              value={formData.groupId}
              onChange={(val: any) =>
                setFormData({ ...formData, groupId: val })
              }
              options={groups.map((g) => ({ value: g.id, label: g.name }))}
              placeholder="Select Parent Group..."
              searchPlaceholder="Search ledger group..."
              triggerClassName="rounded-lg h-10 border-slate-300 bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
                Opening Balance (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.openingBalance === 0 || formData.openingBalance === ("" as any) ? "" : formData.openingBalance}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    openingBalance: e.target.value === "" ? ("" as any) : Number(e.target.value),
                  })
                }
                placeholder="0.00"
                className="w-full text-[13px] p-2 bg-slate-50 border border-slate-300 rounded tabular-nums h-10"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 uppercase mb-1">
                Balance Type
              </label>
              <CustomSelect
                value={formData.openingBalanceType}
                onChange={(val: any) =>
                  setFormData({
                    ...formData,
                    openingBalanceType: val,
                  })
                }
                options={[
                  { value: "DEBIT", label: lang === "gu" ? "ઉધાર (Dr - Debit)" : "Debit (Dr)" },
                  { value: "CREDIT", label: lang === "gu" ? "જમા (Cr - Credit)" : "Credit (Cr)" },
                ]}
                triggerClassName="rounded-lg h-10 border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="h-9 px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-3.5 text-[13px] font-medium text-white bg-[#1677E8] hover:bg-[#1268D3] disabled:opacity-50 rounded-lg"
            >
              {isSubmitting ? "Saving..." : "Save Ledger"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
