import { SITE_URL } from "./seo-metadata";

export interface IntlRegionConfig {
  code: "in" | "us" | "uk" | "ae";
  hreflang: string;
  ogLocale: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
  taxSystem: string;
  taxSummary: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  highlights: string[];
}

export const INTL_REGIONS: Record<IntlRegionConfig["code"], IntlRegionConfig> = {
  in: {
    code: "in",
    hreflang: "en-IN",
    ogLocale: "en_IN",
    countryName: "India",
    currency: "INR",
    currencySymbol: "₹",
    taxSystem: "GST (CGST, SGST, IGST)",
    taxSummary:
      "Statutory Indian GST invoicing with HSN/SAC codes, e-Invoicing (IRN), e-Way Bills, and GSTR-1 / GSTR-3B / GSTR-2B reconciliation.",
    title: "MyOwnBillBook India — GST Billing, Inventory & Accounting Software",
    description:
      "Built for Indian businesses: statutory GST billing in INR (₹), multi-godown inventory, barcode POS, and double-entry accounting in English & Gujarati.",
    h1: "GST Billing, Inventory & Accounting Software for India",
    subtitle:
      "Primary market edition built for Indian retailers, wholesalers, and SMEs with INR (₹) currency, CGST/SGST/IGST automation, UPI QR payments, and Rojmel.",
    highlights: [
      "INR (₹) currency & Indian numbering format",
      "CGST, SGST, IGST & HSN/SAC compliance",
      "E-Invoice & E-Way Bill integration",
      "English & Gujarati bilingual interface",
    ],
  },
  us: {
    code: "us",
    hreflang: "en-US",
    ogLocale: "en_US",
    countryName: "United States",
    currency: "USD",
    currencySymbol: "$",
    taxSystem: "US Sales Tax",
    taxSummary:
      "Clean USD ($) invoicing, multi-warehouse inventory tracking, expense categorization, and double-entry accounting for US small businesses.",
    title: "MyOwnBillBook US — Online Invoicing, Inventory & Accounting Software",
    description:
      "Cloud invoicing, inventory management, and double-entry bookkeeping in USD ($) for US small businesses, retailers, and wholesalers.",
    h1: "Online Invoicing, Inventory & Accounting Software (USD)",
    subtitle:
      "Manage USD ($) invoices, customer receivables, supplier bills, multi-warehouse stock, and Profit & Loss reporting in one cloud workspace.",
    highlights: [
      "USD ($) currency & US tax-ready line items",
      "Online invoice sharing & payment tracking",
      "Multi-warehouse stock & reorder alerts",
      "Double-entry Chart of Accounts & P&L",
    ],
  },
  uk: {
    code: "uk",
    hreflang: "en-GB",
    ogLocale: "en_GB",
    countryName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    taxSystem: "UK VAT",
    taxSummary:
      "GBP (£) invoicing with configurable tax rates, customer & supplier ledgers, expense tracking, and real-time financial statements.",
    title: "MyOwnBillBook UK — Online Invoicing & Accounting Software (GBP)",
    description:
      "Create GBP (£) invoices, manage inventory, track expenses, and automate double-entry accounting for UK small businesses.",
    h1: "Online Invoicing, Stock & Accounting Software for UK Businesses (GBP)",
    subtitle:
      "Issue clean GBP (£) invoices, track customer payments, control stock across locations, and review Trial Balance and P&L anytime.",
    highlights: [
      "GBP (£) currency formatting & tax support",
      "Professional PDF invoices & quotes",
      "Inventory control & purchase management",
      "Automated double-entry ledgers",
    ],
  },
  ae: {
    code: "ae",
    hreflang: "en-AE",
    ogLocale: "en_AE",
    countryName: "United Arab Emirates",
    currency: "AED",
    currencySymbol: "AED",
    taxSystem: "UAE 5% VAT",
    taxSummary:
      "AED invoicing with configurable 5% VAT tax rates, multi-godown stock control, POS counter checkout, and receivables tracking.",
    title: "MyOwnBillBook UAE — VAT Invoicing, POS & Inventory Software (AED)",
    description:
      "Cloud billing, 5% VAT-ready invoicing in AED, POS counter checkout, and inventory management for UAE traders and retail shops.",
    h1: "Online Invoicing, POS & Inventory Software for UAE Businesses (AED)",
    subtitle:
      "Built for UAE trading, retail, and wholesale teams using AED currency, configurable VAT rates, multi-warehouse stock, and fast POS billing.",
    highlights: [
      "AED currency & 5% VAT rate support",
      "Fast barcode POS & thermal receipts",
      "Multi-warehouse stock & transfers",
      "Customer & supplier balance tracking",
    ],
  },
};

export function getIntlHreflangMap(): Record<string, string> {
  return {
    "en-IN": `${SITE_URL}/in`,
    "en-US": `${SITE_URL}/us`,
    "en-GB": `${SITE_URL}/uk`,
    "en-AE": `${SITE_URL}/ae`,
    "x-default": `${SITE_URL}/in`,
  };
}
