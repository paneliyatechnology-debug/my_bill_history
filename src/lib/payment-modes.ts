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

  if (Array.isArray(record.journalEntries)) {
    const bankEntry = record.journalEntries.find(
      (je: any) =>
        je?.account &&
        (je.account.isBankLedger ||
          je.account.group?.name?.toLowerCase().includes("bank") ||
          (/bank/i.test(je.account.name || "") && !je.account.isCashLedger))
    );
    const cleaned = cleanBankCandidate(bankEntry?.account?.name);
    if (cleaned) return cleaned;
  }

  return "";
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
 * Appends "(Bank: <Bank Name>)" to a narration if a bank is involved and
 * not already mentioned.
 */
export function formatNarrationWithBank(
  narration: string | null | undefined,
  record: any
): string {
  const base = (narration || "").trim();
  const bankName = resolveBankName(record);
  if (bankName && !base.toLowerCase().includes(bankName.toLowerCase())) {
    return base ? `${base} (Bank: ${bankName})` : `Bank: ${bankName}`;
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
