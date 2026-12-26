"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  History,
  X,
  RefreshCw,
  Search,
  User,
  ArrowRight,
  Clock,
  ShieldCheck,
  ExternalLink,
  AlertCircle,
  Link2,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
  formatActivityAction,
  formatActivityModule,
  getActionToneClasses,
} from "@/lib/activity-formatter";
import {
  ActivityDetailDrawer,
  type ActivityChangeItem,
  type ActivityEventDetail,
} from "./activity-detail-drawer";

export interface DocumentHistoryItem {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userPhone?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  action: string;
  entityName: string;
  entityId: string;
  previousState?: any;
  newState?: any;
  changes?: ActivityChangeItem[];
  changesCount: number;
  ipAddress?: string;
  userAgent?: string | null;
  isRelatedEvent?: boolean;
  relatedLabel?: string | null;
}

export interface DocumentHistoryResponse {
  entityName: string;
  entityId: string;
  documentCreatedAt: string | null;
  documentUpdatedAt: string | null;
  total: number;
  contributors: string[];
  items: DocumentHistoryItem[];
}

const TECHNICAL_ID_KEYS = new Set([
  "id",
  "organizationId",
  "companyId",
  "userId",
  "branchId",
  "financialYearId",
  "createdById",
  "updatedById",
  "primaryUomId",
  "secondaryUomId",
  "categoryId",
  "hsnMasterId",
  "partyId",
  "voucherId",
  "receiptVoucherId",
  "passwordHash",
  "refreshTokenHash",
]);

