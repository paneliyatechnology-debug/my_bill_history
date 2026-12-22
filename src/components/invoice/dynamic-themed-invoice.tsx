"use client";

import React, { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import { apiClient, extractList } from "@/lib/api-client";
import { InvoiceStudioState } from "@/components/invoice/invoice-settings-studio";
import {
  FestiveBackgroundSvg,
  getDynamicFestiveSkin,
  resolvePreviewLayout,
} from "@/components/invoice/invoice-live-preview";
import { resolveThemeDefinition } from "@/lib/invoice-theme-keys";
import { AlertTriangle } from "lucide-react";
import { INDIAN_STATES, getStateDisplayName, resolvePartyStateCode, formatDate } from "@/shared-types";
import { resolveInvoiceCopyLabel } from "@/lib/invoice-copy-types";
import { getInvoicePaddingPx, hasCustomLetterpadMargins } from "@/lib/invoice-margins";

export interface DynamicInvoiceParty {
  id?: string;
  name?: string;
  nameGujarati?: string;
  tradeName?: string;
  gstin?: string;
  stateCode?: string;
  phone?: string;
  email?: string;
  billingAddress?: any;
  shippingAddress?: any;
  currentBalance?: number;
}

export interface DynamicInvoiceItem {
  id?: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  discountPercent?: number;
  taxRate?: number;
  taxableAmount: number;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
  totalAmount: number;
  unit?: string;
  batchNo?: string;
  expDate?: string;
  mfgDate?: string;
  item?: { name?: string; nameGujarati?: string; sku?: string };
}

export interface DynamicInvoiceData {
  id?: string;
  category?: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  deliveryChallanId?: string | null;
  deliveryChallanNumber?: string | null;
  deliveryChallanDate?: string | Date | null;
  deliveryChallan?: {
    id?: string;
    challanNumber?: string;
    challanDate?: string | Date;
    status?: string;
  } | null;
  status?: string;
  paymentMode?: string;
  placeOfSupply?: string;
  isB2B?: boolean;
  taxableAmount: number;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
  roundOff?: number;
  grandTotal: number;
  paidAmount?: number;
  balanceAmount?: number;
  outstandingBalance?: number;
  notes?: string;
  freight?: number;
  freightAmount?: number;
  additionalCharges?: number | string | Array<{ name?: string; amount: number; taxRate?: number }>;
  discountTotal?: number;
  discountAmount?: number;
  overallDiscount?: number;
  shippingAddress?: any;
  party?: DynamicInvoiceParty;
  items: DynamicInvoiceItem[];
  eWayBillRecord?: any;
  eInvoiceRecord?: {
    irn: string;
    ackNo: string;
    ackDate: string;
    signedInvoice?: string;
    signedQrCode?: string;
    status: string;
    cancelReason?: string;
    cancelledAt?: string;
  } | null;
  isEinvoiceDraft?: boolean;
  bankAccount?: any;
  copyType?: string;
}

export interface DynamicCompanyData {
  id?: string;
  legalName?: string;
  tradeName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  pincode?: string;
  stateCode?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  pan?: string;
  upiVpa?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  branchName?: string;
  accountHolderName?: string;
  logoUrl?: string;
  signatureUrl?: string;
}

function numberToWordsINR(amount: number): string {
  const a = [
    "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ", "Ten ",
    "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ", "Seventeen ", "Eighteen ", "Nineteen ",
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function inWords(num: number): string {
    if ((num = num.toString().length > 9 ? parseFloat(num.toString().substring(0, 9)) : num) === 0) return "";
    const n = ("000000000" + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return "";
    let str = "";
    str += Number(n[1]) !== 0 ? (a[Number(n[1])] || b[Number(n[1][0])] + " " + a[Number(n[1][1])]) + "Crore " : "";
    str += Number(n[2]) !== 0 ? (a[Number(n[2])] || b[Number(n[2][0])] + " " + a[Number(n[2][1])]) + "Lakh " : "";
    str += Number(n[3]) !== 0 ? (a[Number(n[3])] || b[Number(n[3][0])] + " " + a[Number(n[3][1])]) + "Thousand " : "";
    str += Number(n[4]) !== 0 ? (a[Number(n[4])] || b[Number(n[4][0])] + " " + a[Number(n[4][1])]) + "Hundred " : "";
    str += Number(n[5]) !== 0 ? ((str !== "") ? "and " : "") + (a[Number(n[5])] || b[Number(n[5][0])] + " " + a[Number(n[5][1])]) : "";
    return str.trim();
  }

  const whole = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - whole) * 100);
  let res = whole === 0 ? "Zero Rupees" : inWords(whole) + " Rupees";
  if (paise > 0) {
    res += " and " + inWords(paise) + " Paise";
  }
  return res + " Only";
}

function formatAddress(addr: any): string {
  if (!addr) return "";
  if (typeof addr === "string") return addr;
  const parts = [
    addr.addressLine1 || addr.line1 || addr.street,
    addr.addressLine2 || addr.line2,
    addr.city,
    addr.state,
    addr.pincode || addr.postalCode,
  ].filter(Boolean);
  return parts.join(", ");
}

export function getPaperSizeDimensions(size: string = "A4") {
  switch (size?.toUpperCase()) {
    case "A5":
      return {
        className: "max-w-[559px] min-h-[794px]",
        name: "A5 (Half Page: 148 × 210 mm)",
        aspectRatio: "148 / 210",
      };
    case "US_LETTER":
    case "LETTER":
      return {
        className: "max-w-[816px] min-h-[1056px]",
        name: "US Letter (216 × 279 mm)",
        aspectRatio: "216 / 279",
      };
    case "LEGAL":
      return {
        className: "max-w-[816px] min-h-[1345px]",
        name: "Legal (216 × 356 mm)",
        aspectRatio: "216 / 356",
      };
    case "THERMAL_80":
    case "THERMAL":
      return {
        className: "max-w-[320px] min-h-[500px]",
        name: "Thermal POS (80 mm)",
        aspectRatio: "auto",
      };
    case "DL":
      return {
        className: "max-w-[374px] min-h-[794px]",
        name: "DL Envelope (99 × 210 mm)",
        aspectRatio: "99 / 210",
      };
    case "A4":
    default:
      return {
        className: "max-w-[794px] min-h-[1123px]",
        name: "A4 Size (210 × 297 mm)",
        aspectRatio: "210 / 297",
      };
  }
}

export interface DynamicInvoicePdfPageConfig {
  enabled: boolean;
  autoHeight?: boolean;
  items?: DynamicInvoiceItem[];
  itemStartIndex?: number;
  showItemsTable?: boolean;
  showEInvoiceBanner?: boolean;
  showTaxSummary?: boolean;
  showTotalsFooter?: boolean;
  pageInfo?: { current: number; total: number };
  sheetWidthPx?: number;
  sheetHeightPx?: number;
  preloaded?: {
    signatureUrl?: string;
    festiveBgUrl?: string;
    logoUrl?: string;
    bankLedger?: any;
    upiQrDataUrl?: string;
    eInvoiceQrDataUrl?: string;
    barcodeDataUrl?: string;
  };
}

export function DynamicThemedInvoice({
  invoice,
  settings,
  company,
  printableId = "printable-invoice",
  pdfPage,
}: {
  invoice: DynamicInvoiceData;
  settings: InvoiceStudioState;
  company?: DynamicCompanyData | null;
  printableId?: string;
  pdfPage?: DynamicInvoicePdfPageConfig;
}) {
  const isPdf = Boolean(pdfPage?.enabled);
  const isPdfAuto = Boolean(isPdf && pdfPage?.autoHeight);
  const sheetW = pdfPage?.sheetWidthPx || 794;
  const sheetH = pdfPage?.sheetHeightPx || 1123;
  const customMarginsActive = hasCustomLetterpadMargins(settings);
  const marginPad = getInvoicePaddingPx(settings, 24);
  const marginPaddingStyle: React.CSSProperties =
    customMarginsActive || isPdf
      ? {
        paddingTop: `${marginPad.top}px`,
        paddingRight: `${marginPad.right}px`,
        paddingBottom: `${marginPad.bottom}px`,
        paddingLeft: `${marginPad.left}px`,
      }
      : {};
  const pdfRootStyle: React.CSSProperties = isPdf
    ? {
      width: `${sheetW}px`,
      maxWidth: `${sheetW}px`,
      ...marginPaddingStyle,
      ...(isPdfAuto ? { minHeight: "0px" } : { height: `${sheetH}px`, minHeight: `${sheetH}px` }),
    }
    : marginPaddingStyle;
  const printMarginOverrideStyle =
    !isPdf && customMarginsActive ? (
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0mm !important; }
          #${printableId} {
            padding-top: ${marginPad.top}px !important;
            padding-right: ${marginPad.right}px !important;
            padding-bottom: ${marginPad.bottom}px !important;
            padding-left: ${marginPad.left}px !important;
          }
        }
      `}</style>
    ) : null;
  const visibleItems = isPdf && pdfPage?.items !== undefined ? pdfPage.items : (invoice.items || []);
  const itemStartIndex = isPdf ? (pdfPage?.itemStartIndex ?? 0) : 0;
  const showEInvoice = isPdf ? (pdfPage?.showEInvoiceBanner ?? true) : true;
  const showItemsTable = isPdf ? (pdfPage?.showItemsTable ?? true) : true;
  const showTaxSummary = isPdf ? (pdfPage?.showTaxSummary ?? true) : true;
  const showTotalsFooter = isPdf ? (pdfPage?.showTotalsFooter ?? true) : true;
  const pageInfo = isPdf ? pdfPage?.pageInfo : undefined;
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>(pdfPage?.preloaded?.upiQrDataUrl || "");
  const [eInvoiceQrDataUrl, setEInvoiceQrDataUrl] = useState<string>(pdfPage?.preloaded?.eInvoiceQrDataUrl || "");

  const companyName =
    company?.tradeName ||
    company?.legalName ||
    "JK Enterprise";
  const rawSignatureUrl =
    (isPdf && pdfPage?.preloaded?.signatureUrl !== undefined
      ? pdfPage.preloaded.signatureUrl
      : settings.signatureUrl || company?.signatureUrl) || "";
  const [fetchedSignatureUrl, setFetchedSignatureUrl] = useState("");

  useEffect(() => {
    if (isPdf && pdfPage?.preloaded?.signatureUrl !== undefined) {
      setFetchedSignatureUrl(pdfPage.preloaded.signatureUrl);
      return;
    }
    if (
      rawSignatureUrl &&
      (rawSignatureUrl.startsWith("data:") ||
        rawSignatureUrl.startsWith("blob:") ||
        rawSignatureUrl.startsWith("http"))
    ) {
      setFetchedSignatureUrl(rawSignatureUrl);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("billing_auth_token") : null;
        if (!token) return;
        const tenantRaw = typeof window !== "undefined" ? localStorage.getItem("billing_tenant_context") : null;
        const tenant = tenantRaw ? JSON.parse(tenantRaw) : {};
        const headers: Record<string, string> = {};
        headers.Authorization = `Bearer ${token}`;
        if (tenant.organizationId) headers["x-organization-id"] = tenant.organizationId;
        if (tenant.companyId) headers["x-company-id"] = tenant.companyId;
        if (tenant.branchId) headers["x-branch-id"] = tenant.branchId;

        const endpoint =
          rawSignatureUrl && rawSignatureUrl.startsWith("/api/v1")
            ? `${apiClient.getBaseUrl()}${rawSignatureUrl.replace(/^\/api\/v1/, "")}`
            : `${apiClient.getBaseUrl()}/tenants/company/signature`;

        const res = await fetch(endpoint, { headers });
        if (!res.ok || cancelled) return;
        const blob = await res.blob();
        if (!blob || blob.size === 0) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          if (!cancelled && typeof reader.result === "string") {
            setFetchedSignatureUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      } catch {
        // Ignore if signature image is not available
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [rawSignatureUrl, company?.id, isPdf, pdfPage?.preloaded?.signatureUrl]);

  const resolvedSignatureUrl =
    isPdf && pdfPage?.preloaded?.signatureUrl !== undefined
      ? pdfPage.preloaded.signatureUrl
      : rawSignatureUrl.startsWith("data:") ||
        rawSignatureUrl.startsWith("blob:") ||
        rawSignatureUrl.startsWith("http")
        ? rawSignatureUrl
        : fetchedSignatureUrl;
  const companyAddress = [
    company?.addressLine1,
    company?.addressLine2,
    company?.city,
    company?.pincode ? `- ${company.pincode}` : "",
  ]
    .filter(Boolean)
    .join(", ") || "Amreli, Gujarat, 365630";
  const companyPhone = company?.phone || "9898990001";
  const companyGstin = company?.gstin || "24AAAPL1234C1ZV";
  const companyPan = company?.pan || "";
  const companyStateCode = company?.stateCode || "24";
  const companyStateName = INDIAN_STATES[companyStateCode]?.name || "Gujarat";
  const partyStateCode = invoice.party?.stateCode || resolvePartyStateCode(invoice.party);
  const displayPlaceOfSupply = invoice.placeOfSupply
    ? getStateDisplayName(invoice.placeOfSupply)
    : getStateDisplayName(companyStateCode);

  const partyName = invoice.party?.name || invoice.party?.tradeName || "Cash Customer / Walk-in";
  const partyAddress = formatAddress(invoice.party?.billingAddress) || "Local Customer";
  const shippingAddress =
    formatAddress(invoice.party?.shippingAddress) || partyAddress;
  const partyGstin = invoice.party?.gstin || "";
  const partyPhone = invoice.party?.phone || "";
  const partyBalance =
    invoice.party?.currentBalance !== undefined ? invoice.party.currentBalance : 0;

  const docCategory = invoice.category || "TAX_INVOICE";
  const isPurchase =
    docCategory === "PURCHASE_INVOICE" ||
    docCategory === "PURCHASE" ||
    docCategory === "PURCHASE_ORDER" ||
    docCategory === "PURCHASE_RETURN" ||
    docCategory === "DEBIT_MEMO";

  const docTitle =
    docCategory === "PURCHASE_INVOICE" || docCategory === "PURCHASE"
      ? "PURCHASE BILL"
      : docCategory === "PURCHASE_ORDER"
        ? "PURCHASE ORDER"
        : docCategory === "PURCHASE_RETURN"
          ? "PURCHASE RETURN"
          : docCategory === "DEBIT_MEMO"
            ? "DEBIT MEMO"
            : docCategory === "DEBIT_NOTE"
              ? "DEBIT NOTE"
              : docCategory === "SALES_RETURN"
                ? "SALES RETURN"
                : docCategory === "CREDIT_NOTE"
                  ? "CREDIT NOTE"
                  : docCategory === "QUOTATION" || docCategory === "ESTIMATE"
                    ? "QUOTATION"
                    : docCategory === "PROFORMA_INVOICE" || docCategory === "PROFORMA"
                      ? "PROFORMA INVOICE"
                      : docCategory === "SALES_ORDER"
                        ? "SALES ORDER"
                        : docCategory === "DELIVERY_CHALLAN"
                          ? "DELIVERY CHALLAN"
                          : docCategory === "BILL_OF_SUPPLY"
                            ? "BILL OF SUPPLY"
                            : "TAX INVOICE";

  const docSubtitle =
    docCategory === "DEBIT_MEMO"
      ? "(PURCHASE RETURN / DEBIT MEMO)"
      : docCategory === "DEBIT_NOTE"
        ? "(DEBIT NOTE / SALES ADJUSTMENT)"
        : docCategory === "SALES_RETURN"
          ? "(GOODS RETURN INWARD MEMORANDUM)"
          : docCategory === "CREDIT_NOTE"
            ? "(CREDIT NOTE / SALES ADJUSTMENT)"
            : docCategory === "PURCHASE_ORDER"
              ? "(PURCHASE ORDER VOUCHER)"
              : docCategory === "PURCHASE_RETURN"
                ? "(GOODS RETURN MEMORANDUM)"
                : docCategory === "PURCHASE_INVOICE" || docCategory === "PURCHASE"
                  ? "(PURCHASE INWARD VOUCHER)"
                  : docCategory === "QUOTATION" || docCategory === "ESTIMATE"
                    ? "(ESTIMATE / QUOTATION)"
                    : docCategory === "PROFORMA_INVOICE" || docCategory === "PROFORMA"
                      ? "(PROFORMA INVOICE)"
                      : docCategory === "SALES_ORDER"
                        ? "(SALES ORDER VOUCHER)"
                        : docCategory === "DELIVERY_CHALLAN"
                          ? "(DELIVERY CHALLAN - TRANSPORT COPY)"
                          : resolveInvoiceCopyLabel(invoice.copyType);

  const docNumberLabel =
    docCategory === "PURCHASE_ORDER"
      ? "PO Number"
      : docCategory === "PURCHASE_RETURN"
        ? "Return No"
        : docCategory === "DEBIT_MEMO"
          ? "Debit Memo No"
          : docCategory === "DEBIT_NOTE"
            ? "Debit Note No"
            : docCategory === "SALES_RETURN"
              ? "Return No"
              : docCategory === "CREDIT_NOTE"
                ? "Credit Note No"
                : docCategory === "PURCHASE_INVOICE" || docCategory === "PURCHASE"
                  ? "Purchase Bill No"
                  : docCategory === "DELIVERY_CHALLAN"
                    ? "Challan No"
                    : docCategory === "QUOTATION" || docCategory === "ESTIMATE"
                      ? "Quotation No"
                      : docCategory === "PROFORMA_INVOICE" || docCategory === "PROFORMA"
                        ? "Proforma No"
                        : docCategory === "SALES_ORDER"
                          ? "Order No"
                          : "Invoice No";

  // Ensure browser Print -> Save as PDF uses the document number & party name instead of the static app title
  useEffect(() => {
    if (isPdf || typeof document === "undefined") return;
    const prevTitle = document.title;
    const rawNumber = String(invoice?.invoiceNumber || "").trim();
    const safeNumber = rawNumber.replace(/[\/\\?%*:|"<>]/g, "_");
    const safeParty = String(partyName || "")
      .replace(/[\/\\?%*:|"<>]/g, "_")
      .trim();
    const baseTitle = safeNumber
      ? safeParty && safeParty !== "Cash Customer _ Walk-in"
        ? `${safeNumber} - ${safeParty}`
        : safeNumber
      : `${docTitle} - MyOwn BillBook`;

    const buildUniqueTitle = () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const stamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      return `${baseTitle} - ${stamp}`;
    };

    const applyTitle = () => {
      document.title = buildUniqueTitle();
    };
    document.title = baseTitle;
    window.addEventListener("beforeprint", applyTitle);

    return () => {
      window.removeEventListener("beforeprint", applyTitle);
      document.title = prevTitle;
    };
  }, [invoice?.invoiceNumber, partyName, docTitle, isPdf]);

  const resolvedDef = resolveThemeDefinition(
    settings.uniqueThemeKey || settings.festiveTheme || settings.themeId,
    settings.festiveVariant
  );
  const layout = resolvedDef.isFestive ? "festival" : resolvedDef.uniqueKey;
  const activeColor = settings.accentColor || "#111111";
  const skin = resolvedDef.isFestive ? getDynamicFestiveSkin(resolvedDef.baseTheme, resolvedDef) : null;

  const [fallbackBankLedger, setFallbackBankLedger] = useState<any>(
    isPdf && pdfPage?.preloaded?.bankLedger !== undefined ? pdfPage.preloaded.bankLedger : null
  );

  const invBank = (invoice as any)?.bankAccount;
  const compBankName = company?.bankName || "";
  const compBankAcc = (company as any)?.bankAccountNo || company?.accountNumber || "";
  const compBankIfsc = (company as any)?.bankIfsc || company?.ifscCode || "";

  useEffect(() => {
    if (isPdf && pdfPage?.preloaded?.bankLedger !== undefined) {
      setFallbackBankLedger(pdfPage.preloaded.bankLedger);
      return;
    }
    const hasExplicitBank =
      Boolean(invBank?.bankName || invBank?.name || invBank?.bankAccountNo || invBank?.accountNumber) ||
      Boolean(compBankName && compBankAcc);
    if (hasExplicitBank || settings.selectedBankAccount === "none") return;

    let cancelled = false;
    apiClient
      .get<any>("/accounting/ledgers", { nature: "ASSET", limit: 50 })
      .then((res) => {
        if (cancelled) return;
        const list = extractList<any>(res).filter((l: any) => l.isActive !== false);
        const bankLedgers = list.filter(
          (l: any) =>
            l.isBankLedger ||
            l.group?.name?.toLowerCase().includes("bank") ||
            (/bank/i.test(l.name || "") && !l.isCashLedger)
        );
        if (bankLedgers.length === 0) return;
        const matched =
          settings.selectedBankAccount && settings.selectedBankAccount !== "primary"
            ? bankLedgers.find((l: any) => l.id === settings.selectedBankAccount) || bankLedgers[0]
            : bankLedgers[0];
        setFallbackBankLedger(matched || null);
      })
      .catch(() => { });

    return () => {
      cancelled = true;
    };
  }, [
    invBank?.bankName,
    invBank?.name,
    invBank?.bankAccountNo,
    invBank?.accountNumber,
    compBankName,
    compBankAcc,
    settings.selectedBankAccount,
    company?.id,
    isPdf,
    pdfPage?.preloaded?.bankLedger,
  ]);

  const bankAccountVal =
    invBank?.bankAccountNo ||
    invBank?.accountNumber ||
    compBankAcc ||
    fallbackBankLedger?.bankAccountNo ||
    fallbackBankLedger?.accountNumber ||
    "";
  const bankHolderName =
    invBank?.accountHolderName ||
    company?.accountHolderName ||
    fallbackBankLedger?.accountHolderName ||
    company?.tradeName ||
    company?.legalName ||
    companyName;
  const bankIfsc =
    invBank?.bankIfsc ||
    invBank?.ifscCode ||
    compBankIfsc ||
    fallbackBankLedger?.bankIfsc ||
    fallbackBankLedger?.ifscCode ||
    "";
  const bankName =
    invBank?.bankName ||
    invBank?.name ||
    compBankName ||
    fallbackBankLedger?.bankName ||
    fallbackBankLedger?.name ||
    "";
  const bankBranch =
    invBank?.bankBranch ||
    invBank?.branchName ||
    (company as any)?.bankBranch ||
    company?.branchName ||
    fallbackBankLedger?.bankBranch ||
    fallbackBankLedger?.branchName ||
    "";
  const upiVpa =
    invBank?.upiVpa ||
    company?.upiVpa ||
    (company as any)?.upiId ||
    fallbackBankLedger?.upiVpa ||
    "";

  const cleanUpiVpa = upiVpa.trim();
  const cleanBankAcc = bankAccountVal.replace(/\s+/g, "");
  const cleanBankIfsc = bankIfsc.trim().toUpperCase();
  const effectiveUpiVpa =
    cleanUpiVpa || (cleanBankAcc && cleanBankIfsc ? `${cleanBankAcc}@${cleanBankIfsc}.ifsc.npci` : "");
  const shouldShowUpiQr = Boolean(
    settings.selectedPaymentQr && settings.selectedPaymentQr !== "none" && effectiveUpiVpa,
  );

  // Generate Barcode (when not preloaded for PDF)
  useEffect(() => {
    if (isPdf && pdfPage?.preloaded?.barcodeDataUrl !== undefined) return;
    if (barcodeRef.current && bankAccountVal) {
      try {
        JsBarcode(barcodeRef.current, bankAccountVal, {
          format: "CODE128",
          width: 1.3,
          height: 32,
          displayValue: true,
          fontSize: 10,
          margin: 1,
        });
      } catch { }
    }
  }, [bankAccountVal, isPdf, pdfPage?.preloaded?.barcodeDataUrl]);

  // Generate UPI QR Code as data URL so both preview and PDF render crisp 80px without canvas sizing glitches
  useEffect(() => {
    if (isPdf && pdfPage?.preloaded?.upiQrDataUrl !== undefined) {
      setUpiQrDataUrl(pdfPage.preloaded.upiQrDataUrl);
      return;
    }
    if (!shouldShowUpiQr || !effectiveUpiVpa) {
      setUpiQrDataUrl("");
      return;
    }
    let cancelled = false;
    const rawBal =
      invoice.balanceAmount !== undefined
        ? Number(invoice.balanceAmount)
        : Number(invoice.grandTotal);
    const amtParam =
      Number.isFinite(rawBal) && rawBal > 0 ? `&am=${rawBal.toFixed(2)}` : "";
    const noteParam = encodeURIComponent(`Invoice ${invoice.invoiceNumber || ""}`.trim());
    const upiUrl = `upi://pay?pa=${encodeURIComponent(effectiveUpiVpa)}&pn=${encodeURIComponent(companyName)}${amtParam}&cu=INR&tn=${noteParam}`;
    QRCode.toDataURL(upiUrl, {
      width: 168,
      margin: 1,
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setUpiQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setUpiQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [
    isPdf,
    pdfPage?.preloaded?.upiQrDataUrl,
    shouldShowUpiQr,
    effectiveUpiVpa,
    companyName,
    invoice.balanceAmount,
    invoice.grandTotal,
    invoice.invoiceNumber,
    layout,
  ]);

  // Generate E-Invoice Signed QR Code as data URL
  useEffect(() => {
    if (isPdf && pdfPage?.preloaded?.eInvoiceQrDataUrl !== undefined) {
      setEInvoiceQrDataUrl(pdfPage.preloaded.eInvoiceQrDataUrl);
      return;
    }
    const signedQr = invoice.eInvoiceRecord?.signedQrCode;
    if (!signedQr) {
      setEInvoiceQrDataUrl("");
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(signedQr, {
      width: 152,
      margin: 1,
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setEInvoiceQrDataUrl(url);
      })
      .catch((err) => {
        console.warn("Failed to render e-invoice QR code", err);
        if (!cancelled) setEInvoiceQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [isPdf, pdfPage?.preloaded?.eInvoiceQrDataUrl, invoice.eInvoiceRecord?.signedQrCode]);

  const renderCancelledWatermark = () => {
    const normalizedStatus = String(invoice.status || "").toUpperCase();
    if (normalizedStatus !== "CANCELLED" && normalizedStatus !== "VOID") {
      return null;
    }
    const stampText = normalizedStatus === "VOID" ? "VOID" : "CANCELLED";
    return (
      <div
        aria-label={`Document ${stampText}`}
        className="pointer-events-none select-none absolute inset-0 z-30 flex items-center justify-center print:opacity-100"
      >
        <div className="border-[4px] border-red-600/80 bg-white/80 text-red-600/85 px-7 py-2 rounded-xl -rotate-12 font-black uppercase tracking-[0.28em] text-3xl sm:text-5xl shadow-sm">
          {stampText}
        </div>
      </div>
    );
  };

  const renderEInvoiceBanner = () => {
    const eInv = invoice.eInvoiceRecord;
    if (eInv) {
      const isCnl = eInv.status === "CNL";
      if (isCnl) {
        return (
          <div className="mb-3 rounded border-2 border-dashed border-red-500 bg-red-50 p-2 text-xs text-red-800">
            <div className="font-bold text-red-700 uppercase tracking-wide flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-600" />
              <span>CANCELLED GST E-INVOICE</span>
            </div>
            <div className="mt-0.5 font-mono text-[10px] break-all"><b>IRN:</b> {eInv.irn}</div>
            <div className="mt-0.5 text-[10px]"><b>Ack No:</b> {eInv.ackNo} &nbsp;|&nbsp; <b>Ack Date:</b> {new Date(eInv.ackDate).toLocaleString("en-IN")}</div>
            {eInv.cancelReason && <div className="mt-0.5 text-[10px]"><b>Reason:</b> {eInv.cancelReason}</div>}
          </div>
        );
      }
      return (
        <div className="mb-3 flex items-center justify-between rounded border border-emerald-500 bg-emerald-50/70 p-2 text-xs text-emerald-950">
          <div className="flex-1 pr-2">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-[10px] uppercase tracking-wide">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-600"></span>
              GST E-INVOICE (IRP ACKNOWLEDGED)
            </div>
            <div className="mt-0.5 font-mono text-[9.5px] break-all text-slate-800">
              <span className="font-semibold text-emerald-900">IRN:</span> {eInv.irn}
            </div>
            <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-700">
              <div><span className="font-semibold text-emerald-900">Ack No:</span> {eInv.ackNo}</div>
              <div><span className="font-semibold text-emerald-900">Ack Date:</span> {new Date(eInv.ackDate).toLocaleString("en-IN")}</div>
            </div>
          </div>
          <div className="flex flex-col items-center shrink-0">
            {eInvoiceQrDataUrl ? (
              <img
                src={eInvoiceQrDataUrl}
                alt="IRP Signed QR"
                width={76}
                height={76}
                className="w-[76px] h-[76px] rounded border border-emerald-300 bg-white p-0.5 shadow-sm block"
              />
            ) : null}
            <span className="mt-0.5 text-[8px] font-semibold text-emerald-700">IRP Signed QR</span>
          </div>
        </div>
      );
    }

    if (invoice.isEinvoiceDraft) {
      return (
        <div className="mb-3 flex items-center justify-between rounded border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-200 px-1.5 py-0.5 font-bold text-[9px] text-amber-800 uppercase">DRAFT PREVIEW</span>
            <span className="text-[11px]">This document is not yet registered on the GST Invoice Registration Portal (IRP).</span>
          </div>
          <span className="font-medium text-amber-700 text-[10px]">No IRN Generated</span>
        </div>
      );
    }

    return null;
  };

  // HSN Tax Breakdown Map
  const hsnMap: Record<
    string,
    { hsn: string; taxable: number; rate: number; cgst: number; sgst: number; igst: number; total: number }
  > = {};

  (invoice.items || []).forEach((it: any) => {
    const hsn = it.hsnCode || it.item?.hsnCode || "GENERAL";
    const rawRate = it.taxRate ?? it.taxPercent ?? it.rate ?? 0;
    const rate = Number(rawRate) || 0;
    const taxable = Number(it.taxableAmount || 0);
    const cgst = Number(it.cgstAmount || 0);
    const sgst = Number(it.sgstAmount || 0);
    const igst = Number(it.igstAmount || 0);
    const taxTotal = cgst + sgst + igst;

    if (!hsnMap[hsn]) {
      hsnMap[hsn] = { hsn, taxable: 0, rate, cgst: 0, sgst: 0, igst: 0, total: 0 };
    }
    hsnMap[hsn].taxable += taxable;
    hsnMap[hsn].cgst += cgst;
    hsnMap[hsn].sgst += sgst;
    hsnMap[hsn].igst += igst;
    hsnMap[hsn].total += taxTotal;
  });

  // Preserve every named additional charge in the invoice/PDF summary. Older
  // invoices may only have a single freight value, so retain that as a fallback.
  let rawAdditionalCharges: unknown =
    (invoice as any).additionalCharges ??
    (invoice.shippingAddress as any)?.additionalCharges;
  if (typeof rawAdditionalCharges === "string") {
    try {
      rawAdditionalCharges = JSON.parse(rawAdditionalCharges);
    } catch {
      rawAdditionalCharges = [];
    }
  }
  const savedAdditionalCharges = Array.isArray(rawAdditionalCharges)
    ? rawAdditionalCharges
      .filter((charge: any) => Number(charge?.amount) > 0)
      .map((charge: any, index: number) => ({
        id: String(charge.id || `charge-${index}`),
        name: String(charge.name || "Additional Charge"),
        amount: Number(charge.amount),
      }))
    : [];
  const explicitFreight = Number(
    (invoice as any).freightAmount ??
    (invoice as any).freight ??
    (invoice.shippingAddress as any)?.freightAmount ??
    (invoice.shippingAddress as any)?.freight ??
    (typeof rawAdditionalCharges === "number" ? rawAdditionalCharges : 0)
  );
  const totalInvoiceTax = (Number(invoice.cgstAmount) || 0) + (Number(invoice.sgstAmount) || 0) + (Number(invoice.igstAmount) || 0);
  const diffFreight = Math.max(0, Number(invoice.grandTotal || 0) - (Number(invoice.taxableAmount || 0) + totalInvoiceTax + Number(invoice.roundOff || 0)));
  const resolvedFreight = explicitFreight > 0 ? explicitFreight : (diffFreight > 0.01 ? Math.round(diffFreight * 100) / 100 : 0);
  const resolvedAdditionalCharges = savedAdditionalCharges.length > 0
    ? savedAdditionalCharges
    : resolvedFreight > 0
      ? [{ id: "freight", name: "Freight", amount: resolvedFreight }]
      : [];

  // Calculate resolved Discount
  const lineItemsDiscount = (invoice.items || []).reduce((acc: number, it: any) => {
    const lineDiscAmt = Number(it.discountAmount || 0);
    if (lineDiscAmt > 0) return acc + lineDiscAmt;
    const lineDiscPct = Number(it.discountPercent || 0);
    const qty = Number(it.quantity || 1);
    const rate = Number(it.unitPrice || 0);
    if (lineDiscPct > 0) return acc + (qty * rate * lineDiscPct) / 100;
    return acc;
  }, 0);

  const resolvedDiscount = Number(
    (invoice as any).discountTotal ??
    (invoice as any).discountAmount ??
    (invoice as any).overallDiscount ??
    (lineItemsDiscount > 0 ? lineItemsDiscount : 0)
  ) || 0;

  const formatLineDiscount = (item: any) => {
    const discAmt = Number(item.discountAmount || 0);
    const discPct = Number(item.discountPercent || 0);
    const gross = Number(item.quantity || 0) * Number(item.unitPrice || 0);
    const resolvedAmt = discAmt > 0 ? discAmt : discPct > 0 ? (gross * discPct) / 100 : 0;
    if (resolvedAmt > 0 && discPct > 0) {
      return `${resolvedAmt.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} (${discPct}%)`;
    }
    if (resolvedAmt > 0) {
      return `₹${resolvedAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (discPct > 0) {
      return `${discPct}%`;
    }
    return "0 (0%)";
  };

  const hsnList = Object.values(hsnMap);
  const isInterState = Number(invoice.igstAmount || 0) > 0;

  // --------------------------------------------------------------------------
  // FESTIVE THEME LAYOUT (Authentic festive letterhead inside card)
  // --------------------------------------------------------------------------
  if (layout === "festival" && skin) {
    const dim = getPaperSizeDimensions(settings.paperSize || "A4");
    const hasTaxSummaryBlock = showTaxSummary && settings.showTax && hsnList.length > 0;
    return (
      <div
        id={printableId}
        data-pdf-root={isPdf ? "true" : undefined}
        className={`relative w-full ${isPdf ? "p-6 shadow-none border-none rounded-none" : `${dim.className} mx-auto p-4 sm:p-6 rounded-sm shadow-md border border-slate-300`} text-[11px] bg-white overflow-hidden flex flex-col justify-between transition-all printable-invoice print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:min-w-0 print:min-h-0 print:h-auto print:rounded-none`}
        style={{ fontFamily: settings.fontFamily || "Inter, sans-serif", ...pdfRootStyle }}
      >
        {printMarginOverrideStyle}
        {renderCancelledWatermark()}
        {/* Contained Festive Background Artwork - soft watermark without jarring white boxes */}
        <FestiveBackgroundSvg
          skinId={resolvedDef.uniqueKey}
          variant={resolvedDef.variant}
          customImageUrl={isPdf && pdfPage?.preloaded?.festiveBgUrl ? pdfPage.preloaded.festiveBgUrl : resolvedDef.bgImageSrc}
          companyLogoUrl={isPdf && pdfPage?.preloaded?.logoUrl !== undefined ? pdfPage.preloaded.logoUrl : company?.logoUrl}
          companyName={company?.tradeName || company?.legalName}
          isPrebakedPdfBg={Boolean(isPdf && (pdfPage?.preloaded?.festiveBgUrl || pdfPage?.preloaded?.logoUrl))}
        />

        <div className="relative z-10 flex flex-col justify-between flex-1 min-h-0 h-full">
          {showEInvoice && <div data-pdf-einvoice>{renderEInvoiceBanner()}</div>}
          {/* Top Header Row & Boxed Invoice */}
          <div className="flex-1 min-h-0 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-semibold text-[13px] tracking-wide"
                  style={{ color: activeColor !== "#111111" ? activeColor : skin.ink }}
                >
                  {docTitle}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[9.5px] font-semibold tracking-wider text-slate-600 uppercase">
                    {docSubtitle.replace(/[()]/g, "")}
                  </span>
                  {pageInfo && pageInfo.total > 1 && (
                    <span className="text-[9.5px] font-semibold tracking-wide text-slate-700">
                      · Page {pageInfo.current} of {pageInfo.total}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Outer Boxed Table Container matching myownBillBook- Fully Transparent so artwork flows through seamlessly without any white patch */}
            <div className="mt-2 border border-black bg-transparent rounded-[1px] overflow-hidden flex flex-col justify-between flex-1 min-h-0">
              <div className="shrink-0">
                {/* Company Details & Invoice Metadata Row */}
                <div className="grid grid-cols-12 border-b border-black bg-transparent">
                  <div className="col-span-7 p-3 border-r border-black">
                    <div className="text-[18px] font-semibold tracking-tight text-slate-950">
                      {companyName}
                    </div>
                    <div className="text-[11px] text-slate-800 leading-tight mt-1 font-medium">
                      {companyAddress}
                    </div>
                    {settings.showPhoneNumber && companyPhone && (
                      <div className="text-[11px] text-slate-800 leading-tight mt-0.5 font-medium">
                        Mobile: {companyPhone}
                      </div>
                    )}
                    {companyGstin && (
                      <div className="text-[10px] text-slate-800 font-mono mt-0.5 font-bold">
                        GSTIN: <strong>{companyGstin}</strong>
                      </div>
                    )}
                    {companyPan && (
                      <div className="text-[10px] text-slate-800 font-mono font-medium">
                        PAN: <strong>{companyPan}</strong>
                      </div>
                    )}
                    <div className="text-[10px] text-slate-800 font-mono">
                      State: {companyStateName} (Code: {companyStateCode})
                    </div>
                  </div>

                  <div className="col-span-5 p-3 flex flex-col justify-between text-[11px] text-slate-900 bg-transparent">
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-800">
                        {invoice.category === "DELIVERY_CHALLAN"
                          ? "Challan No.:"
                          : "Invoice No.:"}
                      </span>
                      <span className="font-bold text-slate-950 font-mono">
                        #{invoice.invoiceNumber}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-800">
                        {invoice.category === "DELIVERY_CHALLAN"
                          ? "Challan Date:"
                          : "Invoice Date:"}
                      </span>
                      <span className="font-bold text-slate-950">
                        {formatDate(invoice.invoiceDate)}
                      </span>
                    </div>
                    {invoice.category !== "DELIVERY_CHALLAN" &&
                      (invoice.deliveryChallanNumber || invoice.deliveryChallan?.challanNumber) && (
                        <>
                          <div className="flex justify-between py-0.5">
                            <span className="font-semibold text-slate-800">Challan No.:</span>
                            <span className="font-bold text-slate-950 font-mono">
                              #{invoice.deliveryChallanNumber || invoice.deliveryChallan?.challanNumber}
                            </span>
                          </div>
                          {(invoice.deliveryChallanDate || invoice.deliveryChallan?.challanDate) && (
                            <div className="flex justify-between py-0.5">
                              <span className="font-semibold text-slate-800">Challan Date:</span>
                              <span className="font-bold text-slate-950">
                                {formatDate(String(invoice.deliveryChallanDate || invoice.deliveryChallan?.challanDate))}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    {invoice.dueDate && (
                      <div className="flex justify-between py-0.5">
                        <span className="font-semibold text-slate-800">Due Date:</span>
                        <span className="font-bold text-slate-950">
                          {formatDate(invoice.dueDate)}
                        </span>
                      </div>
                    )}
                    {displayPlaceOfSupply && (
                      <div className="flex justify-between py-0.5">
                        <span className="font-semibold text-slate-800">Place of Supply:</span>
                        <span className="font-bold text-slate-950">
                          {displayPlaceOfSupply}
                        </span>
                      </div>
                    )}
                    {settings.showPoNumber && invoice.eWayBillRecord?.poNumber && (
                      <div className="flex justify-between py-0.5">
                        <span className="font-semibold text-slate-800">PO Number:</span>
                        <span className="font-bold text-slate-950 font-mono">
                          {invoice.eWayBillRecord.poNumber}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* BILL TO & SHIP TO Boxed Row */}
                <div className="grid grid-cols-12 border-b border-black text-[11px] bg-transparent">
                  <div className="col-span-7 p-3 border-r border-black">
                    <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-700">
                      {isPurchase ? "SUPPLIER / VENDOR (BILLED FROM)" : "DETAILS OF RECEIVER (BILLED TO)"}
                    </div>
                    <div className="font-bold text-[13px] text-slate-950 mt-0.5">
                      {partyName}
                    </div>
                    <div className="text-slate-800 leading-tight mt-0.5 font-medium">
                      {partyAddress}
                    </div>
                    {settings.showPhoneNumber && partyPhone && (
                      <div className="text-slate-800 mt-0.5 font-medium">
                        Mobile: {partyPhone}
                      </div>
                    )}
                    {partyGstin && (
                      <div className="font-mono text-[10px] text-slate-800 mt-0.5 font-bold">
                        GSTIN: {partyGstin}
                      </div>
                    )}
                    {partyStateCode && (
                      <div className="text-[10px] text-slate-700 font-mono">
                        State: {getStateDisplayName(partyStateCode)}
                      </div>
                    )}
                    {settings.showPartyBalance && partyBalance > 0 && (
                      <div className="text-rose-600 font-bold mt-1">
                        Current Balance: ₹ {partyBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </div>
                    )}
                  </div>

                  <div className="col-span-5 p-3 text-[11px] bg-transparent">
                    <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-700">
                      {isPurchase ? "CONSIGNEE / WAREHOUSE DESTINATION" : "SHIP TO / DELIVERY"}
                    </div>
                    <div className="text-slate-800 mt-1 leading-snug font-medium">
                      {settings.showShippingAddress ? shippingAddress : isPurchase ? companyAddress : partyAddress}
                    </div>
                    {invoice.paymentMode && (
                      <div className="mt-2 text-[10px] text-slate-700">
                        Payment Mode: <strong className="text-slate-900">{invoice.paymentMode}</strong>
                      </div>
                    )}
                    {(invoice.eWayBillRecord?.vehicleNo ||
                      invoice.shippingAddress?.vehicleNo ||
                      (invoice as any).vehicleNumber) && (
                        <div className="mt-1 text-[10px] text-slate-700">
                          Vehicle No:{" "}
                          <strong className="font-mono text-slate-900">
                            {invoice.eWayBillRecord?.vehicleNo ||
                              invoice.shippingAddress?.vehicleNo ||
                              (invoice as any).vehicleNumber}
                          </strong>
                        </div>
                      )}
                    {(invoice.eWayBillRecord?.ewayBillNo ||
                      invoice.eWayBillRecord?.ewbNumber ||
                      invoice.shippingAddress?.ewayBillNo ||
                      (invoice as any).ewayBillNumber) && (
                        <div className="mt-1 text-[10px] text-slate-700">
                          E-Way Bill No:{" "}
                          <strong className="font-mono text-slate-900">
                            {invoice.eWayBillRecord?.ewayBillNo ||
                              invoice.eWayBillRecord?.ewbNumber ||
                              invoice.shippingAddress?.ewayBillNo ||
                              (invoice as any).ewayBillNumber}
                          </strong>
                        </div>
                      )}
                  </div>
                </div>
              </div>

              {/* ITEMS Table - Vertical Columns extending properly to the bottom, NO horizontal row divider lines */}
              {showItemsTable && (
                <div data-pdf-items-wrapper className={`w-full overflow-hidden bg-transparent ${isPdfAuto ? "" : "flex-1 min-h-0 flex flex-col"}`}>
                  <table className={`w-full text-left text-[11px] border-collapse ${isPdf ? (isPdfAuto ? "" : "flex-1 h-full") : "flex-1 h-full min-h-[350px]"}`}>
                    <thead data-pdf-thead>
                      <tr
                        className="border-b border-black font-semibold text-[10.5px]"
                        style={{
                          backgroundColor: activeColor !== "#111111" ? `${activeColor}15` : "#fef3c740",
                          color: activeColor !== "#111111" ? activeColor : "#78350f",
                        }}
                      >
                        <th className="py-2 px-2.5 border-r border-black w-10 text-center">
                          S.NO.
                        </th>
                        <th className="py-2 px-2.5 border-r border-black">
                          ITEMS
                        </th>
                        {settings.showHsn && (
                          <th className="py-2 px-2 border-r border-black text-center w-16">
                            HSN
                          </th>
                        )}
                        {settings.showQuantity && (
                          <th className="py-2 px-2 border-r border-black text-center w-16">
                            QTY
                          </th>
                        )}
                        {settings.showBatchNo && (
                          <th className="py-2 px-2 border-r border-black text-center w-16">
                            BATCH
                          </th>
                        )}
                        {settings.showPricePerItem && (
                          <th className="py-2 px-2 border-r border-black text-right w-24 min-w-[85px] whitespace-nowrap">
                            RATE
                          </th>
                        )}
                        {settings.showDiscount && (
                          <th className="py-2 px-2 border-r border-black text-right w-20 whitespace-nowrap">
                            DISC.
                          </th>
                        )}
                        {settings.showTax && (
                          <th className="py-2 px-2 border-r border-black text-right w-16 whitespace-nowrap">
                            TAX
                          </th>
                        )}
                        <th className="py-2 px-2.5 text-right w-28 min-w-[110px] whitespace-nowrap">
                          AMOUNT
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-transparent">
                      {visibleItems.map((item, idx) => {
                        const itemName = item.item?.name || item.description || `Item #${itemStartIndex + idx + 1}`;
                        const itemDesc = item.description && item.description !== itemName ? item.description : "";
                        return (
                          <tr key={item.id || `${itemStartIndex}-${idx}`} data-pdf-item-row className="hover:bg-amber-500/10 align-top">
                            <td className="py-1.5 px-2.5 border-r border-black text-center font-bold text-slate-800 align-top">
                              {itemStartIndex + idx + 1}
                            </td>
                            <td className="py-1.5 px-2.5 border-r border-black align-top">
                              <div className="font-bold text-slate-950">{itemName}</div>
                              {settings.showItemDescription && itemDesc && (
                                <div className="text-[10px] text-slate-600 mt-0.5">
                                  {itemDesc}
                                </div>
                              )}
                            </td>
                            {settings.showHsn && (
                              <td className="py-1.5 px-2 border-r border-black text-center font-mono text-[10px] text-slate-800 font-semibold align-top whitespace-nowrap">
                                {item.hsnCode || "-"}
                              </td>
                            )}
                            {settings.showQuantity && (
                              <td className="py-1.5 px-2 border-r border-black text-center font-mono font-bold text-slate-950 align-top whitespace-nowrap">
                                {item.quantity} {item.unit || (item as any).uom || (item as any).item?.primaryUom?.symbol || "PCS"}
                              </td>
                            )}
                            {settings.showBatchNo && (
                              <td className="py-1.5 px-2 border-r border-black text-center font-mono text-[10px] text-slate-700 align-top whitespace-nowrap">
                                {item.batchNo || "-"}
                              </td>
                            )}
                            {settings.showPricePerItem && (
                              <td className="py-1.5 px-2 border-r border-black text-right font-mono text-slate-900 font-medium align-top whitespace-nowrap">
                                ₹{Number(item.unitPrice || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </td>
                            )}
                            {settings.showDiscount && (
                              <td className="py-1.5 px-2 border-r border-black text-right font-mono text-[10px] text-slate-800 align-top whitespace-nowrap">
                                {formatLineDiscount(item)}
                              </td>
                            )}
                            {settings.showTax && (
                              <td className="py-1.5 px-2 border-r border-black text-right font-mono text-[10px] text-slate-800 align-top whitespace-nowrap">
                                {item.taxRate ? `${item.taxRate}%` : "0%"}
                              </td>
                            )}
                            <td className="py-1.5 px-2.5 text-right font-mono font-bold text-slate-950 align-top whitespace-nowrap">
                              ₹{Number(item.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })}

                      {/* Spacer row to stretch vertical column divider lines all the way down to the bottom border with NO horizontal lines */}
                      {!isPdfAuto && (
                        <tr data-pdf-spacer-row className="h-full">
                          <td className="py-1 px-2.5 border-r border-black">&nbsp;</td>
                          <td className="py-1 px-2.5 border-r border-black">&nbsp;</td>
                          {settings.showHsn && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          {settings.showQuantity && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          {settings.showBatchNo && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          {settings.showPricePerItem && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          {settings.showDiscount && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          {settings.showTax && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                          <td className="py-1 px-2.5">&nbsp;</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Statutory GST Tax Summary - Structured Boxed Grid + Totals */}
              {hasTaxSummaryBlock && (() => {
                const sumTaxable = hsnList.reduce((acc, r) => acc + Number(r.taxable || 0), 0);
                const sumCgst = hsnList.reduce((acc, r) => acc + Number(r.cgst || 0), 0);
                const sumSgst = hsnList.reduce((acc, r) => acc + Number(r.sgst || 0), 0);
                const sumIgst = hsnList.reduce((acc, r) => acc + Number(r.igst || 0), 0);
                const sumTotal = hsnList.reduce((acc, r) => acc + Number(r.total || 0), 0);
                const fmtInr = (n: number) =>
                  n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

                return (
                  <div data-pdf-tax-summary className={`${showItemsTable ? "border-t border-black" : "border-b border-black"} bg-transparent p-2.5 text-[10.5px] shrink-0`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-slate-950 uppercase tracking-wider text-[10px]">
                        Statutory GST Tax Summary
                      </span>
                      <span className="text-[9.5px] font-bold uppercase tracking-wide text-slate-800">
                        {isInterState ? "Inter-State · IGST" : "Intra-State · CGST + SGST"}
                      </span>
                    </div>
                    <table className="w-full text-right border-collapse border border-black bg-white/80 tabular-nums">
                      <thead>
                        <tr className="bg-slate-200/80 border-b border-black text-slate-950 text-[10px] font-bold uppercase">
                          <th className="text-left py-1.5 px-2 border-r border-black">HSN/SAC</th>
                          <th className="py-1.5 px-2 border-r border-black">Taxable (₹)</th>
                          {!isInterState ? (
                            <>
                              <th className="py-1.5 px-2 border-r border-black">CGST %</th>
                              <th className="py-1.5 px-2 border-r border-black">CGST (₹)</th>
                              <th className="py-1.5 px-2 border-r border-black">SGST %</th>
                              <th className="py-1.5 px-2 border-r border-black">SGST (₹)</th>
                            </>
                          ) : (
                            <>
                              <th className="py-1.5 px-2 border-r border-black">IGST %</th>
                              <th className="py-1.5 px-2 border-r border-black">IGST (₹)</th>
                            </>
                          )}
                          <th className="py-1.5 px-2">Total Tax (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="text-slate-950 text-[10.5px] font-semibold">
                        {hsnList.map((row) => {
                          const rowTaxable = Number(row.taxable || 0);
                          const rowRate = Number(row.rate || 0);
                          const rowCgst = Number(row.cgst || 0);
                          const rowSgst = Number(row.sgst || 0);
                          const rowIgst = Number(row.igst || 0);
                          const rowTotal = Number(row.total || 0);
                          return (
                            <tr key={row.hsn} className="border-b border-slate-700/60">
                              <td className="text-left py-1.5 px-2 border-r border-black font-bold text-slate-950">{row.hsn}</td>
                              <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(rowTaxable)}</td>
                              {!isInterState ? (
                                <>
                                  <td className="py-1.5 px-2 border-r border-black text-slate-800">{(rowRate / 2).toFixed(1)}%</td>
                                  <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(rowCgst)}</td>
                                  <td className="py-1.5 px-2 border-r border-black text-slate-800">{(rowRate / 2).toFixed(1)}%</td>
                                  <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(rowSgst)}</td>
                                </>
                              ) : (
                                <>
                                  <td className="py-1.5 px-2 border-r border-black text-slate-800">{rowRate.toFixed(1)}%</td>
                                  <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(rowIgst)}</td>
                                </>
                              )}
                              <td className="py-1.5 px-2 font-bold text-slate-950">₹{fmtInr(rowTotal)}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-slate-200/80 border-t border-black font-bold text-slate-950 text-[10.5px]">
                          <td className="text-left py-1.5 px-2 border-r border-black uppercase">Total</td>
                          <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(sumTaxable)}</td>
                          {!isInterState ? (
                            <>
                              <td className="py-1.5 px-2 border-r border-black text-slate-700">—</td>
                              <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(sumCgst)}</td>
                              <td className="py-1.5 px-2 border-r border-black text-slate-700">—</td>
                              <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(sumSgst)}</td>
                            </>
                          ) : (
                            <>
                              <td className="py-1.5 px-2 border-r border-black text-slate-700">—</td>
                              <td className="py-1.5 px-2 border-r border-black">₹{fmtInr(sumIgst)}</td>
                            </>
                          )}
                          <td className="py-1.5 px-2">₹{fmtInr(sumTotal)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {/* Totals & Notes Section - 100% Transparent */}
              {!showItemsTable && !isPdfAuto && <div className="flex-1" />}
              {showTotalsFooter && (
                <div data-pdf-totals-footer className={`grid grid-cols-12 ${showItemsTable || !isPdfAuto || hasTaxSummaryBlock ? "border-t border-black" : ""} p-3 text-[11px] bg-transparent shrink-0`}>
                  <div className="col-span-7 pr-4 flex flex-col justify-between min-w-0">
                    <div>
                      {invoice.notes && (
                        <div className="mb-2">
                          <div className="font-bold text-slate-900 text-[10px]">Note:</div>
                          <div className="text-slate-800 text-[10px] leading-tight font-medium">{invoice.notes}</div>
                        </div>
                      )}
                      <div className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wider">
                        Terms and Conditions
                      </div>
                      <div className="whitespace-pre-line text-[9px] text-slate-800 mt-0.5 leading-snug font-medium">
                        {settings.termsAndConditions?.sales ||
                          "1. Goods once sold will not be accepted back or exchanged.\n2. Interest @ 18% per annum will be charged if payment is delayed beyond due date.\n3. All disputes are subject to local jurisdiction only."}
                      </div>
                    </div>

                    {/* Bank Details & QR & Barcode */}
                    <div className="mt-3 pt-2 border-t border-black/30 flex items-end justify-between gap-2 min-w-0">
                      {Boolean(settings.selectedBankAccount && settings.selectedBankAccount !== "none") && (
                        <div className="text-[9.5px] text-slate-800 space-y-0.5 min-w-0 flex-1">
                          <div className="font-semibold uppercase tracking-wider text-[9.5px] text-slate-950">
                            Bank & Payment Details:
                          </div>
                          <div>A/C Name: <strong>{bankHolderName}</strong></div>
                          {bankAccountVal && <div>A/C No.: <strong className="font-mono">{bankAccountVal}</strong></div>}
                          {(bankIfsc || bankName) && (
                            <div>
                              {bankIfsc && <>IFSC: <strong className="font-mono">{bankIfsc}</strong> </>}
                              {bankName && <span>({bankName})</span>}
                            </div>
                          )}
                          {bankAccountVal && (
                            <div className="pt-1">
                              {isPdf && pdfPage?.preloaded?.barcodeDataUrl ? (
                                <img
                                  src={pdfPage.preloaded.barcodeDataUrl}
                                  alt="Account Barcode"
                                  className="h-7 w-auto max-w-[150px] bg-white/80 p-0.5 rounded object-contain block"
                                />
                              ) : (
                                <svg ref={barcodeRef} className="max-w-[150px] h-7 bg-white/70 p-0.5 rounded block" style={{ maxWidth: "150px", height: "28px" }} />
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {shouldShowUpiQr && upiQrDataUrl && (
                        <div className="text-center shrink-0">
                          <img
                            src={upiQrDataUrl}
                            alt="Scan to Pay UPI"
                            width={80}
                            height={80}
                            className="w-[80px] h-[80px] mx-auto rounded border border-slate-400 bg-white p-0.5 block"
                          />
                          <span className="text-[8px] font-bold text-slate-800 block mt-0.5">Scan to Pay UPI</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-span-5 space-y-1.5 pl-3 border-l border-black/30 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-800">
                        <span className="font-medium">Taxable Amount</span>
                        <span className="font-mono font-bold text-slate-950">
                          ₹ {Number(invoice.taxableAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      {resolvedAdditionalCharges.map((charge) => (
                        <div key={charge.id} className="flex justify-between text-[10.5px] text-slate-800">
                          <span>{charge.name}</span>
                          <span className="font-mono font-medium">
                            ₹ {charge.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between text-[10.5px] text-slate-800">
                        <span>Discount</span>
                        <span className={`font-mono font-medium ${resolvedDiscount > 0 ? "text-rose-600" : ""}`}>
                          {resolvedDiscount > 0
                            ? `- ₹ ${Number(resolvedDiscount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
                            : "₹ 0.00"}
                        </span>
                      </div>
                      {settings.showTax && (
                        <>
                          {!isInterState ? (
                            <>
                              <div className="flex justify-between text-[10.5px] text-slate-800">
                                <span>SGST</span>
                                <span className="font-mono font-medium">
                                  ₹ {Number(invoice.sgstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div className="flex justify-between text-[10.5px] text-slate-800">
                                <span>CGST</span>
                                <span className="font-mono font-medium">
                                  ₹ {Number(invoice.cgstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="flex justify-between text-[10.5px] text-slate-800">
                              <span>IGST</span>
                              <span className="font-mono font-medium">
                                ₹ {Number(invoice.igstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {Number(invoice.roundOff || 0) !== 0 && (
                        <div className="flex justify-between text-[10px] text-slate-700">
                          <span>Round Off</span>
                          <span className="font-mono">
                            ₹ {Number(invoice.roundOff || 0).toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div
                        className="flex justify-between border-t border-black pt-1.5 text-[13px] font-semibold"
                        style={{ color: activeColor !== "#111111" ? activeColor : "#0f172a" }}
                      >
                        <span>Invoice Grand Total</span>
                        <span className="font-mono">
                          ₹ {Number(invoice.grandTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="text-[9.5px] italic text-slate-800 font-medium mt-1 leading-tight">
                        Total in words: {numberToWordsINR(Number(invoice.grandTotal || 0))}
                      </div>

                      {/* Paid & Balance Breakdown */}
                      {(Number(invoice.paidAmount || 0) > 0 || Number(invoice.balanceAmount || 0) > 0) && (
                        <div className="pt-2 mt-2 border-t border-black/30 text-[10.5px] space-y-1">
                          <div className="flex justify-between text-emerald-800 font-bold">
                            <span>{isPurchase ? "Amount Paid:" : "Amount Received:"}</span>
                            <span className="font-mono">
                              ₹ {Number(invoice.paidAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between text-rose-800 font-semibold">
                            <span>Balance Due:</span>
                            <span className="font-mono">
                              ₹ {Number(invoice.balanceAmount !== undefined ? invoice.balanceAmount : invoice.outstandingBalance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Authorized Signatory Block */}
                    <div className="pt-6 text-right">
                      <div className="text-[10px] font-bold text-slate-900">
                        For {companyName}
                      </div>
                      <div className="h-10 flex items-center justify-end">
                        {resolvedSignatureUrl ? (
                          <img
                            src={resolvedSignatureUrl}
                            alt="Signature"
                            className="max-h-9 object-contain"
                          />
                        ) : null}
                      </div>
                      <div className="text-[9px] text-slate-700 font-bold border-t border-black/40 pt-0.5 inline-block min-w-[120px]">
                        Authorized Signatory
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Festive Footer Wish */}
            <div data-pdf-page-footer className="mt-3 flex items-center justify-between text-[10.5px] font-bold text-amber-950/90 tracking-wide">
              <span className="flex-1 text-center">
                {pageInfo && pageInfo.total > 1 && pageInfo.current < pageInfo.total
                  ? "Continued on next page..."
                  : skin.footerWish}
              </span>
              {pageInfo && pageInfo.total > 1 && (
                <span className="text-[9.5px] font-semibold text-slate-700 shrink-0 ml-2">
                  Page {pageInfo.current} of {pageInfo.total}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // LUXURY THEME LAYOUT (Gold/Executive borders & styling)
  // --------------------------------------------------------------------------
  if (layout === "luxury") {
    return (
      <div
        id={printableId}
        data-pdf-root={isPdf ? "true" : undefined}
        className={`relative w-full ${isPdf ? "p-6 shadow-none rounded-none flex flex-col justify-between" : "max-w-[850px] mx-auto p-6 sm:p-8 rounded-lg shadow-sm min-h-[920px]"} text-[11px] bg-white border-2 border-amber-500/80 transition-all printable-invoice print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:min-w-0 print:min-h-0 print:h-auto print:rounded-none`}
        style={{ fontFamily: settings.fontFamily || "Georgia, serif", ...pdfRootStyle }}
      >
        {printMarginOverrideStyle}
        {renderCancelledWatermark()}
        <div className={`border-2 border-amber-600/40 ${isPdf ? "p-4 flex-1 min-h-0 flex flex-col justify-between" : "p-4 sm:p-6"} rounded-md bg-amber-50/10`}>
          <div className="shrink-0">
            {showEInvoice && <div data-pdf-einvoice>{renderEInvoiceBanner()}</div>}
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-amber-600/60 pb-4 mb-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-amber-600 text-white rounded text-[9px] font-bold tracking-widest uppercase mb-1">
                  EXECUTIVE LUXURY INVOICE
                </span>
                <h1 className="text-2xl font-semibold tracking-tight text-amber-950 uppercase">
                  {companyName}
                </h1>
                <p className="text-slate-600 text-xs mt-0.5">{companyAddress}</p>
                {companyGstin && (
                  <p className="font-mono text-xs text-slate-700 mt-0.5">
                    GSTIN: <strong>{companyGstin}</strong> | Mobile: {companyPhone}
                  </p>
                )}
              </div>

              <div className="text-right bg-white p-3 rounded-lg border border-amber-200 shadow-xs">
                <span className="block text-lg leading-tight font-semibold text-amber-800">{docTitle}</span>
                <span className="inline-block text-[9px] leading-none font-bold text-slate-500 uppercase mt-0.5">
                  {docSubtitle.replace(/[()]/g, "")}
                </span>
                <div className="mt-2 text-xs font-mono space-y-0.5">
                  <div>Invoice No: <strong className="text-amber-900">#{invoice.invoiceNumber}</strong></div>
                  <div>Date: <strong>{formatDate(invoice.invoiceDate)}</strong></div>
                  {invoice.dueDate && <div>Due Date: <strong>{formatDate(invoice.dueDate)}</strong></div>}
                  {pageInfo && pageInfo.total > 1 && (
                    <div className="text-[10px] text-amber-700 font-bold">Page {pageInfo.current} of {pageInfo.total}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Receiver */}
            <div className="grid grid-cols-2 gap-4 bg-white p-3.5 rounded-lg border border-amber-200/80 mb-4 text-xs">
              <div>
                <span className="font-bold text-amber-900 uppercase text-[10px] tracking-wider block mb-0.5">
                  BILLED TO (RECEIVER)
                </span>
                <strong className="text-slate-900 text-sm block">{partyName}</strong>
                <p className="text-slate-600 mt-0.5">{partyAddress}</p>
                {partyGstin && <p className="font-mono text-slate-700 mt-0.5">GSTIN: {partyGstin}</p>}
                {partyPhone && <p className="text-slate-600">Mobile: {partyPhone}</p>}
              </div>
              <div>
                <span className="font-bold text-amber-900 uppercase text-[10px] tracking-wider block mb-0.5">
                  SHIPPED TO
                </span>
                <p className="text-slate-600">{shippingAddress}</p>
                <p className="text-slate-600 mt-1">Place of Supply: <strong>{displayPlaceOfSupply}</strong></p>
              </div>
            </div>
          </div>

          {/* Table - Only vertical lines extending to bottom */}
          {showItemsTable && (
            <div data-pdf-items-wrapper className={`w-full overflow-hidden border border-amber-300 rounded-lg mb-4 ${isPdfAuto ? "" : "flex flex-col flex-1 min-h-0"}`}>
              <table className={`w-full text-left text-xs border-collapse ${isPdf ? (isPdfAuto ? "" : "flex-1 h-full") : "flex-1 h-full min-h-[300px]"}`}>
                <thead data-pdf-thead className="bg-amber-600 text-white font-bold border-b border-amber-500">
                  <tr>
                    <th className="p-2 text-center w-10 border-r border-amber-500">#</th>
                    <th className="p-2 border-r border-amber-500">DESCRIPTION</th>
                    {settings.showHsn && <th className="p-2 text-center w-20 border-r border-amber-500">HSN</th>}
                    <th className="p-2 text-center w-16 border-r border-amber-500">QTY</th>
                    <th className="p-2 text-right w-24 min-w-[85px] border-r border-amber-500 whitespace-nowrap">RATE</th>
                    {settings.showDiscount && <th className="p-2 text-right w-20 border-r border-amber-500 whitespace-nowrap">DISC.</th>}
                    {settings.showTax && <th className="p-2 text-right w-16 border-r border-amber-500 whitespace-nowrap">GST</th>}
                    <th className="p-2 text-right w-28 min-w-[110px] whitespace-nowrap">TOTAL</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {visibleItems.map((it, i) => (
                    <tr key={it.id || `${itemStartIndex}-${i}`} data-pdf-item-row className="hover:bg-amber-50/40 align-top">
                      <td className="p-2 text-center font-mono border-r border-amber-200">{itemStartIndex + i + 1}</td>
                      <td className="p-2 border-r border-amber-200">
                        <strong className="text-slate-900">{it.item?.name || it.description}</strong>
                        {settings.showItemDescription && it.description && it.description !== it.item?.name && (
                          <p className="text-[10px] text-slate-500">{it.description}</p>
                        )}
                      </td>
                      {settings.showHsn && <td className="p-2 text-center font-mono border-r border-amber-200 whitespace-nowrap">{it.hsnCode || "-"}</td>}
                      <td className="p-2 text-center font-mono font-bold border-r border-amber-200 whitespace-nowrap">{it.quantity} {it.unit || (it as any).uom || (it as any).item?.primaryUom?.symbol || "PCS"}</td>
                      <td className="p-2 text-right font-mono border-r border-amber-200 whitespace-nowrap">₹{Number(it.unitPrice || 0).toFixed(2)}</td>
                      {settings.showDiscount && <td className="p-2 text-right font-mono text-[10px] border-r border-amber-200 whitespace-nowrap">{formatLineDiscount(it)}</td>}
                      {settings.showTax && <td className="p-2 text-right font-mono border-r border-amber-200 whitespace-nowrap">{it.taxRate || 0}%</td>}
                      <td className="p-2 text-right font-mono font-bold whitespace-nowrap">₹{Number(it.totalAmount || 0).toFixed(2)}</td>
                    </tr>
                  ))}
                  {/* Spacer row to stretch vertical lines down to the bottom with NO horizontal lines */}
                  {!isPdfAuto && (
                    <tr data-pdf-spacer-row className="h-full">
                      <td className="p-1 border-r border-amber-200">&nbsp;</td>
                      <td className="p-1 border-r border-amber-200">&nbsp;</td>
                      {settings.showHsn && <td className="p-1 border-r border-amber-200">&nbsp;</td>}
                      <td className="p-1 border-r border-amber-200">&nbsp;</td>
                      <td className="p-1 border-r border-amber-200">&nbsp;</td>
                      {settings.showDiscount && <td className="p-1 border-r border-amber-200">&nbsp;</td>}
                      {settings.showTax && <td className="p-1 border-r border-amber-200">&nbsp;</td>}
                      <td className="p-1">&nbsp;</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          {showTotalsFooter && (
            <div data-pdf-totals-footer className="grid grid-cols-12 gap-4 bg-white p-4 rounded-lg border border-amber-200">
              <div className="col-span-7 text-xs space-y-2">
                <div>
                  <span className="font-bold text-amber-900 block text-[10px] uppercase">TERMS & CONDITIONS</span>
                  <p className="text-slate-600 text-[10px] whitespace-pre-line leading-relaxed">
                    {settings.termsAndConditions?.sales || "Goods once sold will not be taken back."}
                  </p>
                </div>
                <div className="pt-2 border-t border-amber-100 flex items-center gap-3 min-w-0">
                  {Boolean(settings.selectedBankAccount && settings.selectedBankAccount !== "none") && (
                    <div className="text-[10px] text-slate-700 min-w-0 flex-1">
                      <div>Bank: <strong>{bankName}</strong> | A/C: <strong className="font-mono">{bankAccountVal}</strong></div>
                      <div>IFSC: <strong className="font-mono">{bankIfsc}</strong> | Name: {bankHolderName}</div>
                    </div>
                  )}
                  {shouldShowUpiQr && upiQrDataUrl && (
                    <img
                      src={upiQrDataUrl}
                      alt="Scan to Pay UPI"
                      width={76}
                      height={76}
                      className="w-[76px] h-[76px] rounded border border-amber-200 bg-white p-0.5 shrink-0 block"
                    />
                  )}
                </div>
              </div>

              <div className="col-span-5 text-xs space-y-1.5 pl-3 border-l border-amber-200">
                <div className="flex justify-between">
                  <span>Taxable Amount</span>
                  <span className="font-mono">₹{Number(invoice.taxableAmount || 0).toFixed(2)}</span>
                </div>
                {resolvedAdditionalCharges.map((charge) => (
                  <div key={charge.id} className="flex justify-between text-slate-600">
                    <span>{charge.name}</span>
                    <span className="font-mono">₹{charge.amount.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span className="font-mono">{resolvedDiscount > 0 ? `- ₹${Number(resolvedDiscount).toFixed(2)}` : "₹0.00"}</span>
                </div>
                {settings.showTax && (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>CGST Amount</span>
                      <span className="font-mono">₹{Number(invoice.cgstAmount || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SGST Amount</span>
                      <span className="font-mono">₹{Number(invoice.sgstAmount || 0).toFixed(2)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-base font-semibold text-amber-950 border-t-2 border-amber-400 pt-2">
                  <span>Total Amount:</span>
                  <span className="font-mono">₹{Number(invoice.grandTotal || 0).toFixed(2)}</span>
                </div>
                <p className="text-[10px] italic text-slate-600 mt-1">
                  {numberToWordsINR(Number(invoice.grandTotal || 0))}
                </p>
                <div className="pt-4 text-right">
                  <span className="text-[10px] text-slate-500 block">For {companyName}</span>
                  <div className="h-9 flex items-center justify-end">
                    {resolvedSignatureUrl ? (
                      <img src={resolvedSignatureUrl} alt="Signature" className="max-h-8 object-contain" />
                    ) : null}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Authorized Signatory</span>
                </div>
              </div>
            </div>
          )}
          {pageInfo && pageInfo.total > 1 && (
            <div data-pdf-page-footer className="mt-2 flex items-center justify-between text-[9.5px] text-amber-800 font-semibold">
              <span>{pageInfo.current < pageInfo.total ? "Continued on next page..." : "This is a Computer Generated Invoice"}</span>
              <span>Page {pageInfo.current} of {pageInfo.total}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // TRADITIONAL INDIAN B2B TALLY ACCOUNTING THEME LAYOUT
  // --------------------------------------------------------------------------
  if (layout === "advanced_gst_tally" || layout === "tally" || layout === "gst") {
    const dim = getPaperSizeDimensions(settings.paperSize || "A4");
    const tallyColumnCount =
      3 +
      Number(Boolean(settings.showHsn)) +
      Number(Boolean(settings.showQuantity)) +
      Number(Boolean(settings.showPricePerItem)) +
      Number(Boolean(settings.showDiscount)) +
      Number(Boolean(settings.showTax));
    const hasTallyHsnBlock = showTaxSummary && settings.showTax && hsnList.length > 0;
    return (
      <div
        id={printableId}
        data-pdf-root={isPdf ? "true" : undefined}
        className={`relative w-full ${isPdf ? "p-6 shadow-none rounded-none" : `${dim.className} mx-auto p-4 sm:p-6 shadow-md`} text-[11px] bg-white border-2 border-black font-sans flex flex-col justify-between transition-all printable-invoice print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:min-w-0 print:min-h-0 print:h-auto print:rounded-none`}
        style={{ fontFamily: settings.fontFamily || "Arial, Helvetica, sans-serif", ...pdfRootStyle }}
      >
        {printMarginOverrideStyle}
        {renderCancelledWatermark()}
        <div className="invoice-tally-main flex flex-col justify-between flex-1 min-h-0 h-full">
          {showEInvoice && <div data-pdf-einvoice>{renderEInvoiceBanner()}</div>}
          {/* Header Title Bar */}
          <div
            className="invoice-screen-only-header flex items-center justify-between px-3 py-1.5 border border-black text-white mb-2"
            style={{ backgroundColor: activeColor !== "#111111" ? activeColor : "#1e293b" }}
          >
            <span className="font-semibold text-sm tracking-wider uppercase">{docTitle}</span>
            <span className="text-[10px] font-semibold tracking-wide opacity-90 uppercase">
              {docSubtitle}{pageInfo && pageInfo.total > 1 ? ` · PAGE ${pageInfo.current} OF ${pageInfo.total}` : ""}
            </span>
          </div>

          {/* Outer Boxed Table */}
          <div className="border border-black bg-white rounded-none flex flex-col justify-between flex-1 min-h-0">
            <div className="shrink-0">
              {/* Company Details & Voucher Metadata */}
              <div className="invoice-screen-only-header grid grid-cols-12 border-b border-black">
                <div className="col-span-7 p-3 border-r border-black">
                  <div className="text-[17px] font-semibold tracking-tight text-slate-950 uppercase">
                    {companyName}
                  </div>
                  <div className="text-[11px] text-slate-800 leading-tight mt-1 font-medium">
                    {companyAddress}
                  </div>
                  {settings.showPhoneNumber && companyPhone && (
                    <div className="text-[11px] text-slate-800 leading-tight mt-0.5">
                      Mobile: {companyPhone}
                    </div>
                  )}
                  {companyGstin && (
                    <div className="text-[10px] text-slate-800 font-mono mt-0.5 font-bold">
                      GSTIN: <strong>{companyGstin}</strong>
                    </div>
                  )}
                  {companyPan && (
                    <div className="text-[10px] text-slate-800 font-mono">
                      PAN: <strong>{companyPan}</strong>
                    </div>
                  )}
                  <div className="text-[10px] text-slate-800 font-mono">
                    State: {companyStateName} (Code: {companyStateCode})
                  </div>
                </div>

                <div className="col-span-5 p-3 flex flex-col justify-between text-[11px] text-slate-900 bg-slate-50/40">
                  <div className="flex justify-between py-0.5">
                    <span className="font-semibold text-slate-700">{docNumberLabel}:</span>
                    <span className="font-bold text-slate-950 font-mono">#{invoice.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="font-semibold text-slate-700">Date:</span>
                    <span className="font-bold text-slate-950">
                      {formatDate(invoice.invoiceDate)}
                    </span>
                  </div>
                  {invoice.dueDate && (
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-700">
                        {docCategory === "PURCHASE_ORDER" ? "Expected Delivery:" : "Due Date:"}
                      </span>
                      <span className="font-bold text-slate-950">
                        {formatDate(invoice.dueDate)}
                      </span>
                    </div>
                  )}
                  {displayPlaceOfSupply && (
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-700">Place of Supply:</span>
                      <span className="font-bold text-slate-950">{displayPlaceOfSupply}</span>
                    </div>
                  )}
                  {invoice.eWayBillRecord?.vendorInvoiceNumber && (
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-700">Original Bill No:</span>
                      <span className="font-bold text-slate-950 font-mono">{invoice.eWayBillRecord.vendorInvoiceNumber}</span>
                    </div>
                  )}
                  {invoice.eWayBillRecord?.originalInvoiceNumber && (
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-700">Original Ref:</span>
                      <span className="font-bold text-slate-950 font-mono">{invoice.eWayBillRecord.originalInvoiceNumber}</span>
                    </div>
                  )}
                  {invoice.paymentMode && (
                    <div className="flex justify-between py-0.5">
                      <span className="font-semibold text-slate-700">Payment Mode:</span>
                      <span className="font-bold text-slate-950">{invoice.paymentMode}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Billed To / Billed From Row */}
              <div className="invoice-screen-only-header grid grid-cols-12 border-b border-black text-[11px]">
                <div className="col-span-7 p-3 border-r border-black">
                  <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-600 mb-0.5">
                    {isPurchase ? "SUPPLIER / VENDOR (BILLED FROM)" : "DETAILS OF RECEIVER (BILLED TO)"}
                  </div>
                  <div className="font-bold text-[13px] text-slate-950">{partyName}</div>
                  <div className="text-slate-800 leading-tight mt-0.5 font-medium">{partyAddress}</div>
                  {settings.showPhoneNumber && partyPhone && (
                    <div className="text-slate-800 mt-0.5">Mobile: {partyPhone}</div>
                  )}
                  {partyGstin && (
                    <div className="font-mono text-slate-800 mt-0.5 font-bold">GSTIN: {partyGstin}</div>
                  )}
                  {partyStateCode && (
                    <div className="text-[10px] text-slate-700 font-mono">
                      State: {getStateDisplayName(partyStateCode)}
                    </div>
                  )}
                  {settings.showPartyBalance && partyBalance > 0 && (
                    <div className="text-rose-600 font-bold mt-1">
                      Current Balance: ₹ {partyBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </div>
                  )}
                </div>

                <div className="col-span-5 p-3 text-[11px] bg-slate-50/40">
                  <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-600 mb-0.5">
                    {isPurchase ? "CONSIGNEE / WAREHOUSE DESTINATION" : "SHIP TO / DELIVERY"}
                  </div>
                  <div className="text-slate-800 mt-1 leading-snug font-medium">
                    {settings.showShippingAddress ? shippingAddress : isPurchase ? companyAddress : partyAddress}
                  </div>
                  {(invoice.eWayBillRecord?.vehicleNo ||
                    invoice.shippingAddress?.vehicleNo ||
                    (invoice as any).vehicleNumber) && (
                      <div className="mt-1 text-[10px] text-slate-700">
                        Vehicle No:{" "}
                        <strong className="font-mono">
                          {invoice.eWayBillRecord?.vehicleNo ||
                            invoice.shippingAddress?.vehicleNo ||
                            (invoice as any).vehicleNumber}
                        </strong>
                      </div>
                    )}
                  {(invoice.eWayBillRecord?.ewayBillNo ||
                    invoice.eWayBillRecord?.ewbNumber ||
                    invoice.shippingAddress?.ewayBillNo ||
                    (invoice as any).ewayBillNumber) && (
                      <div className="text-[10px] text-slate-700">
                        E-Way Bill No:{" "}
                        <strong className="font-mono">
                          {invoice.eWayBillRecord?.ewayBillNo ||
                            invoice.eWayBillRecord?.ewbNumber ||
                            invoice.shippingAddress?.ewayBillNo ||
                            (invoice as any).ewayBillNumber}
                        </strong>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* Items Table - Only vertical lines extending to bottom */}
            {showItemsTable && (
              <div data-pdf-items-wrapper className={`invoice-items-section w-full overflow-hidden ${isPdfAuto ? "" : "flex-1 min-h-0 flex flex-col"}`}>
                <table className={`invoice-items-table w-full text-left text-[11px] border-collapse ${isPdf ? (isPdfAuto ? "" : "flex-1 h-full") : "flex-1 h-full min-h-[350px]"}`}>
                  <thead data-pdf-thead>
                    <tr className="invoice-print-repeat-header">
                      <th colSpan={tallyColumnCount}>
                        <div className="invoice-print-titlebar">
                          <span>{docTitle}</span>
                          <span>{docSubtitle}</span>
                        </div>
                        <div className="invoice-print-party-grid">
                          <div>
                            <div className="invoice-print-company-name">{companyName}</div>
                            <div>{companyAddress}</div>
                            {companyPhone && <div>Mobile: {companyPhone}</div>}
                            {companyGstin && <div>GSTIN: {companyGstin}</div>}
                          </div>
                          <div>
                            <div><strong>{docNumberLabel}:</strong> #{invoice.invoiceNumber}</div>
                            <div><strong>Date:</strong> {formatDate(invoice.invoiceDate)}</div>
                            {invoice.dueDate && <div><strong>Due Date:</strong> {formatDate(invoice.dueDate)}</div>}
                            {displayPlaceOfSupply && <div><strong>Place of Supply:</strong> {displayPlaceOfSupply}</div>}
                          </div>
                        </div>
                        <div className="invoice-print-party-grid invoice-print-party-row">
                          <div>
                            <strong>{isPurchase ? "SUPPLIER / VENDOR (BILLED FROM)" : "DETAILS OF RECEIVER (BILLED TO)"}</strong>
                            <div className="invoice-print-party-name">{partyName}</div>
                            <div>{partyAddress}</div>
                            {partyGstin && <div>GSTIN: {partyGstin}</div>}
                          </div>
                          <div>
                            <strong>{isPurchase ? "CONSIGNEE / WAREHOUSE DESTINATION" : "SHIP TO / DELIVERY"}</strong>
                            <div>{settings.showShippingAddress ? shippingAddress : isPurchase ? companyAddress : partyAddress}</div>
                          </div>
                        </div>
                      </th>
                    </tr>
                    <tr className="border-b border-black font-semibold text-[10.5px] bg-slate-100/80">
                      <th className="py-2 px-2.5 border-r border-black w-10 text-center">S.NO.</th>
                      <th className="py-2 px-2.5 border-r border-black">DESCRIPTION OF GOODS / SERVICES</th>
                      {settings.showHsn && <th className="py-2 px-2 border-r border-black text-center w-16">HSN/SAC</th>}
                      {settings.showQuantity && <th className="py-2 px-2 border-r border-black text-center w-16">QTY</th>}
                      {settings.showPricePerItem && <th className="py-2 px-2 border-r border-black text-right w-24 min-w-[85px] whitespace-nowrap">RATE (₹)</th>}
                      {settings.showDiscount && <th className="py-2 px-2 border-r border-black text-right w-20 whitespace-nowrap">DISC.</th>}
                      {settings.showTax && <th className="py-2 px-2 border-r border-black text-right w-16 whitespace-nowrap">TAX %</th>}
                      <th className="py-2 px-2.5 text-right w-28 min-w-[110px] whitespace-nowrap">AMOUNT (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="bg-transparent">
                    {visibleItems.map((it, idx) => {
                      const lineRate = Number(it.unitPrice || 0);
                      const lineQty = Number(it.quantity || 0);
                      const lineDisc = Number(it.discountPercent || 0);
                      const lineTaxRate = Number(it.taxRate || 0);
                      const lineAmt = Number(it.totalAmount || 0);
                      return (
                        <tr key={it.id || `${itemStartIndex}-${idx}`} data-pdf-item-row className="hover:bg-slate-50/50 align-top">
                          <td className="py-1.5 px-2.5 border-r border-black text-center font-mono text-slate-700">{itemStartIndex + idx + 1}</td>
                          <td className="py-1.5 px-2.5 border-r border-black font-bold text-slate-900">
                            {it.item?.name || it.description}
                            {settings.showItemDescription && it.description && it.description !== it.item?.name && (
                              <div className="text-[10px] text-slate-500 font-normal">{it.description}</div>
                            )}
                          </td>
                          {settings.showHsn && <td className="py-1.5 px-2 border-r border-black text-center font-mono text-slate-700 whitespace-nowrap">{it.hsnCode || "-"}</td>}
                          {settings.showQuantity && <td className="py-1.5 px-2 border-r border-black text-center font-mono font-bold text-slate-900 whitespace-nowrap">{lineQty} {it.unit || (it as any).uom || (it as any).item?.primaryUom?.symbol || "PCS"}</td>}
                          {settings.showPricePerItem && <td className="py-1.5 px-2 border-r border-black text-right font-mono text-slate-900 whitespace-nowrap">{lineRate.toFixed(2)}</td>}
                          {settings.showDiscount && <td className="py-1.5 px-2 border-r border-black text-right font-mono text-[10px] text-slate-700 whitespace-nowrap">{formatLineDiscount(it)}</td>}
                          {settings.showTax && <td className="py-1.5 px-2 border-r border-black text-right font-mono text-slate-600 whitespace-nowrap">{lineTaxRate}%</td>}
                          <td className="py-1.5 px-2.5 text-right font-mono font-bold text-slate-950 whitespace-nowrap">{lineAmt.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                    {/* Spacer row to stretch vertical lines down to the bottom with NO horizontal lines */}
                    {!isPdfAuto && (
                      <tr data-pdf-spacer-row className="h-full">
                        <td className="py-1 px-2.5 border-r border-black">&nbsp;</td>
                        <td className="py-1 px-2.5 border-r border-black">&nbsp;</td>
                        {settings.showHsn && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                        {settings.showQuantity && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                        {settings.showPricePerItem && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                        {settings.showDiscount && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                        {settings.showTax && <td className="py-1 px-2 border-r border-black">&nbsp;</td>}
                        <td className="py-1 px-2.5">&nbsp;</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* HSN/SAC Tax Summary Table */}
            {hasTallyHsnBlock && (
              <div data-pdf-tax-summary className={`${showItemsTable ? "border-t border-black" : "border-b border-black"} p-2 bg-slate-50/50 shrink-0`}>
                <div className="text-[9.5px] font-bold text-slate-700 uppercase mb-1">HSN/SAC Tax Breakdown</div>
                <table className="w-full text-[10px] border border-slate-300 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-bold border-b border-slate-300">
                      <th className="p-1 border-r border-slate-300">HSN/SAC</th>
                      <th className="p-1 border-r border-slate-300 text-right">Taxable Value</th>
                      <th className="p-1 border-r border-slate-300 text-right">CGST</th>
                      <th className="p-1 border-r border-slate-300 text-right">SGST</th>
                      <th className="p-1 border-r border-slate-300 text-right">IGST</th>
                      <th className="p-1 text-right">Total Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hsnList.map((h, i) => (
                      <tr key={i} className="border-b border-slate-200">
                        <td className="p-1 border-r border-slate-300 font-mono">{h.hsn}</td>
                        <td className="p-1 border-r border-slate-300 text-right font-mono">₹{Number(h.taxable || 0).toFixed(2)}</td>
                        <td className="p-1 border-r border-slate-300 text-right font-mono">₹{Number(h.cgst || 0).toFixed(2)}</td>
                        <td className="p-1 border-r border-slate-300 text-right font-mono">₹{Number(h.sgst || 0).toFixed(2)}</td>
                        <td className="p-1 border-r border-slate-300 text-right font-mono">₹{Number(h.igst || 0).toFixed(2)}</td>
                        <td className="p-1 text-right font-mono font-bold">₹{Number(h.total || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Financial Summary & Signatory */}
            {!showItemsTable && !isPdfAuto && <div className="flex-1" />}
            {showTotalsFooter && (
              <div data-pdf-totals-footer className={`invoice-financial-summary ${showItemsTable || !isPdfAuto || hasTallyHsnBlock ? "border-t border-black" : ""} grid grid-cols-12 text-[11px] shrink-0`}>
                <div className="col-span-7 p-3 border-r border-black flex flex-col justify-between">
                  <div>
                    <div className="font-bold text-slate-800 text-[10px] uppercase mb-0.5">Amount Chargeable (in words):</div>
                    <div className="text-slate-900 font-bold italic text-[11px]">
                      INR {numberToWordsINR(Number(invoice.grandTotal || 0))}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200 space-y-1">
                    <div className="font-bold text-slate-700 text-[10px] uppercase">Terms & Conditions:</div>
                    <div className="text-slate-600 text-[10px] whitespace-pre-line leading-relaxed">
                      {settings.termsAndConditions?.sales || "1. Goods once sold will not be accepted back.\n2. All disputes subject to local jurisdiction."}
                    </div>
                  </div>

                  {Boolean(settings.selectedBankAccount && settings.selectedBankAccount !== "none") && (
                    <div className="mt-2 text-[10px] text-slate-700 bg-slate-50 p-2 rounded border border-slate-200">
                      <div>Bank: <strong>{bankName}</strong> | A/C: <strong className="font-mono">{bankAccountVal}</strong></div>
                      <div>IFSC: <strong className="font-mono">{bankIfsc}</strong> | Name: {bankHolderName}</div>
                    </div>
                  )}
                </div>

                <div className="col-span-5 p-3 flex flex-col justify-between bg-slate-50/30">
                  <div className="space-y-1">
                    <div className="flex justify-between py-0.5 text-slate-700">
                      <span>Taxable Value:</span>
                      <span className="font-mono font-bold">₹{Number(invoice.taxableAmount || 0).toFixed(2)}</span>
                    </div>
                    {resolvedAdditionalCharges.map((charge) => (
                      <div key={charge.id} className="flex justify-between py-0.5 text-slate-600">
                        <span>{charge.name}:</span>
                        <span className="font-mono">₹{charge.amount.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between py-0.5 text-slate-600">
                      <span>Discount:</span>
                      <span className="font-mono">{resolvedDiscount > 0 ? `- ₹${Number(resolvedDiscount).toFixed(2)}` : "₹0.00"}</span>
                    </div>
                    {settings.showTax && (
                      <>
                        <div className="flex justify-between py-0.5 text-slate-600">
                          <span>CGST Amount:</span>
                          <span className="font-mono">₹{Number(invoice.cgstAmount || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-0.5 text-slate-600">
                          <span>SGST Amount:</span>
                          <span className="font-mono">₹{Number(invoice.sgstAmount || 0).toFixed(2)}</span>
                        </div>
                        {Number(invoice.igstAmount || 0) > 0 && (
                          <div className="flex justify-between py-0.5 text-slate-600">
                            <span>IGST Amount:</span>
                            <span className="font-mono">₹{Number(invoice.igstAmount || 0).toFixed(2)}</span>
                          </div>
                        )}
                      </>
                    )}
                    {invoice.roundOff !== undefined && invoice.roundOff !== 0 && (
                      <div className="flex justify-between py-0.5 text-slate-600">
                        <span>Round Off:</span>
                        <span className="font-mono">₹{Number(invoice.roundOff || 0).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-1 border-t-2 border-black font-semibold text-sm text-slate-950 mt-1">
                      <span>Total Amount:</span>
                      <span className="font-mono">₹{Number(invoice.grandTotal || 0).toFixed(2)}</span>
                    </div>
                    {invoice.paidAmount !== undefined && invoice.paidAmount > 0 && (
                      <div className="flex justify-between py-0.5 text-emerald-700 font-bold text-[10px]">
                        <span>{isPurchase ? "Amount Paid:" : "Amount Received:"}</span>
                        <span className="font-mono">₹{Number(invoice.paidAmount || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {invoice.balanceAmount !== undefined && (
                      <div className="flex justify-between py-0.5 text-rose-700 font-bold text-[10px]">
                        <span>Balance Due:</span>
                        <span className="font-mono">₹{Number(invoice.balanceAmount || 0).toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 text-right border-t border-slate-200 mt-3">
                    <div className="text-[10px] text-slate-700 font-bold">For {companyName}</div>
                    <div className="h-8 flex items-center justify-end">
                      {resolvedSignatureUrl ? (
                        <img src={resolvedSignatureUrl} alt="Signature" className="max-h-7 object-contain" />
                      ) : null}
                    </div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold border-t border-slate-300 pt-0.5 inline-block min-w-[120px]">
                      Authorized Signatory
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {pageInfo && pageInfo.total > 1 && (
            <div data-pdf-page-footer className="mt-1.5 flex items-center justify-between text-[9.5px] text-slate-600 font-semibold">
              <span>{pageInfo.current < pageInfo.total ? "Continued on next page..." : "This is a Computer Generated Invoice"}</span>
              <span>Page {pageInfo.current} of {pageInfo.total}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STYLISH & MODERN THEME (Matching brand color accent)
  // --------------------------------------------------------------------------
  return (
    <div
      id={printableId}
      data-pdf-root={isPdf ? "true" : undefined}
      className={`relative w-full ${isPdf ? "p-6 shadow-none rounded-none flex flex-col justify-between" : "max-w-[850px] mx-auto p-6 sm:p-8 rounded-lg shadow-sm min-h-[920px]"} text-[11px] bg-white transition-all printable-invoice print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:min-w-0 print:min-h-0 print:h-auto print:rounded-none ${layout === "modern"
        ? "border-l-[10px] border-y border-r border-slate-200"
        : layout === "simple"
          ? "border border-slate-200 shadow-none"
          : "border border-slate-200"
        }`}
      style={{
        fontFamily: layout === "simple" ? "Georgia, serif" : settings.fontFamily || "Inter, sans-serif",
        borderLeftColor: layout === "modern" ? activeColor : undefined,
        ...pdfRootStyle,
      }}
    >
      {printMarginOverrideStyle}
      {renderCancelledWatermark()}
      <div className={isPdf ? "shrink-0" : undefined}>
        {showEInvoice && <div data-pdf-einvoice>{renderEInvoiceBanner()}</div>}
        {/* Brand Accent Top Banner */}
        <div
          className={`rounded-xl p-4 sm:p-5 mb-4 shadow-xs flex justify-between items-start gap-4 ${layout === "simple"
            ? "bg-slate-50 text-slate-900 border-b-2 border-slate-300 rounded-none p-3"
            : "text-white"
            }`}
          style={{
            background:
              layout === "simple"
                ? undefined
                : activeColor !== "#111111"
                  ? `linear-gradient(135deg, ${activeColor} 0%, ${activeColor}dd 100%)`
                  : "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          }}
        >
          <div className="space-y-1 flex-1">
            {layout === "billbook" && (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-semibold text-sm text-white mb-2 shadow-xs"
                style={{ backgroundColor: activeColor }}
              >
                {companyName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase ${layout === "simple" ? "bg-slate-200 text-slate-800" : "bg-black/25 text-white"}`}>
              {docTitle}
            </div>
            <h1 className={`text-xl sm:text-2xl font-semibold uppercase tracking-tight ${layout === "simple" ? "text-slate-900" : "text-white"}`}>{companyName}</h1>
            <p className={`text-xs ${layout === "simple" ? "text-slate-600" : "text-white/80"}`}>{companyAddress}</p>
            <div className={`flex flex-wrap items-center gap-2 text-xs font-mono pt-1 ${layout === "simple" ? "text-slate-700" : "text-white/90"}`}>
              {companyGstin && <span>GSTIN: <strong>{companyGstin}</strong></span>}
              {companyPhone && <span>Mobile: <strong>{companyPhone}</strong></span>}
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg text-right shrink-0 shadow-sm text-slate-900 min-w-[150px] border border-slate-100">
            <span className="block text-base font-semibold" style={{ color: activeColor }}>
              {docTitle}
            </span>
            <span className="text-[9px] font-bold text-slate-500 uppercase block">{docSubtitle}</span>
            <div className="mt-2 text-xs font-mono space-y-0.5">
              <div>{docNumberLabel}: <strong>#{invoice.invoiceNumber}</strong></div>
              <div>Date: <strong>{formatDate(invoice.invoiceDate)}</strong></div>
              {invoice.dueDate && <div>{docCategory === "PURCHASE_ORDER" ? "Delivery:" : "Due:"} <strong>{formatDate(invoice.dueDate)}</strong></div>}
              {pageInfo && pageInfo.total > 1 && (
                <div className="text-[10px] font-bold" style={{ color: activeColor }}>Page {pageInfo.current} of {pageInfo.total}</div>
              )}
              {invoice.eWayBillRecord?.vendorInvoiceNumber && (
                <div className="text-[10px] text-slate-500">Bill Ref: <strong>{invoice.eWayBillRecord.vendorInvoiceNumber}</strong></div>
              )}
              {invoice.eWayBillRecord?.originalInvoiceNumber && (
                <div className="text-[10px] text-slate-500">Orig Ref: <strong>{invoice.eWayBillRecord.originalInvoiceNumber}</strong></div>
              )}
              {(invoice.eWayBillRecord?.ewayBillNo ||
                invoice.eWayBillRecord?.ewbNumber ||
                invoice.shippingAddress?.ewayBillNo ||
                (invoice as any).ewayBillNumber) && (
                  <div className="text-[10px] text-slate-600">
                    E-Way Bill:{" "}
                    <strong className="font-mono">
                      {invoice.eWayBillRecord?.ewayBillNo ||
                        invoice.eWayBillRecord?.ewbNumber ||
                        invoice.shippingAddress?.ewayBillNo ||
                        (invoice as any).ewayBillNumber}
                    </strong>
                  </div>
                )}
            </div>
          </div>
        </div>

        {/* Receiver Details */}
        <div className="grid grid-cols-2 gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl mb-4 text-xs">
          <div>
            <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block mb-0.5">
              {isPurchase ? "BILLED BY (SUPPLIER):" : "BILLED TO:"}
            </span>
            <strong className="text-slate-900 text-sm block">{partyName}</strong>
            <p className="text-slate-600 mt-0.5">{partyAddress}</p>
            {partyGstin && <p className="font-mono text-slate-700 mt-0.5">GSTIN: {partyGstin}</p>}
            {partyPhone && <p className="text-slate-600">Mobile: {partyPhone}</p>}
            {settings.showPartyBalance && partyBalance > 0 && (
              <p className="text-rose-600 font-bold mt-1">
                Current Balance: ₹{partyBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            )}
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block mb-0.5">
              {isPurchase ? "CONSIGNEE / WAREHOUSE:" : "SHIPPED TO:"}
            </span>
            <p className="text-slate-600">{shippingAddress}</p>
            <p className="text-slate-600 mt-1">Place of Supply: <strong>{displayPlaceOfSupply}</strong></p>
          </div>
        </div>
      </div>

      {/* Item Table - Only vertical lines extending to bottom */}
      {showItemsTable && (
        <div data-pdf-items-wrapper className={`border border-slate-200 rounded-xl overflow-hidden mb-4 ${isPdfAuto ? "" : "flex flex-col flex-1 min-h-0"}`}>
          <table className={`w-full text-left text-xs border-collapse ${isPdf ? (isPdfAuto ? "" : "flex-1 h-full") : "flex-1 h-full min-h-[300px]"}`}>
            <thead data-pdf-thead>
              <tr
                className="text-white font-bold border-b border-slate-300"
                style={{
                  backgroundColor: activeColor !== "#111111" ? activeColor : "#1e293b",
                }}
              >
                <th className="p-2.5 text-center w-10 border-r border-white/20">#</th>
                <th className="p-2.5 border-r border-white/20">ITEMS</th>
                {settings.showHsn && <th className="p-2.5 text-center w-20 border-r border-white/20">HSN</th>}
                <th className="p-2.5 text-center w-16 border-r border-white/20">QTY</th>
                <th className="p-2.5 text-right w-24 min-w-[85px] border-r border-white/20 whitespace-nowrap">RATE</th>
                {settings.showDiscount && <th className="p-2.5 text-right w-20 border-r border-white/20 whitespace-nowrap">DISC.</th>}
                {settings.showTax && <th className="p-2.5 text-right w-16 border-r border-white/20 whitespace-nowrap">GST</th>}
                <th className="p-2.5 text-right w-28 min-w-[110px] whitespace-nowrap">AMOUNT</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {visibleItems.map((it, i) => (
                <tr key={it.id || `${itemStartIndex}-${i}`} data-pdf-item-row className="hover:bg-slate-50 align-top">
                  <td className="p-2.5 text-center font-mono border-r border-slate-200">{itemStartIndex + i + 1}</td>
                  <td className="p-2.5 border-r border-slate-200">
                    <strong className="text-slate-900">{it.item?.name || it.description}</strong>
                    {settings.showItemDescription && it.description && it.description !== it.item?.name && (
                      <p className="text-[10px] text-slate-500">{it.description}</p>
                    )}
                  </td>
                  {settings.showHsn && <td className="p-2.5 text-center font-mono border-r border-slate-200 whitespace-nowrap">{it.hsnCode || "-"}</td>}
                  <td className="p-2.5 text-center font-mono font-bold border-r border-slate-200 whitespace-nowrap">{it.quantity} {it.unit || (it as any).uom || (it as any).item?.primaryUom?.symbol || "PCS"}</td>
                  <td className="p-2.5 text-right font-mono border-r border-slate-200 whitespace-nowrap">₹{Number(it.unitPrice || 0).toFixed(2)}</td>
                  {settings.showDiscount && <td className="p-2.5 text-right font-mono text-[10px] border-r border-slate-200 whitespace-nowrap">{formatLineDiscount(it)}</td>}
                  {settings.showTax && <td className="p-2.5 text-right font-mono border-r border-slate-200 whitespace-nowrap">{it.taxRate || 0}%</td>}
                  <td className="p-2.5 text-right font-mono font-bold whitespace-nowrap">₹{Number(it.totalAmount || 0).toFixed(2)}</td>
                </tr>
              ))}
              {/* Spacer row to stretch vertical lines down to the bottom with NO horizontal lines */}
              {!isPdfAuto && (
                <tr data-pdf-spacer-row className="h-full">
                  <td className="p-1 border-r border-slate-200">&nbsp;</td>
                  <td className="p-1 border-r border-slate-200">&nbsp;</td>
                  {settings.showHsn && <td className="p-1 border-r border-slate-200">&nbsp;</td>}
                  <td className="p-1 border-r border-slate-200">&nbsp;</td>
                  <td className="p-1 border-r border-slate-200">&nbsp;</td>
                  {settings.showDiscount && <td className="p-1 border-r border-slate-200">&nbsp;</td>}
                  {settings.showTax && <td className="p-1 border-r border-slate-200">&nbsp;</td>}
                  <td className="p-1">&nbsp;</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Totals & Notes */}
      {showTotalsFooter && (
        <div data-pdf-totals-footer className="grid grid-cols-12 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl shrink-0">
          <div className="col-span-7 text-xs space-y-2">
            <div>
              <span className="font-bold text-slate-700 block text-[10px] uppercase">TERMS AND CONDITIONS</span>
              <p className="text-slate-600 text-[10px] whitespace-pre-line leading-relaxed">
                {settings.termsAndConditions?.sales || "Goods once sold will not be accepted back or exchanged."}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center gap-3 min-w-0">
              {Boolean(settings.selectedBankAccount && settings.selectedBankAccount !== "none") && (
                <div className="text-[10px] text-slate-700 min-w-0 flex-1">
                  <div>Bank: <strong>{bankName}</strong> | A/C: <strong className="font-mono">{bankAccountVal}</strong></div>
                  <div>IFSC: <strong className="font-mono">{bankIfsc}</strong> | A/C Name: {bankHolderName}</div>
                  {bankAccountVal && (
                    <div className="mt-1">
                      {isPdf && pdfPage?.preloaded?.barcodeDataUrl ? (
                        <img
                          src={pdfPage.preloaded.barcodeDataUrl}
                          alt="Account Barcode"
                          className="h-7 w-auto max-w-[150px] bg-white p-0.5 rounded object-contain block"
                        />
                      ) : (
                        <svg ref={barcodeRef} className="max-w-[150px] h-7 block" style={{ maxWidth: "150px", height: "28px" }} />
                      )}
                    </div>
                  )}
                </div>
              )}
              {shouldShowUpiQr && upiQrDataUrl && (
                <img
                  src={upiQrDataUrl}
                  alt="Scan to Pay UPI"
                  width={76}
                  height={76}
                  className="w-[76px] h-[76px] rounded border border-slate-300 bg-white p-0.5 shrink-0 block"
                />
              )}
            </div>
          </div>

          <div className="col-span-5 text-xs space-y-1.5 pl-3 border-l border-slate-200">
            <div className="flex justify-between">
              <span>Taxable Value:</span>
              <span className="font-mono">₹{Number(invoice.taxableAmount || 0).toFixed(2)}</span>
            </div>
            {resolvedAdditionalCharges.map((charge) => (
              <div key={charge.id} className="flex justify-between text-slate-600">
                <span>{charge.name}:</span>
                <span className="font-mono">₹{charge.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-slate-600">
              <span>Discount:</span>
              <span className="font-mono">{resolvedDiscount > 0 ? `- ₹${Number(resolvedDiscount).toFixed(2)}` : "₹0.00"}</span>
            </div>
            {settings.showTax && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Central Tax (CGST):</span>
                  <span className="font-mono">₹{Number(invoice.cgstAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>State Tax (SGST):</span>
                  <span className="font-mono">₹{Number(invoice.sgstAmount || 0).toFixed(2)}</span>
                </div>
              </>
            )}
            <div
              className="flex justify-between text-base font-semibold border-t-2 border-slate-400 pt-2"
              style={{ color: activeColor !== "#111111" ? activeColor : "#0f172a" }}
            >
              <span>Grand Total:</span>
              <span className="font-mono">₹{Number(invoice.grandTotal || 0).toFixed(2)}</span>
            </div>
            <p className="text-[10px] italic text-slate-600 mt-1">
              {numberToWordsINR(Number(invoice.grandTotal || 0))}
            </p>

            <div className="pt-4 text-right">
              <span className="text-[10px] text-slate-600 font-bold block">For {companyName}</span>
              <div className="h-9 flex items-center justify-end">
                {resolvedSignatureUrl ? (
                  <img src={resolvedSignatureUrl} alt="Signature" className="max-h-8 object-contain" />
                ) : null}
              </div>
              <span className="text-[9px] text-slate-400 border-t border-slate-300 pt-0.5 inline-block min-w-[110px]">
                Authorized Signatory
              </span>
            </div>
          </div>
        </div>
      )}
      {pageInfo && pageInfo.total > 1 && (
        <div data-pdf-page-footer className="mt-2 flex items-center justify-between text-[9.5px] text-slate-500 font-semibold shrink-0">
          <span>{pageInfo.current < pageInfo.total ? "Continued on next page..." : "This is a Computer Generated Invoice"}</span>
          <span>Page {pageInfo.current} of {pageInfo.total}</span>
        </div>
      )}
    </div>
  );
}
