"use client";

import React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { DraggableReportTable } from "@/components/reports/draggable-report-table";

export interface ReportSortConfig {
  key: string;
  dir: "asc" | "desc";
}

export function SortableTh({
  label,
  sortKey,
  sortConfig,
  onSort,
  align = "left",
  className = "",
}: {
  label: React.ReactNode;
  sortKey: string;
  sortConfig: ReportSortConfig | null;
  onSort: (key: string) => void;
  align?: "left" | "right" | "center";
  className?: string;
}) {
  const isActive = sortConfig?.key === sortKey;
  const alignClass =
    align === "right"
      ? "justify-end text-right"
      : align === "center"
        ? "justify-center text-center"
        : "justify-start text-left";

  return (
    <th
      className={`${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"} ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSort(sortKey);
        }}
        className={`inline-flex items-center gap-1.5 w-full ${alignClass} font-medium text-[#43536A] hover:text-[#243247] transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:underline`}
      >
        <span>{label}</span>
        {isActive ? (
          sortConfig.dir === "asc" ? (
            <ArrowUp className="w-3.5 h-3.5 text-[#397DBB] shrink-0" />
          ) : (
            <ArrowDown className="w-3.5 h-3.5 text-[#397DBB] shrink-0" />
          )
        ) : (
          <ArrowUpDown className="w-3 h-3 text-[#8A96A8] opacity-70 shrink-0" />
        )}
      </button>
    </th>
  );
}

export interface AccountingColumnDef<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  sortValue?: (row: T) => string | number | null | undefined;
  render: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface AccountingDataTableProps<T = any> {
  storageKey: string;
  children?: React.ReactNode;
  columns?: AccountingColumnDef<T>[];
  data?: T[];
  rowKey?: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  sortConfig?: ReportSortConfig | null;
  onSort?: (key: string) => void;
  footer?: React.ReactNode;
  minWidthClass?: string;
  className?: string;
}

export function AccountingDataTable<T = any>({
  storageKey,
  children,
  columns,
  data,
  rowKey,
  onRowClick,
  emptyMessage = "No records found",
  sortConfig = null,
  onSort,
  footer,
  minWidthClass = "min-w-[780px]",
  className = "",
}: AccountingDataTableProps<T>) {
  return (
    <div
      className={`accounting-report-grid bg-white border border-[#CCD6E2] rounded-[9px] overflow-hidden w-full max-w-full shadow-[0_1px_3px_rgba(30,50,80,0.035)] ${className}`}
    >
      <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
        <DraggableReportTable storageKey={storageKey}>
          {children ? (
            children
          ) : (
            <table className={`w-full ${minWidthClass} text-left border-collapse`}>
              <thead>
                <tr>
                  {(columns || []).map((col) =>
                    col.sortable && onSort ? (
                      <SortableTh
                        key={col.key}
                        label={col.header}
                        sortKey={col.key}
                        sortConfig={sortConfig}
                        onSort={onSort}
                        align={col.align}
                        className={col.headerClassName}
                      />
                    ) : (
                      <th
                        key={col.key}
                        className={`${
                          col.align === "right"
                            ? "text-right"
                            : col.align === "center"
                              ? "text-center"
                              : "text-left"
                        } ${col.headerClassName || ""}`}
                      >
                        {col.header}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {!data || data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={Math.max(1, columns?.length || 1)}
                      className="py-10 px-4 text-center text-[#66758A]"
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                ) : (
                  data.map((row, idx) => (
                    <tr
                      key={rowKey ? rowKey(row, idx) : `row-${idx}`}
                      onClick={() => onRowClick?.(row)}
                      className={onRowClick ? "cursor-pointer" : ""}
                    >
                      {(columns || []).map((col) => (
                        <td
                          key={col.key}
                          className={`${
                            col.align === "right"
                              ? "text-right tabular-nums"
                              : col.align === "center"
                                ? "text-center"
                                : "text-left"
                          } ${col.className || ""}`}
                        >
                          {col.render(row, idx)}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </DraggableReportTable>
      </div>
      {footer}
    </div>
  );
}
