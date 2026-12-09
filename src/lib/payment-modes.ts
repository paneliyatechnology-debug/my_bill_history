export interface PaymentModeOption {
  value: string;
  label: string;
}

export const DEFAULT_PAYMENT_MODE = "BANK_TRANSFER" as const;
export const DEFAULT_EXPENSE_PAYMENT_MODE = "Bank Transfer" as const;

export interface GetPaymentModeOptionsConfig {
  lang?: "en" | "gu";
  upiValue?: "UPI" | "UPI_QR";
  upiLabel?: string;
  bankLabel?: string;
  cashLabel?: string;
  chequeLabel?: string;
  includeCredit?: boolean;
  creditLabel?: string;
  includeCard?: boolean;
  includeSplit?: boolean;
  titleCaseValues?: boolean;
  uppercaseLabels?: boolean;
}

/**
 * Centralized payment mode options for the entire application.
 * Bank Transfer is always placed first.
 */
export function getPaymentModeOptions(
  config: GetPaymentModeOptionsConfig = {}
): PaymentModeOption[] {
  const {
    lang = "en",
    upiValue = "UPI",
    upiLabel,
    bankLabel,
    cashLabel,
    chequeLabel,
    includeCredit = false,
    creditLabel,
    includeCard = false,
    includeSplit = false,
    titleCaseValues = false,
    uppercaseLabels = false,
  } = config;

  const isGu = lang === "gu";

  const resolvedBankLabel =
    bankLabel ??
    (isGu
      ? "બેંક ટ્રાન્સફર (Bank)"
      : uppercaseLabels
        ? "BANK TRANSFER"
        : "Bank Transfer");

  const resolvedCashLabel =
    cashLabel ??
    (isGu ? "રોકડ (Cash)" : uppercaseLabels ? "CASH" : "Cash");

  const resolvedUpiLabel =
    upiLabel ?? (isGu ? "યુપીઆઈ (UPI)" : "UPI");

  const resolvedChequeLabel =
    chequeLabel ??
    (isGu ? "ચેક (Cheque)" : uppercaseLabels ? "CHEQUE" : "Cheque");

  const resolvedCreditLabel =
    creditLabel ??
    (isGu ? "શાખ (Credit / Unpaid)" : "Credit (Unpaid)");

  const options: PaymentModeOption[] = [
    {
      value: titleCaseValues ? "Bank Transfer" : "BANK_TRANSFER",
      label: resolvedBankLabel,
    },
    {
      value: titleCaseValues ? "Cash" : "CASH",
      label: resolvedCashLabel,
    },
    {
      value: titleCaseValues ? "UPI" : upiValue,
      label: resolvedUpiLabel,
    },
    {
      value: titleCaseValues ? "Cheque" : "CHEQUE",
      label: resolvedChequeLabel,
    },
  ];

  if (includeCard) {
    options.push({
      value: titleCaseValues ? "Card" : "CARD",
      label: "Card",
    });
  }

  if (includeSplit) {
    options.push({
      value: titleCaseValues ? "Split" : "SPLIT",
      label: "Split",
    });
  }

  if (includeCredit) {
    options.push({
      value: titleCaseValues ? "Credit" : "UNPAID_CREDIT",
      label: resolvedCreditLabel,
    });
  }

  return options;
}

export const STANDARD_PAYMENT_MODES: PaymentModeOption[] =
  getPaymentModeOptions({ upiValue: "UPI" });

export const EXPENSE_PAYMENT_MODES: PaymentModeOption[] =
  getPaymentModeOptions({
    titleCaseValues: true,
    includeCredit: true,
    creditLabel: "Credit (Unpaid)",
  });

const GENERIC_NON_BANK_NAMES = new Set(["", "-", "—", "cash", "n/a", "none"]);

function cleanBankCandidate(val: unknown): string {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  if (!trimmed || GENERIC_NON_BANK_NAMES.has(trimmed.toLowerCase())) return "";
  return trimmed;
}

export type BankActionDirection =
  | "DEBITED"
  | "CREDITED"
  | "AUTO_PARTY"
  | "AUTO_BANK";

function resolveBankJournalEntry(record: any): any | undefined {
  if (!Array.isArray(record?.journalEntries)) return undefined;
  return record.journalEntries.find(
    (je: any) =>
      je?.account &&
      (je.account.isBankLedger ||
        je.account.group?.name?.toLowerCase().includes("bank") ||
        (/bank/i.test(je.account.name || "") && !je.account.isCashLedger))
  );
}

/**
 * Resolves the bank account / ledger name from any transaction, voucher,
 * payment, or report record.
 */
