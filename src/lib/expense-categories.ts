/** Shared storage key and helpers for Expense Categories across Expenses and Invoices. */
export const EXPENSE_CATEGORIES_STORAGE_KEY = "mybill_expense_categories";

/** Standard expense heads reused by Expenses and invoice additional charges (A–Z). */
export const DEFAULT_EXPENSE_CATEGORIES = [
  "Advertising & Marketing",
  "Bank Fee and Charges",
  "Electricity & Power",
  "Employee Salaries & Advances",
  "Freight & Cartage",
  "Legal & Professional Fees",
  "Miscellaneous Expenses",
  "Office Expenses",
  "Printing and Stationery",
  "Raw Material",
  "Rent Expense",
  "Repair & Maintenance",
  "Tea & Refreshment",
  "Telephone & Internet Expense",
  "Travel Expense",
];

/** Extracts company expense ledger heads consistently across Expenses and Additional Charges. */
export function extractExpenseLedgerCategoryNames(
  ledgers: Array<{ name?: string; group?: { nature?: string } }>
): string[] {
  return ledgers
    .filter(
      (l) =>
        l?.name &&
        (l.group?.nature === "EXPENSE" ||
          l.name.toLowerCase().includes("expense"))
    )
    .map((l) => String(l.name).trim())
    .filter(Boolean);
}

/** Deduplicates case-insensitively and sorts categories in natural A–Z / numeric order. */
export function sortExpenseCategories(items: Iterable<string>): string[] {
  const uniqueByLower = new Map<string, string>();
  for (const raw of items) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!uniqueByLower.has(key)) {
      uniqueByLower.set(key, trimmed);
    }
  }
  return Array.from(uniqueByLower.values()).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  );
}

/** Reads custom saved expense categories from browser storage safely. */
export function readStoredExpenseCategories(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = localStorage.getItem(EXPENSE_CATEGORIES_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item || "").trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

/** Persists custom expense categories to browser storage safely. */
export function saveStoredExpenseCategories(categories: string[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      EXPENSE_CATEGORIES_STORAGE_KEY,
      JSON.stringify(categories)
    );
  } catch {
    // ignore storage access error
  }
}