function humanizeField(field: string): string {
  return field
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatRoleLabel(role?: string | null): string {
  if (!role) return "";
  return role
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

function formatItemSummary(entry: any): string {
  if (entry === null || entry === undefined) return "—";
  if (typeof entry !== "object") return String(entry);
  const name = entry.item || entry.name || entry.description || entry.itemId || "Item";
  const parts: string[] = [String(name)];
  if (entry.qty !== undefined) parts.push(`Qty: ${entry.qty}`);
  else if (entry.quantity !== undefined) parts.push(`Qty: ${entry.quantity}`);
  if (entry.rate !== undefined) parts.push(`₹${Number(entry.rate).toLocaleString("en-IN")}`);
  else if (entry.unitPrice !== undefined) parts.push(`₹${Number(entry.unitPrice).toLocaleString("en-IN")}`);
  if (entry.taxRate !== undefined && Number(entry.taxRate) > 0) parts.push(`${entry.taxRate}% GST`);
  if (entry.total !== undefined) parts.push(`Total: ₹${Number(entry.total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  return parts.join(" · ");
}

function formatValueDisplay(val: any): string {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? val.toLocaleString("en-IN")
      : val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return "None";
    if (typeof val[0] === "object" && val[0] !== null) {
      const preview = val.slice(0, 3).map((e) => formatItemSummary(e)).join(" | ");
      return val.length > 3 ? `${preview} (+${val.length - 3} more)` : preview;
    }
    return val.join(", ");
  }
  if (typeof val === "object") {
    const entries = Object.entries(val).filter(
      ([k, v]) => v !== undefined && v !== null && !TECHNICAL_ID_KEYS.has(k),
    );
    if (entries.length === 0) return "—";
    return entries
      .slice(0, 4)
      .map(([k, v]) => `${humanizeField(k)}: ${formatValueDisplay(v)}`)
      .join(", ");
  }
  const str = String(val);
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) return str.slice(0, 10);
  return str;
}

function buildSnapshotHighlights(state: any): Array<{ label: string; value: string }> {
  if (!state || typeof state !== "object") return [];
  const rows: Array<{ label: string; value: string }> = [];
  for (const [key, val] of Object.entries(state)) {
    if (val === undefined || val === null || val === "") continue;
    if (TECHNICAL_ID_KEYS.has(key)) continue;
    rows.push({
      label: humanizeField(key),
      value: formatValueDisplay(val),
    });
  }
  return rows.slice(0, 8);
}

export interface DocumentHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entityName: string;
  entityId?: string | null;
  documentLabel?: string;
  lang?: "en" | "gu";
}

export function DocumentHistoryDrawer({
  isOpen,
  onClose,
  entityName,
  entityId,
  documentLabel,
  lang = "en",
}: DocumentHistoryDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<DocumentHistoryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSystemIds, setShowSystemIds] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ActivityEventDetail | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchHistory = useCallback(async () => {
    if (!entityId) return;
    setIsLoading(true);
    setError(null);
    try {
      const url = `/activity-logs/history/${encodeURIComponent(entityName)}/${encodeURIComponent(entityId)}`;
      const res: any = await apiClient.get(url);
      setData(res?.data || res);
    } catch (err: any) {
      setError(
        err?.message ||
          (lang === "gu"
            ? "ઇતિહાસ લોડ કરવામાં ભૂલ આવી."
            : "Failed to load change history for this document."),
      );
    } finally {
      setIsLoading(false);
    }
  }, [entityName, entityId, lang]);

  useEffect(() => {
    if (isOpen && entityId) {
      fetchHistory();
    }
  }, [isOpen, entityId, fetchHistory]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !selectedEvent) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, selectedEvent]);

  const moduleInfo = formatActivityModule(entityName);

  const filteredItems = useMemo(() => {
    const list = data?.items || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const actionInfo = formatActivityAction(item.action, item.entityName);
      const haystack = [
        item.userName,
        item.userRole,
        item.userPhone,
        item.action,
        actionInfo.title,
        actionInfo.titleGu,
        item.relatedLabel,
        ...(item.changes || []).flatMap((c) => [
          c.field,
          c.label,
          String(c.oldValue ?? ""),
          String(c.newValue ?? ""),
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [data?.items, searchTerm]);

  const editsCount = useMemo(() => {
    return (data?.items || []).filter((item) => {
      const act = item.action.toUpperCase();
      return act.includes("UPDATE") || act.includes("EDIT") || act.includes("STATUS") || act.includes("ADJUST");
    }).length;
  }, [data?.items]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[90] flex justify-end">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Slide-over panel */}
        <div
          className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-[#F8FAFC] shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={lang === "gu" ? "બિલ ફેરફાર ઇતિહાસ" : "Document Change History"}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
                <History className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900 truncate">
                    {lang === "gu" ? "ફેરફાર ઇતિહાસ" : "Change History"}
                  </h2>
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200">
                    {lang === "gu" ? moduleInfo.labelGu : moduleInfo.label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {documentLabel ? `#${documentLabel}` : entityId || "—"}
                  {" · "}
                  {lang === "gu"
                    ? "કયા યુઝરે ક્યારે અને શું બદલ્યું તેની સંપૂર્ણ વિગત"
                    : "Complete timeline of who created, edited, paid, or changed this document"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={fetchHistory}
                disabled={isLoading}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
                title={lang === "gu" ? "રીફ્રેશ કરો" : "Refresh history"}
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                title={lang === "gu" ? "બંધ કરો" : "Close"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Summary Bar & Search */}
          <div className="border-b border-slate-200 bg-white px-5 py-3 space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
                <p className="text-[11px] font-medium text-slate-500">
                  {lang === "gu" ? "કુલ નોંધો" : "Total Events"}
                </p>
                <p className="text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                  {data?.total ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2">
                <p className="text-[11px] font-medium text-blue-700">
                  {lang === "gu" ? "ફેરફારો" : "Edits / Updates"}
                </p>
                <p className="text-base font-semibold text-blue-900 tabular-nums mt-0.5">
                  {editsCount}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2">
                <p className="text-[11px] font-medium text-emerald-700">
                  {lang === "gu" ? "યુઝર્સ" : "Users"}
                </p>
                <p className="text-base font-semibold text-emerald-900 tabular-nums mt-0.5">
                  {data?.contributors?.length ?? 0}
                </p>
              </div>
            </div>

            {data?.contributors && data.contributors.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-slate-500 mr-0.5">
                  {lang === "gu" ? "ફેરફાર કરનાર:" : "Contributors:"}
                </span>
                {data.contributors.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSearchTerm(searchTerm === name ? "" : name)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                      searchTerm === name
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <User className="h-3 w-3" />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={
                    lang === "gu"
                      ? "યુઝર નામ, ફીલ્ડ અથવા ક્રિયા શોધો..."
                      : "Search by user, action, or changed field..."
                  }
                  className="w-full h-8.5 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-7 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowSystemIds((prev) => !prev)}
                className={`inline-flex h-8.5 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                  showSystemIds
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
                title="Show/hide internal system IDs in diffs"
              >
                {showSystemIds ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{lang === "gu" ? "IDs" : "IDs"}</span>
              </button>
            </div>
          </div>

          {/* Timeline Content */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {isLoading && !data ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                <p className="text-xs font-medium">
                  {lang === "gu" ? "ઇતિહાસ લોડ થઈ રહ્યો છે..." : "Loading change history..."}
                </p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                <div className="space-y-1">
                  <p className="font-semibold">{lang === "gu" ? "લોડ કરવામાં ભૂલ" : "Unable to load history"}</p>
                  <p>{error}</p>
                </div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <History className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  {searchTerm
                    ? lang === "gu"
                      ? "શોધ મુજબ કોઈ ઇતિહાસ મળ્યો નથી"
                      : "No matching history entries"
                    : lang === "gu"
                      ? "હજુ સુધી કોઈ ઓડિટ ફેરફાર નોંધાયેલ નથી"
                      : "No change history recorded yet"}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {searchTerm
                    ? lang === "gu"
                      ? "અલગ નામ અથવા શબ્દ વડે ફરી શોધો."
                      : "Try clearing the search filter to see all events for this document."
                    : data?.documentCreatedAt
                      ? lang === "gu"
                        ? `આ બિલ ${formatDateTime(data.documentCreatedAt)} ના રોજ બનાવવામાં આવ્યું હતું. હવે પછીના તમામ ફેરફારો યુઝર નામ સાથે અહીં દેખાશે.`
                        : `This document was originally created on ${formatDateTime(data.documentCreatedAt)}. Any future edits, payments, or status changes will appear here with the exact user name and field diffs.`
                      : lang === "gu"
                        ? "આ બિલમાં થતા તમામ ફેરફારો યુઝરના નામ અને સમય સાથે અહીં દેખાશે."
                        : "Future edits, payments, and status changes will appear here with the exact user name and field-level diffs."}
                </p>
              </div>
            ) : (
              <div className="relative space-y-3 pl-5">
                {/* Vertical connector line */}
                <div className="absolute left-[7px] top-3 bottom-3 w-px bg-slate-200" />

                {filteredItems.map((item) => {
                  const actionInfo = formatActivityAction(item.action, item.entityName);
                  const tone = getActionToneClasses(actionInfo.tone);
                  const visibleChanges = (item.changes || []).filter(
                    (c) => showSystemIds || !TECHNICAL_ID_KEYS.has(c.field),
                  );
                  const isCreate =
                    item.action.toUpperCase().includes("CREATE") &&
                    visibleChanges.length === 0;
                  const createHighlights = isCreate
                    ? buildSnapshotHighlights(item.newState)
                    : [];

                  return (
                    <div key={item.id} className="relative">
                      {/* Timeline node dot */}
                      <span
                        className={`absolute -left-5 top-4 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs ${tone.dot}`}
                      />

                      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden hover:border-slate-300 transition-colors">
                        {/* Card header */}
                        <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-slate-100">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tone.badge}`}
                              >
                                {lang === "gu" ? actionInfo.badgeGu : actionInfo.badge}
                              </span>
                              <span className="text-xs font-semibold text-slate-900">
                                {lang === "gu" ? actionInfo.titleGu : actionInfo.title}
                              </span>
                              {item.isRelatedEvent && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 border border-indigo-200">
                                  <Link2 className="h-2.5 w-2.5" />
                                  <span>{item.relatedLabel || "Linked Payment / Voucher"}</span>
                                </span>
                              )}
                            </div>

                            {/* User & Timestamp */}
                            <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-600">
                              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                                <User className="h-3 w-3 text-slate-400" />
                                <span>{item.userName || "System"}</span>
                              </span>
                              {item.userRole && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                  {formatRoleLabel(item.userRole)}
                                </span>
                              )}
                              {item.userPhone && (
                                <span className="text-slate-400">{item.userPhone}</span>
                              )}
                              <span className="text-slate-300">•</span>
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <Clock className="h-3 w-3 text-slate-400" />
                                <span>{formatDateTime(item.timestamp)}</span>
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedEvent({
                                id: item.id,
                                timestamp: item.timestamp,
                                userName: item.userName,
                                userPhone: item.userPhone || undefined,
                                userEmail: item.userEmail || undefined,
                                userRole: item.userRole || undefined,
                                action: item.action,
                                entityName: item.entityName,
                                entityId: item.entityId,
                                ipAddress: item.ipAddress,
                                userAgent: item.userAgent || undefined,
                                previousState: item.previousState,
                                newState: item.newState,
                                changes: item.changes,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                          >
                            <span>{lang === "gu" ? "વિગત" : "Full Details"}</span>
                            <ExternalLink className="h-3 w-3 text-slate-400" />
                          </button>
                        </div>

                        {/* Diff table (Before -> After) */}
                        {visibleChanges.length > 0 ? (
                          <div className="divide-y divide-slate-100">
                            <div className="grid grid-cols-12 bg-slate-50/70 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              <div className="col-span-3">{lang === "gu" ? "ફીલ્ડ" : "Field"}</div>
                              <div className="col-span-4">{lang === "gu" ? "જૂની વિગત" : "Before (Old)"}</div>
                              <div className="col-span-1 text-center"></div>
                              <div className="col-span-4">{lang === "gu" ? "નવી વિગત" : "After (New)"}</div>
                            </div>
                            {visibleChanges.map((change, idx) => (
                              <div
                                key={`${item.id}-${change.field}-${idx}`}
                                className="grid grid-cols-12 items-start gap-2 px-4 py-2 text-[11px]"
                              >
                                <div className="col-span-3 font-medium text-slate-700 break-words">
                                  {change.label || humanizeField(change.field)}
                                </div>
                                <div className="col-span-4 text-rose-700 bg-rose-50/70 rounded px-2 py-1 break-words border border-rose-100/80">
                                  {formatValueDisplay(change.oldValue)}
                                </div>
                                <div className="col-span-1 flex justify-center pt-1 text-slate-400">
                                  <ArrowRight className="h-3 w-3" />
                                </div>
                                <div className="col-span-4 text-emerald-800 bg-emerald-50/70 rounded px-2 py-1 font-medium break-words border border-emerald-100/80">
                                  {formatValueDisplay(change.newValue)}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : createHighlights.length > 0 ? (
                          <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 bg-slate-50/40">
                            {createHighlights.map((row) => (
                              <div key={row.label} className="min-w-0">
                                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                                  {row.label}
                                </p>
                                <p className="text-[11px] font-medium text-slate-800 break-words mt-0.5">
                                  {row.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="px-4 py-2.5 text-[11px] text-slate-500">
                            {lang === "gu"
                              ? "કોઈ ફીલ્ડ ફેરફાર ઉપલબ્ધ નથી."
                              : "No field-level changes captured for this event."}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Legacy document fallback footer */}
            {data?.documentCreatedAt && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 flex items-center justify-between gap-3 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    {lang === "gu"
                      ? `મૂળ બનાવ્યા તારીખ: ${formatDateTime(data.documentCreatedAt)}`
                      : `Document originally created: ${formatDateTime(data.documentCreatedAt)}`}
                  </span>
                </div>
                {data.documentUpdatedAt && data.documentUpdatedAt !== data.documentCreatedAt && (
                  <span className="shrink-0">
                    {lang === "gu"
                      ? `છેલ્લો ફેરફાર: ${formatDateTime(data.documentUpdatedAt)}`
                      : `Last updated: ${formatDateTime(data.documentUpdatedAt)}`}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Nested single-event drawer */}
      <ActivityDetailDrawer
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        lang={lang}
      />
    </>,
    document.body,
  );
}

export interface DocumentHistoryButtonProps {
  entityName: string;
  entityId?: string | null;
  documentLabel?: string;
  lang?: "en" | "gu";
  label?: string;
  className?: string;
  iconOnly?: boolean;
}

export function DocumentHistoryButton({
  entityName,
  entityId,
  documentLabel,
  lang = "en",
  label,
  className,
  iconOnly = false,
}: DocumentHistoryButtonProps) {
  const [open, setOpen] = useState(false);

  if (!entityId) return null;

  const displayLabel = label ?? (lang === "gu" ? "ઇતિહાસ" : "History");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          (iconOnly
            ? "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-[#F8FAFC] hover:border-[#93C5FD] hover:text-[#0F172A] shadow-2xs transition-colors cursor-pointer shrink-0"
            : "inline-flex items-center gap-1.5 h-9 px-3 bg-white hover:bg-[#F8FAFC] hover:border-[#93C5FD] text-slate-700 hover:text-[#0F172A] border border-slate-200 rounded-xl text-[13px] font-medium shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0")
        }
        title={
          lang === "gu"
            ? "ફેરફાર ઇતિહાસ જુઓ (કયા યુઝરે શું બદલ્યું)"
            : "View change history (who edited & what changed)"
        }
      >
        <History className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        {!iconOnly && <span>{displayLabel}</span>}
      </button>

      <DocumentHistoryDrawer
        isOpen={open}
        onClose={() => setOpen(false)}
        entityName={entityName}
        entityId={entityId}
        documentLabel={documentLabel}
        lang={lang}
      />
    </>
  );
}
