export type ReportIconKey =
  | "receipt"
  | "shopping-cart"
  | "box"
  | "users"
  | "tag"
  | "layers"
  | "percent"
  | "sparkles";

export interface QuickReportConfig {
  id: string;
  tabId: string;
  title: string;
  titleGu: string;
  description: string;
  descriptionGu: string;
  icon: ReportIconKey;
  color: string;
  background: string;
  keywords: string[];
}

export interface DirectoryReportEntry {
  id: string;
  name: string;
  nameGu: string;
  tabId?: string;
  href?: string;
  keywords: string[];
}

export interface ReportCategoryConfig {
  id: string;
  title: string;
  titleGu: string;
  icon: ReportIconKey;
  color: string;
  background: string;
  reports: DirectoryReportEntry[];
}

export const QUICK_REPORTS: QuickReportConfig[] = [
  {
    id: "quick-sales",
    tabId: "sales-register",
    title: "Sales Report",
    titleGu: "વેચાણ અહેવાલ",
    description: "All your sales",
    descriptionGu: "તમારા તમામ વેચાણ બિલ",
    icon: "receipt",
    color: "#1673F9",
    background: "#E8F3FF",
    keywords: ["sales", "register", "invoices", "revenue"],
  },
  {
    id: "quick-purchase",
    tabId: "purchase-register",
    title: "Purchase Report",
    titleGu: "ખરીદી અહેવાલ",
    description: "All your purchases",
    descriptionGu: "તમારી તમામ ખરીદી",
    icon: "shopping-cart",
    color: "#16B84E",
    background: "#E7F9ED",
    keywords: ["purchase", "bills", "vendor", "supplier"],
  },
  {
    id: "quick-stock",
    tabId: "stock-summary",
    title: "Stock Report",
    titleGu: "સ્ટોક અહેવાલ",
    description: "Item & stock summary",
    descriptionGu: "આઇટમ અને સ્ટોક સારાંશ",
    icon: "box",
    color: "#F59A16",
    background: "#FFF3DF",
    keywords: ["stock", "inventory", "items", "godown", "valuation"],
  },
  {
    id: "quick-party",
    tabId: "outstanding",
    title: "Party Report",
    titleGu: "પાર્ટી અહેવાલ",
    description: "Customer & supplier",
    descriptionGu: "ગ્રાહક અને વેપારી સિલક",
    icon: "users",
    color: "#8755E8",
    background: "#F2EAFF",
    keywords: ["party", "customer", "supplier", "outstanding", "ledger"],
  },
];

