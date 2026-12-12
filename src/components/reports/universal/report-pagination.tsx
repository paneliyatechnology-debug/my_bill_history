"use client";

import React from "react";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

export interface ReportPaginationProps {
  currentPage: number;
  pageSize: number;
  totalEntries: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  lang?: "en" | "gu";
}

export function ReportPagination({
  currentPage,
  pageSize,
  totalEntries,
  onPageChange,
  onPageSizeChange,
  lang = "en",
}: ReportPaginationProps) {
  return (
    <div
      className="bg-[#FAFBFD] border-t border-[#DCE3EC] px-4 py-1 print:hidden"
      data-print-hide="true"
    >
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
