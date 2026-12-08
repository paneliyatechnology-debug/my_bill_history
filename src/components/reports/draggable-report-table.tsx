"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

interface DraggableReportTableProps {
  storageKey: string;
  children: React.ReactNode;
  className?: string;
}

const STORAGE_PREFIX = "report-table-col-order:";
const WIDTH_STORAGE_PREFIX = "report-table-col-widths:";
const MIN_COL_WIDTH = 60;

function isValidOrder(order: unknown, colCount: number): order is number[] {
  if (!Array.isArray(order) || order.length !== colCount) return false;
  const seen = new Set<number>();
  for (const idx of order) {
    if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx >= colCount || seen.has(idx)) {
      return false;
    }
    seen.add(idx);
  }
  return seen.size === colCount;
}

function isDefaultOrder(order: number[]): boolean {
  return order.every((val, idx) => val === idx);
}

export function DraggableReportTable({
  storageKey,
  children,
  className,
}: DraggableReportTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const orderRef = useRef<number[] | null>(null);
  const widthsRef = useRef<Record<number, number>>({});
  const dragSrcOrigIdxRef = useRef<number | null>(null);
  const isResizingRef = useRef(false);
  const isApplyingRef = useRef(false);
  const [isCustomOrder, setIsCustomOrder] = useState(false);
  const [isCustomWidths, setIsCustomWidths] = useState(false);

  const applyOrderToTable = useCallback((table: HTMLTableElement, order: number[]) => {
    const colCount = order.length;
    if (colCount === 0) return;

    const rows = table.querySelectorAll<HTMLTableRowElement>("thead > tr, tbody > tr, tfoot > tr");
    rows.forEach((row) => {
      const cells = Array.from(row.children) as HTMLTableCellElement[];
      if (cells.length !== colCount) return;
      if (cells.some((cell) => cell.colSpan > 1)) return;

      // Tag each cell with its original index if not already tagged
      cells.forEach((cell, idx) => {
        if (!cell.hasAttribute("data-col-orig-idx")) {
          cell.setAttribute("data-col-orig-idx", String(idx));
        }
      });

      const byOrigIdx = new Map<number, HTMLTableCellElement>();
      for (const cell of cells) {
        const orig = Number(cell.getAttribute("data-col-orig-idx"));
        if (!Number.isNaN(orig)) {
          byOrigIdx.set(orig, cell);
        }
      }
      if (byOrigIdx.size !== colCount) return;

      // Check if already in desired order to avoid unnecessary DOM mutations
      let alreadyOrdered = true;
      for (let i = 0; i < colCount; i++) {
        if (cells[i] !== byOrigIdx.get(order[i])) {
          alreadyOrdered = false;
          break;
        }
      }
      if (alreadyOrdered) return;

      for (const origIdx of order) {
        const cell = byOrigIdx.get(origIdx);
        if (cell) {
          row.appendChild(cell);
        }
      }
    });
  }, []);

  const syncTable = useCallback(() => {
    const container = containerRef.current;
    if (!container || isApplyingRef.current) return;
    const table = container.querySelector("table");
    if (!table) return;

    const headerRow = table.querySelector<HTMLTableRowElement>("thead > tr");
    if (!headerRow) return;

    const headers = Array.from(headerRow.children) as HTMLTableCellElement[];
    const colCount = headers.length;
    if (colCount <= 1) return;

    isApplyingRef.current = true;
    try {
      // Ensure original indices are tagged before any reordering
      headers.forEach((th, idx) => {
        if (!th.hasAttribute("data-col-orig-idx")) {
          th.setAttribute("data-col-orig-idx", String(idx));
        }
      });

      if (!orderRef.current || orderRef.current.length !== colCount) {
        let initialOrder = Array.from({ length: colCount }, (_, i) => i);
        try {
          const saved = localStorage.getItem(`${STORAGE_PREFIX}${storageKey}`);
          if (saved) {
            const parsed = JSON.parse(saved);
            if (isValidOrder(parsed, colCount)) {
              initialOrder = parsed;
            }
          }
        } catch {
          // Ignore storage read errors
        }
        orderRef.current = initialOrder;
        setIsCustomOrder(!isDefaultOrder(initialOrder));
      }

      applyOrderToTable(table, orderRef.current);

      // Load saved column widths once
      if (Object.keys(widthsRef.current).length === 0) {
        try {
          const savedWidths = localStorage.getItem(`${WIDTH_STORAGE_PREFIX}${storageKey}`);
          if (savedWidths) {
            const parsed = JSON.parse(savedWidths);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              const clean: Record<number, number> = {};
              for (const [k, v] of Object.entries(parsed)) {
                const idx = Number(k);
                const w = Number(v);
                if (Number.isInteger(idx) && idx >= 0 && idx < colCount && Number.isFinite(w) && w >= MIN_COL_WIDTH) {
                  clean[idx] = Math.round(w);
                }
              }
              if (Object.keys(clean).length > 0) {
                widthsRef.current = clean;
                setIsCustomWidths(true);
              }
            }
          }
        } catch {
          // Ignore storage read errors
        }
      }

      const hasCustomWidths = Object.keys(widthsRef.current).length > 0;
      if (hasCustomWidths) {
        table.style.tableLayout = "fixed";
      }

      // Ensure drag handlers, resize handles & cursor styling on headers
      const currentHeaders = Array.from(headerRow.children) as HTMLTableCellElement[];
      currentHeaders.forEach((th) => {
        if (th.colSpan > 1) return;
        th.draggable = !isResizingRef.current;
        th.style.cursor = "grab";
        if (!th.title) {
          th.title = "Drag to reorder column; drag right edge to resize";
        }

        const origIdx = Number(th.getAttribute("data-col-orig-idx"));
        const savedWidth = !Number.isNaN(origIdx) ? widthsRef.current[origIdx] : undefined;
        if (savedWidth) {
          th.style.width = `${savedWidth}px`;
          th.style.minWidth = `${savedWidth}px`;
        } else if (hasCustomWidths && !th.style.width) {
          th.style.width = `${Math.max(MIN_COL_WIDTH, Math.round(th.getBoundingClientRect().width))}px`;
        }

        if (getComputedStyle(th).position === "static") {
          th.style.position = "relative";
        }
        if (!th.querySelector("[data-col-resize-handle]")) {
          const handle = document.createElement("span");
          handle.setAttribute("data-col-resize-handle", "true");
          handle.title = "Drag to resize column";
          handle.style.position = "absolute";
          handle.style.top = "0";
          handle.style.right = "0";
          handle.style.bottom = "0";
          handle.style.width = "8px";
          handle.style.cursor = "col-resize";
          handle.style.userSelect = "none";
          handle.style.touchAction = "none";
          handle.className = "hover:bg-blue-400/40 active:bg-blue-500/60 transition-colors print:hidden";
          th.appendChild(handle);
        }
      });
    } finally {
      isApplyingRef.current = false;
    }
  }, [applyOrderToTable, storageKey]);

  useEffect(() => {
    syncTable();

    const container = containerRef.current;
    if (!container) return;

    const observer = new MutationObserver(() => {
      if (!isApplyingRef.current) {
        syncTable();
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [syncTable]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const getHeaderCell = (target: EventTarget | null): HTMLTableCellElement | null => {
      if (!(target instanceof HTMLElement)) return null;
      const th = target.closest("thead th");
      if (!(th instanceof HTMLTableCellElement)) return null;
      const table = th.closest("table");
      if (!table || !container.contains(table)) return null;
      return th;
    };

    const handleDragStart = (e: DragEvent) => {
      if (isResizingRef.current) {
        e.preventDefault();
        return;
      }
      const th = getHeaderCell(e.target);
      if (!th) return;
      const origAttr = th.getAttribute("data-col-orig-idx");
      if (origAttr === null) return;
      dragSrcOrigIdxRef.current = Number(origAttr);
      th.style.opacity = "0.5";
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", origAttr);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      const th = getHeaderCell(e.target);
      if (!th || dragSrcOrigIdxRef.current === null) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = "move";
      }
      th.style.outline = "2px dashed #94a3b8";
      th.style.outlineOffset = "-2px";
    };

    const handleDragLeave = (e: DragEvent) => {
      const th = getHeaderCell(e.target);
      if (!th) return;
      th.style.outline = "";
      th.style.outlineOffset = "";
    };

    const handleDrop = (e: DragEvent) => {
      const th = getHeaderCell(e.target);
      if (!th) return;
      th.style.outline = "";
      th.style.outlineOffset = "";

      const srcOrigIdx = dragSrcOrigIdxRef.current;
      const dstOrigAttr = th.getAttribute("data-col-orig-idx");
      if (srcOrigIdx === null || dstOrigAttr === null) return;
      const dstOrigIdx = Number(dstOrigAttr);
      if (srcOrigIdx === dstOrigIdx) return;

      e.preventDefault();

      const currentOrder = orderRef.current;
      if (!currentOrder) return;

      const srcPos = currentOrder.indexOf(srcOrigIdx);
      const dstPos = currentOrder.indexOf(dstOrigIdx);
      if (srcPos === -1 || dstPos === -1) return;

      const nextOrder = [...currentOrder];
      nextOrder.splice(srcPos, 1);
      nextOrder.splice(dstPos, 0, srcOrigIdx);

      orderRef.current = nextOrder;
      setIsCustomOrder(!isDefaultOrder(nextOrder));
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${storageKey}`, JSON.stringify(nextOrder));
      } catch {
        // Ignore storage write errors
      }

      syncTable();
    };

    const handleDragEnd = (e: DragEvent) => {
      dragSrcOrigIdxRef.current = null;
      const th = getHeaderCell(e.target);
      if (th) {
        th.style.opacity = "";
      }
      container.querySelectorAll<HTMLTableCellElement>("thead th").forEach((cell) => {
        cell.style.opacity = "";
        cell.style.outline = "";
        cell.style.outlineOffset = "";
      });
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLElement) || !target.hasAttribute("data-col-resize-handle")) {
        return;
      }
      const th = getHeaderCell(target);
      if (!th) return;
      const table = th.closest("table");
      if (!table) return;
      const origAttr = th.getAttribute("data-col-orig-idx");
      if (origAttr === null) return;
      const origIdx = Number(origAttr);

      e.preventDefault();
      e.stopPropagation();

      isResizingRef.current = true;
      th.draggable = false;

      // Snapshot current widths before switching to fixed layout so columns don't jump
      const headerRow = table.querySelector<HTMLTableRowElement>("thead > tr");
      if (headerRow) {
        const allHeaders = Array.from(headerRow.children) as HTMLTableCellElement[];
        allHeaders.forEach((h) => {
          if (!h.style.width) {
            const w = Math.max(MIN_COL_WIDTH, Math.round(h.getBoundingClientRect().width));
            h.style.width = `${w}px`;
          }
        });
      }
      table.style.tableLayout = "fixed";

      const startX = e.clientX;
      const startWidth = th.getBoundingClientRect().width;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      const onMouseMove = (moveEvent: MouseEvent) => {
        const nextWidth = Math.max(MIN_COL_WIDTH, Math.round(startWidth + (moveEvent.clientX - startX)));
        th.style.width = `${nextWidth}px`;
        th.style.minWidth = `${nextWidth}px`;
        widthsRef.current = { ...widthsRef.current, [origIdx]: nextWidth };
      };

      const onMouseUp = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        isResizingRef.current = false;
        th.draggable = true;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        setIsCustomWidths(Object.keys(widthsRef.current).length > 0);
        try {
          localStorage.setItem(`${WIDTH_STORAGE_PREFIX}${storageKey}`, JSON.stringify(widthsRef.current));
        } catch {
          // Ignore storage write errors
        }
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    };

    container.addEventListener("mousedown", handleMouseDown);
    container.addEventListener("dragstart", handleDragStart);
    container.addEventListener("dragover", handleDragOver);
    container.addEventListener("dragleave", handleDragLeave);
    container.addEventListener("drop", handleDrop);
    container.addEventListener("dragend", handleDragEnd);

    return () => {
      container.removeEventListener("mousedown", handleMouseDown);
      container.removeEventListener("dragstart", handleDragStart);
      container.removeEventListener("dragover", handleDragOver);
      container.removeEventListener("dragleave", handleDragLeave);
      container.removeEventListener("drop", handleDrop);
      container.removeEventListener("dragend", handleDragEnd);
    };
  }, [storageKey, syncTable]);

  const handleReset = () => {
    const current = orderRef.current;
    if (current) {
      const defaultOrder = Array.from({ length: current.length }, (_, i) => i);
      orderRef.current = defaultOrder;
    }
    widthsRef.current = {};
    setIsCustomOrder(false);
    setIsCustomWidths(false);

    const table = containerRef.current?.querySelector("table");
    if (table) {
      table.style.tableLayout = "";
      table.querySelectorAll<HTMLTableCellElement>("thead th").forEach((th) => {
        th.style.width = "";
        th.style.minWidth = "";
      });
    }

    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${storageKey}`);
      localStorage.removeItem(`${WIDTH_STORAGE_PREFIX}${storageKey}`);
    } catch {
      // Ignore storage errors
    }
    syncTable();
  };

  return (
    <div ref={containerRef} className={className}>
      {(isCustomOrder || isCustomWidths) && (
        <div className="flex justify-end px-3 py-1.5 border-b border-slate-100 bg-slate-50/50 print:hidden">
          <button
            type="button"
            onClick={handleReset}
            className="text-[11px] font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2"
          >
            Reset columns
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