export const REPORT_CATEGORIES: ReportCategoryConfig[] = [
  {
    id: "sales-reports",
    title: "Sales Reports",
    titleGu: "વેચાણ અહેવાલો",
    icon: "shopping-cart",
    color: "#1673F9",
    background: "#EDF5FF",
    reports: [
      {
        id: "sales-register",
        name: "Sales Register",
        nameGu: "વેચાણ રજિસ્ટર",
        tabId: "sales-register",
        keywords: ["sales", "register", "invoices", "gst"],
      },
      {
        id: "sales-summary",
        name: "Sales Summary",
        nameGu: "વેચાણ સારાંશ",
        tabId: "sales-summary",
        keywords: ["sales", "summary", "staff", "branch"],
      },
      {
        id: "item-sales-report",
        name: "Sales by Item",
        nameGu: "આઇટમ મુજબ વેચાણ",
        tabId: "item-sales-report",
        keywords: ["sales", "item", "product"],
      },
      {
        id: "sales-returns",
        name: "Sales Returns (Credit Notes)",
        nameGu: "વેચાણ પરત (ક્રેડિટ નોટ્સ)",
        tabId: "sales-returns",
        keywords: ["sales", "return", "credit note"],
      },
      {
        id: "party-sales-report",
        name: "Sales by Customer",
        nameGu: "ગ્રાહક મુજબ વેચાણ",
        tabId: "party-sales-report",
        keywords: ["sales", "customer", "party"],
      },
      {
        id: "quotations",
        name: "Quotations & Estimates",
        nameGu: "અંદાજ / કોટેશન પત્રક",
        tabId: "quotations",
        keywords: ["quotation", "estimate", "quote"],
      },
      {
        id: "delivery-challans",
        name: "Delivery Challans",
        nameGu: "ડિલિવરી ચલણ",
        tabId: "delivery-challans",
        keywords: ["delivery", "challan", "dispatch"],
      },
    ],
  },
  {
    id: "purchase-reports",
    title: "Purchase Reports",
    titleGu: "ખરીદી અહેવાલો",
    icon: "tag",
    color: "#16B84E",
    background: "#ECFAF1",
    reports: [
      {
        id: "purchase-register",
        name: "Purchase Register",
        nameGu: "ખરીદ રજિસ્ટર",
        tabId: "purchase-register",
        keywords: ["purchase", "register", "bills", "itc"],
      },
      {
        id: "purchase-summary",
        name: "Purchase Summary",
        nameGu: "ખરીદી સારાંશ",
        tabId: "purchase-summary",
        keywords: ["purchase", "summary"],
      },
      {
        id: "item-purchase-report",
        name: "Purchase by Item",
        nameGu: "આઇટમ મુજબ ખરીદી",
        tabId: "item-purchase-report",
        keywords: ["purchase", "item", "product"],
      },
      {
        id: "purchase-returns",
        name: "Purchase Returns (Debit Notes)",
        nameGu: "ખરીદ પરત (ડેબિટ નોટ્સ)",
        tabId: "purchase-returns",
        keywords: ["purchase", "return", "debit note"],
      },
      {
        id: "party-purchase-report",
        name: "Purchase by Supplier",
        nameGu: "વેપારી મુજબ ખરીદી",
        tabId: "party-purchase-report",
        keywords: ["purchase", "supplier", "vendor"],
      },
    ],
  },
  {
    id: "inventory-reports",
    title: "Inventory Reports",
    titleGu: "સ્ટોક અહેવાલો",
    icon: "box",
    color: "#F59A16",
    background: "#FFF6E9",
    reports: [
      {
        id: "stock-summary",
        name: "Stock Summary",
        nameGu: "સ્ટોક સિલક રિપોર્ટ",
        tabId: "stock-summary",
        keywords: ["stock", "summary", "inventory", "valuation"],
      },
      {
        id: "stock-ledger",
        name: "Stock Ledger",
        nameGu: "સ્ટોક ખાતાવહી",
        tabId: "stock-movement",
        keywords: ["stock", "ledger", "inward", "outward"],
      },
      {
        id: "low-stock-alert",
        name: "Low Stock Items",
        nameGu: "ઓછા સ્ટોકની ચેતવણી",
        tabId: "low-stock-alert",
        keywords: ["low stock", "reorder", "alert"],
      },
      {
        id: "item-movement",
        name: "Item Movement",
        nameGu: "આઇટમ હિલચાલ",
        tabId: "stock-movement",
        keywords: ["item", "movement", "transfer", "godown"],
      },
      {
        id: "item-batch-report",
        name: "Item Batch & Expiry",
        nameGu: "આઇટમ બેચ અને એક્સપાયરી",
        tabId: "item-batch-report",
        keywords: ["batch", "expiry", "fifo"],
      },
    ],
  },
  {
    id: "accounting-reports",
    title: "Accounting Reports",
    titleGu: "હિસાબી અહેવાલો",
    icon: "layers",
    color: "#8054E8",
    background: "#F3EFFF",
    reports: [
      {
        id: "profit-loss",
        name: "Profit & Loss Account",
        nameGu: "નફા-નુકસાન ખાતું",
        tabId: "profit-loss",
        keywords: ["profit", "loss", "p&l", "income"],
      },
      {
        id: "balance-sheet",
        name: "Balance Sheet",
        nameGu: "પાકું સરવૈયું",
        tabId: "balance-sheet",
        keywords: ["balance sheet", "assets", "liabilities"],
      },
      {
        id: "trial-balance",
        name: "Trial Balance",
        nameGu: "કાચું સરવૈયું",
        tabId: "trial-balance",
        keywords: ["trial balance", "ledger", "debit", "credit"],
      },
      {
        id: "daybook",
        name: "Day Book",
        nameGu: "રોજમેળ (Day Book)",
        tabId: "daybook",
        keywords: ["daybook", "day book", "rojmel", "daily"],
      },
      {
        id: "cash-flow",
        name: "Cash Flow Statement",
        nameGu: "રોકડ પ્રવાહ પત્રક",
        tabId: "cash-flow",
        keywords: ["cash flow", "liquidity"],
      },
      {
        id: "general-ledger",
        name: "General Ledger",
        nameGu: "જનરલ લેજર (ખાતાવહી)",
        href: "/reports/general-ledger",
        keywords: ["general ledger", "accounts", "khata"],
      },
      {
        id: "tally-insights",
        name: "Tally Insights & XML",
        nameGu: "ટેલી XML અને એનાલિટિક્સ",
        href: "/reports/tally-insights",
        keywords: ["tally", "xml", "tds", "tcs", "salesperson"],
      },
    ],
  },
  {
    id: "tax-gst-reports",
    title: "Tax (GST) Reports",
    titleGu: "જીએસટી અહેવાલો",
    icon: "percent",
    color: "#1673F9",
    background: "#EDF5FF",
    reports: [
      {
        id: "gstr-1",
        name: "GSTR-1 (Sales)",
        nameGu: "જીએસટીઆર-૧ (વેચાણ)",
        tabId: "gstr-1",
        keywords: ["gstr-1", "gstr1", "gst", "sales", "b2b", "b2c"],
      },
      {
        id: "gstr-2",
        name: "GSTR-2 (Purchase)",
        nameGu: "જીએસટીઆર-૨ (ખરીદી)",
        tabId: "purchase-register",
        keywords: ["gstr-2", "gstr2", "gstr-2b", "gst", "purchase", "itc"],
      },
      {
        id: "gstr-3b",
        name: "GSTR-3B (Summary)",
        nameGu: "જીએસટીઆર-૩બી (સારાંશ)",
        tabId: "gstr-3b",
        keywords: ["gstr-3b", "gstr3b", "gst", "summary", "return"],
      },
      {
        id: "hsn-sales-summary",
        name: "HSN Wise Summary",
        nameGu: "HSN વાઈઝ સારાંશ",
        tabId: "hsn-sales-summary",
        keywords: ["hsn", "sac", "gst", "table 12"],
      },
      {
        id: "gst-sales-hsn",
        name: "GST Sales (With HSN)",
        nameGu: "જીએસટી વેચાણ (HSN સાથે)",
        tabId: "gst-sales-hsn",
        keywords: ["gst", "sales", "hsn"],
      },
      {
        id: "gst-purchase-hsn",
        name: "GST Purchase (With HSN)",
        nameGu: "જીએસટી ખરીદી (HSN સાથે)",
        tabId: "gst-purchase-hsn",
        keywords: ["gst", "purchase", "hsn"],
      },
      {
        id: "e-invoice-reconciliation",
        name: "E-Invoice Reconciliation",
        nameGu: "ઈ-ઇનવોઇસ રિકન્સિલિયેશન",
        href: "/reports/e-invoice-reconciliation",
        keywords: ["e-invoice", "einvoice", "irn", "gst"],
      },
    ],
  },
  {
    id: "party-reports",
    title: "Party Reports",
    titleGu: "પાર્ટી અહેવાલો",
    icon: "users",
    color: "#00A88F",
    background: "#E9FAF6",
    reports: [
      {
        id: "party-aging",
        name: "Receivable Ageing",
        nameGu: "ઉઘરાણી મુદત વિશ્લેષણ",
        tabId: "party-aging",
        keywords: ["aging", "ageing", "receivable", "overdue"],
      },
      {
        id: "party-ledger",
        name: "Party Statement (Ledger)",
        nameGu: "પાર્ટી ખાતાવહી (લેજર)",
        tabId: "party-ledger",
        keywords: ["party", "statement", "ledger", "khata"],
      },
      {
        id: "outstanding",
        name: "Party Outstanding",
        nameGu: "પાર્ટી બાકી સિલક",
        tabId: "outstanding",
        keywords: ["outstanding", "receivables", "payables", "dues"],
      },
      {
        id: "party-by-item",
        name: "Party by Item",
        nameGu: "આઇટમ મુજબ પાર્ટી",
        tabId: "party-sales-report",
        keywords: ["party", "item", "customer"],
      },
    ],
  },
  {
    id: "other-reports",
    title: "Other Reports",
    titleGu: "અન્ય અહેવાલો",
    icon: "sparkles",
    color: "#E75A85",
    background: "#FFF0F4",
    reports: [
      {
        id: "bill-wise-profit",
        name: "Bill Wise Profit",
        nameGu: "બીલ દીઠ નફો",
        tabId: "bill-wise-profit",
        keywords: ["profit", "margin", "bill"],
      },
      {
        id: "expense-category",
        name: "Expense Category Report",
        nameGu: "ખર્ચ કેટેગરી પત્રક",
        tabId: "expense-category",
        keywords: ["expense", "category", "overhead"],
      },
      {
        id: "receipt-payment",
        name: "Cash & Bank Report",
        nameGu: "રોકડ અને બેંક રિપોર્ટ",
        tabId: "receipt-payment",
        keywords: ["cash", "bank", "receipt", "payment"],
      },
      {
        id: "audit-trail",
        name: "Audit Trail",
        nameGu: "ઓડિટ ટ્રેઇલ",
        tabId: "audit-trail",
        keywords: ["audit", "trail", "activity", "logs"],
      },
    ],
  },
];