export function resolveBankName(record: any): string {
  if (!record || typeof record !== "object") return "";

  const directCandidates = [
    record.bankName,
    record.bankLedgerName,
    record.bankAccountName,
    record.paidFromAccountName,
    record.depositToAccountName,
    record.contraAccountName,
    record.contraLedgerName,
    record.bankAccount?.name,
    record.paidFromAccount?.name,
    record.depositToAccount?.name,
    record.paymentAccount?.name,
    record.bankCashAccount,
  ];

  for (const candidate of directCandidates) {
    const cleaned = cleanBankCandidate(candidate);
    if (cleaned) return cleaned;
  }

  const accountObj = record.ledgerAccount || record.account;
  if (
    accountObj &&
    (accountObj.isBankLedger ||
      accountObj.group?.name?.toLowerCase().includes("bank") ||
      (/bank/i.test(accountObj.name || "") && !accountObj.isCashLedger))
  ) {
    const cleaned = cleanBankCandidate(accountObj.name);
    if (cleaned) return cleaned;
  }

  const bankEntry = resolveBankJournalEntry(record);
  const cleaned = cleanBankCandidate(bankEntry?.account?.name);
  if (cleaned) return cleaned;

  return "";
}

/**
 * Resolves whether money was debited from or credited to the bank account.
 */
export function resolveBankDirection(
  record: any,
  direction: BankActionDirection = "AUTO_PARTY"
): "DEBITED" | "CREDITED" | null {
  if (direction === "DEBITED" || direction === "CREDITED") return direction;

  const bankEntry = resolveBankJournalEntry(record);
  if (bankEntry) {
    const bCr = Number(bankEntry.creditAmount || bankEntry.credit || 0);
    const bDr = Number(bankEntry.debitAmount || bankEntry.debit || 0);
    if (bCr > 0) return "DEBITED";
    if (bDr > 0) return "CREDITED";
  }

  if (direction === "AUTO_BANK") {
    const paid = Number(record?.credit || record?.paid || 0);
    const received = Number(record?.debit || record?.received || 0);
    if (paid > 0) return "DEBITED";
    if (received > 0) return "CREDITED";
  }

  if (direction === "AUTO_PARTY") {
    const dr = Number(record?.debit || 0);
    const cr = Number(record?.credit || 0);
    if (dr > 0) return "DEBITED";
    if (cr > 0) return "CREDITED";
  }

  const vType = String(record?.voucherType || record?.type || "").toUpperCase();
  if (
    vType.includes("PAYMENT") ||
    vType.includes("EXPENSE") ||
    vType.includes("PURCHASE")
  ) {
    return "DEBITED";
  }
  if (
    vType.includes("RECEIPT") ||
    vType.includes("PAYMENT_IN") ||
    vType.includes("SALES")
  ) {
    return "CREDITED";
  }

  return null;
}

/**
 * Formats a bank action label like "Debited from ICICI Bank" or "Credited to ICICI Bank".
 */
export function formatBankActionLabel(
  bankName: string,
  record: any,
  direction: BankActionDirection = "AUTO_PARTY"
): string {
  const dir = resolveBankDirection(record, direction);
  if (dir === "DEBITED") return `Debited from ${bankName}`;
  if (dir === "CREDITED") return `Credited to ${bankName}`;
  return `Bank: ${bankName}`;
}

/**
 * Returns true when a payment mode represents a bank/electronic/cheque action.
 */
export function isBankPaymentMode(mode?: string | null): boolean {
  const m = (mode || "").toUpperCase();
  if (!m) return false;
  return (
    m.includes("BANK") ||
    m.includes("TRANSFER") ||
    m.includes("NEFT") ||
    m.includes("RTGS") ||
    m.includes("IMPS") ||
    m.includes("CHEQUE") ||
    m.includes("CHECK") ||
    m.includes("UPI") ||
    m.includes("CARD") ||
    m.includes("ONLINE") ||
    m.includes("NET_BANKING")
  );
}

/**
 * Appends "(Debited from <Bank Name>)" or "(Credited to <Bank Name>)" to a
 * narration when a bank is involved.
 */
export function formatNarrationWithBank(
  narration: string | null | undefined,
  record: any,
  direction: BankActionDirection = "AUTO_PARTY"
): string {
  const base = (narration || "").trim();
  const bankName = resolveBankName(record);
  if (!bankName) return base;

  const bankLabel = formatBankActionLabel(bankName, record, direction);
  const escaped = bankName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const genericBankTag = new RegExp(`\\(\\s*Bank:\\s*${escaped}\\s*\\)`, "i");
  if (genericBankTag.test(base)) {
    return base.replace(genericBankTag, `(${bankLabel})`);
  }

  if (!base.toLowerCase().includes(bankName.toLowerCase())) {
    return base ? `${base} (${bankLabel})` : bankLabel;
  }
  return base;
}

/**
 * Formats a payment mode label with the bank name when a bank is in action,
 * e.g. "Bank Transfer (HDFC Bank)".
 */
export function formatPaymentModeWithBank(
  modeLabel: string | null | undefined,
  record: any
): string {
  const label = (modeLabel || "").trim() || "Bank Transfer";
  const bankName = resolveBankName(record);
  const modeToCheck = modeLabel || record?.paymentMode || record?.mode;
  if (
    bankName &&
    isBankPaymentMode(modeToCheck) &&
    !label.toLowerCase().includes(bankName.toLowerCase())
  ) {
    return `${label} (${bankName})`;
  }
  return label;
}
