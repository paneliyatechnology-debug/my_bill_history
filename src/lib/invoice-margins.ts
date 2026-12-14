export interface InvoiceMarginValues {
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
}

export const DEFAULT_INVOICE_MARGIN_MM = 6; // ~0.25 in (24px at 96 DPI)

/** Convert stored integer millimeters to 0.05-inch rounded inches for UI inputs. */
export function mmToInches(mm?: number | null): number {
  const val = Number(mm);
  if (!Number.isFinite(val) || val < 0) return 0.25;
  return Math.round((val / 25.4) * 20) / 20;
}

/** Convert user-entered inches to integer millimeters (capped at 120 mm ≈ 4.72 in). */
export function inchesToMm(inches: number): number {
  if (!Number.isFinite(inches) || inches < 0) return 0;
  return Math.min(120, Math.max(0, Math.round(inches * 25.4)));
}

/** Convert millimeters to CSS pixels at standard 96 DPI. */
export function mmToPx96(mm?: number | null, fallbackPx = 24): number {
  if (mm === undefined || mm === null || !Number.isFinite(Number(mm))) {
    return fallbackPx;
  }
  return Math.round((Math.max(0, Number(mm)) / 25.4) * 96);
}

export function getInvoicePaddingPx(margins?: InvoiceMarginValues | null, fallbackPx = 24) {
  return {
    top: mmToPx96(margins?.marginTop, fallbackPx),
    right: mmToPx96(margins?.marginRight, fallbackPx),
    bottom: mmToPx96(margins?.marginBottom, fallbackPx),
    left: mmToPx96(margins?.marginLeft, fallbackPx),
  };
}

export function hasCustomLetterpadMargins(margins?: InvoiceMarginValues | null): boolean {
  if (!margins) return false;
  return [margins.marginTop, margins.marginRight, margins.marginBottom, margins.marginLeft].some(
    (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v - DEFAULT_INVOICE_MARGIN_MM) > 2 && v !== 8,
  );
}
