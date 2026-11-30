export type GstCalculationMode = "EXCLUSIVE" | "INCLUSIVE";
export type GstTransactionType = "INTRA_STATE" | "INTER_STATE";
export type GstRateOption = 0 | 5 | 12 | 18 | 28;

export const GST_RATE_OPTIONS: readonly GstRateOption[] = [0, 5, 12, 18, 28];

export interface GstCalculationInput {
  amount: number;
  gstRate: number;
  mode: GstCalculationMode;
  transactionType: GstTransactionType;
  quantity?: number;
}

export interface GstCalculationResult {
  isValid: boolean;
  error?: string;
  unitAmount: number;
  quantity: number;
  enteredAmount: number;
  taxableAmount: number;
  gstRate: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  mode: GstCalculationMode;
  transactionType: GstTransactionType;
}

export function roundTo2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatInrAmount(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * Computes Indian GST (CGST + SGST for intra-state, IGST for inter-state)
 * for both Exclusive and Inclusive pricing modes.
 */
export function calculateGst(input: GstCalculationInput): GstCalculationResult {
  const rawAmount = Number(input.amount);
  const rawRate = Number(input.gstRate);
  const rawQty = input.quantity === undefined ? 1 : Number(input.quantity);

  if (!Number.isFinite(rawAmount) || rawAmount < 0) {
    return {
      isValid: false,
      error: "Please enter a valid non-negative amount.",
      unitAmount: 0,
      quantity: 1,
      enteredAmount: 0,
      taxableAmount: 0,
      gstRate: Number.isFinite(rawRate) ? rawRate : 0,
      gstAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalAmount: 0,
      mode: input.mode,
      transactionType: input.transactionType,
    };
  }

  if (!Number.isFinite(rawQty) || rawQty <= 0) {
    return {
      isValid: false,
      error: "Quantity must be greater than zero.",
      unitAmount: roundTo2(rawAmount),
      quantity: 0,
      enteredAmount: 0,
      taxableAmount: 0,
      gstRate: Number.isFinite(rawRate) ? rawRate : 0,
      gstAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalAmount: 0,
      mode: input.mode,
      transactionType: input.transactionType,
    };
  }

  if (!Number.isFinite(rawRate) || rawRate < 0 || rawRate > 100) {
    return {
      isValid: false,
      error: "GST rate must be between 0% and 100%.",
      unitAmount: roundTo2(rawAmount),
      quantity: rawQty,
      enteredAmount: roundTo2(rawAmount * rawQty),
      taxableAmount: 0,
      gstRate: 0,
      gstAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalAmount: 0,
      mode: input.mode,
      transactionType: input.transactionType,
    };
  }

  const enteredAmount = roundTo2(rawAmount * rawQty);

  let taxableAmount = 0;
  let gstAmount = 0;
  let totalAmount = 0;

  if (input.mode === "EXCLUSIVE") {
    taxableAmount = enteredAmount;
    gstAmount = roundTo2((taxableAmount * rawRate) / 100);
    totalAmount = roundTo2(taxableAmount + gstAmount);
  } else {
    totalAmount = enteredAmount;
    taxableAmount =
      rawRate === 0
        ? totalAmount
        : roundTo2(totalAmount / (1 + rawRate / 100));
    gstAmount = roundTo2(totalAmount - taxableAmount);
  }

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;

  if (input.transactionType === "INTRA_STATE") {
    cgstAmount = roundTo2(gstAmount / 2);
    sgstAmount = roundTo2(gstAmount - cgstAmount);
  } else {
    igstAmount = gstAmount;
  }

  return {
    isValid: true,
    unitAmount: roundTo2(rawAmount),
    quantity: rawQty,
    enteredAmount,
    taxableAmount,
    gstRate: rawRate,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalAmount,
    mode: input.mode,
    transactionType: input.transactionType,
  };
}
