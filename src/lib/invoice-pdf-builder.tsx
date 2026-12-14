"use client";

import React from "react";
import { createRoot } from "react-dom/client";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import { apiClient, extractList } from "@/lib/api-client";
import {
  DynamicCompanyData,
  DynamicInvoiceData,
  DynamicInvoiceItem,
  DynamicInvoicePdfPageConfig,
  DynamicThemedInvoice,
} from "@/components/invoice/dynamic-themed-invoice";
import { InvoiceStudioState } from "@/components/invoice/invoice-settings-studio";
import { resolveThemeAssetUrl, resolveThemeDefinition } from "@/lib/invoice-theme-keys";

export type PdfPaperSize = "A4" | "A5" | "US_LETTER" | "LEGAL" | "THERMAL_80" | "DL";

interface PaperDimensions {
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  jsPdfFormat: string | [number, number];
  continuous?: boolean;
}

function getPaperSpec(paperSize: string = "A4"): PaperDimensions {
  switch (paperSize.toUpperCase()) {
    case "A5":
      return { widthMm: 148, heightMm: 210, widthPx: 559, heightPx: 794, jsPdfFormat: "a5" };
    case "US_LETTER":
    case "LETTER":
      return { widthMm: 216, heightMm: 279, widthPx: 816, heightPx: 1056, jsPdfFormat: "letter" };
    case "LEGAL":
      return { widthMm: 216, heightMm: 356, widthPx: 816, heightPx: 1345, jsPdfFormat: "legal" };
    case "DL":
      return { widthMm: 99, heightMm: 210, widthPx: 374, heightPx: 794, jsPdfFormat: [99, 210] };
    case "THERMAL_80":
    case "THERMAL":
      return { widthMm: 80, heightMm: 297, widthPx: 320, heightPx: 1123, jsPdfFormat: [80, 297], continuous: true };
    case "A4":
    default:
      return { widthMm: 210, heightMm: 297, widthPx: 794, heightPx: 1123, jsPdfFormat: "a4" };
  }
}

async function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;

  // Prefer fetch -> blob URL so CORS headers / auth-free assets load cleanly without tainting canvas
  if (!src.startsWith("data:") && !src.startsWith("blob:")) {
    try {
      const res = await fetch(src, { mode: "cors" });
      if (res.ok) {
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = objectUrl;
          });
          URL.revokeObjectURL(objectUrl);
          return img;
        } catch {
          URL.revokeObjectURL(objectUrl);
        }
      }
    } catch {
      // Fall back to direct Image() loading below
    }
  }

  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function bakeFestiveBackground(
  url: string,
  sheetWidthPx: number,
  sheetHeightPx: number,
): Promise<string> {
  const img = await loadImageElement(url);
  if (!img || !img.naturalWidth || !img.naturalHeight) return "";

  const scale = 2;
  const targetW = sheetWidthPx * scale;
  const targetH = sheetHeightPx * scale;
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetW, targetH);

  // Match CSS `object-cover object-top opacity-[0.18]`
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  let offsetX = 0;
  const offsetY = 0; // object-top

  if (imgRatio > boxRatio) {
    drawH = targetH;
    drawW = targetH * imgRatio;
    offsetX = (targetW - drawW) / 2;
  } else {
    drawW = targetW;
    drawH = targetW / imgRatio;
    offsetX = 0;
  }

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();

  try {
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
}

async function bakeWatermarkLogo(url: string): Promise<string> {
  const img = await loadImageElement(url);
  if (!img || !img.naturalWidth || !img.naturalHeight) return "";

  const maxDim = 680;
  const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight, 2);
  const w = Math.max(1, Math.round(img.naturalWidth * ratio));
  const h = Math.max(1, Math.round(img.naturalHeight * ratio));

  // Add padding for -12deg rotation
  const diag = Math.ceil(Math.sqrt(w * w + h * h));
  const canvas = document.createElement("canvas");
  canvas.width = diag;
  canvas.height = diag;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.save();
  ctx.translate(diag / 2, diag / 2);
  ctx.rotate((-12 * Math.PI) / 180);
  ctx.globalAlpha = 0.14;
  ctx.filter = "grayscale(100%) contrast(125%)";
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();

  try {
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
}

async function resolveSignatureDataUrl(
  settings: InvoiceStudioState,
  company?: DynamicCompanyData | null,
): Promise<string> {
  const raw = settings.signatureUrl || company?.signatureUrl || "";
  if (raw.startsWith("data:")) return raw;

  // Reuse already-fetched signature from the live preview if present
  if (typeof document !== "undefined") {
    const liveSig = document.querySelector('#printable-invoice img[alt="Signature"]') as HTMLImageElement | null;
    if (liveSig?.src?.startsWith("data:")) {
      return liveSig.src;
    }
  }

  if (raw && (raw.startsWith("http") || raw.startsWith("blob:"))) {
    const img = await loadImageElement(raw);
    if (img && img.naturalWidth && img.naturalHeight) {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        try {
          return c.toDataURL("image/png");
        } catch {}
      }
    }
  }

  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("billing_auth_token") : null;
    if (!token) return "";
    const tenantRaw = typeof window !== "undefined" ? localStorage.getItem("billing_tenant_context") : null;
    const tenant = tenantRaw ? JSON.parse(tenantRaw) : {};
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (tenant.organizationId) headers["x-organization-id"] = tenant.organizationId;
    if (tenant.companyId) headers["x-company-id"] = tenant.companyId;
    if (tenant.branchId) headers["x-branch-id"] = tenant.branchId;

    const endpoint =
      raw && raw.startsWith("/api/v1")
        ? `${apiClient.getBaseUrl()}${raw.replace(/^\/api\/v1/, "")}`
        : `${apiClient.getBaseUrl()}/tenants/company/signature`;

    const res = await fetch(endpoint, { headers });
    if (!res.ok) return "";
    const blob = await res.blob();
    if (!blob || blob.size === 0) return "";
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

async function resolveFallbackBankLedger(
  invoice: DynamicInvoiceData,
  settings: InvoiceStudioState,
  company?: DynamicCompanyData | null,
): Promise<any> {
  const invBank = (invoice as any)?.bankAccount;
  const compBankName = company?.bankName || "";
  const compBankAcc = (company as any)?.bankAccountNo || company?.accountNumber || "";
  const hasExplicitBank =
    Boolean(invBank?.bankName || invBank?.name || invBank?.bankAccountNo || invBank?.accountNumber) ||
    Boolean(compBankName && compBankAcc);

  if (hasExplicitBank || settings.selectedBankAccount === "none") {
    return null;
  }

  try {
    const res = await apiClient.get<any>("/accounting/ledgers", { nature: "ASSET", limit: 50 });
    const list = extractList<any>(res).filter((l: any) => l.isActive !== false);
    const bankLedgers = list.filter(
      (l: any) =>
        l.isBankLedger ||
        l.group?.name?.toLowerCase().includes("bank") ||
        (/bank/i.test(l.name || "") && !l.isCashLedger),
    );
    if (bankLedgers.length === 0) return null;
    if (settings.selectedBankAccount && settings.selectedBankAccount !== "primary") {
      return bankLedgers.find((l: any) => l.id === settings.selectedBankAccount) || bankLedgers[0];
    }
    return bankLedgers[0];
  } catch {
    return null;
  }
}

async function preloadInvoicePdfAssets(
  invoice: DynamicInvoiceData,
  settings: InvoiceStudioState,
  company: DynamicCompanyData | null | undefined,
  sheetWidthPx: number,
  sheetHeightPx: number,
): Promise<NonNullable<DynamicInvoicePdfPageConfig["preloaded"]>> {
  const resolvedDef = resolveThemeDefinition(
    settings.uniqueThemeKey || settings.festiveTheme || settings.themeId,
    settings.festiveVariant,
  );

  const bgUrl =
    resolvedDef.isFestive && resolvedDef.baseTheme !== "your_logo" && resolvedDef.bgImageSrc
      ? resolveThemeAssetUrl(resolvedDef.bgImageSrc)
      : "";

  const logoSrc =
    resolvedDef.baseTheme === "your_logo" && company?.logoUrl
      ? resolveThemeAssetUrl(company.logoUrl)
      : "";

  const [signatureUrl, festiveBgUrl, logoUrl, bankLedger] = await Promise.all([
    resolveSignatureDataUrl(settings, company),
    bgUrl ? bakeFestiveBackground(bgUrl, sheetWidthPx, sheetHeightPx) : Promise.resolve(""),
    logoSrc ? bakeWatermarkLogo(logoSrc) : Promise.resolve(""),
    resolveFallbackBankLedger(invoice, settings, company),
  ]);

  const invBank = (invoice as any)?.bankAccount;
  const bankAccVal = String(
    invBank?.bankAccountNo ||
      invBank?.accountNumber ||
      (company as any)?.bankAccountNo ||
      company?.accountNumber ||
      bankLedger?.bankAccountNo ||
      bankLedger?.accountNumber ||
      "",
  ).trim();
  const bankIfscVal = String(
    invBank?.bankIfsc ||
      invBank?.ifscCode ||
      (company as any)?.bankIfsc ||
      company?.ifscCode ||
      bankLedger?.bankIfsc ||
      bankLedger?.ifscCode ||
      "",
  ).trim();
  const upiVpaVal = String(
    invBank?.upiVpa ||
      company?.upiVpa ||
      (company as any)?.upiId ||
      bankLedger?.upiVpa ||
      "",
  ).trim();
  const cleanAcc = bankAccVal.replace(/\s+/g, "");
  const cleanIfsc = bankIfscVal.toUpperCase();
  const effectiveUpiVpa =
    upiVpaVal || (cleanAcc && cleanIfsc ? `${cleanAcc}@${cleanIfsc}.ifsc.npci` : "");

  const companyDisplayName = company?.tradeName || company?.legalName || "Company";
  let upiQrDataUrl = "";
  if (settings.selectedPaymentQr && settings.selectedPaymentQr !== "none" && effectiveUpiVpa) {
    try {
      const rawBal =
        invoice.balanceAmount !== undefined
          ? Number(invoice.balanceAmount)
          : Number(invoice.grandTotal);
      const amtParam =
        Number.isFinite(rawBal) && rawBal > 0 ? `&am=${rawBal.toFixed(2)}` : "";
      const noteParam = encodeURIComponent(`Invoice ${invoice.invoiceNumber || ""}`.trim());
      const upiUrl = `upi://pay?pa=${encodeURIComponent(effectiveUpiVpa)}&pn=${encodeURIComponent(companyDisplayName)}${amtParam}&cu=INR&tn=${noteParam}`;
      upiQrDataUrl = await QRCode.toDataURL(upiUrl, {
        width: 168,
        margin: 1,
        errorCorrectionLevel: "M",
      });
    } catch {
      upiQrDataUrl = "";
    }
  }

  let eInvoiceQrDataUrl = "";
  if (invoice.eInvoiceRecord?.signedQrCode) {
    try {
      eInvoiceQrDataUrl = await QRCode.toDataURL(invoice.eInvoiceRecord.signedQrCode, {
        width: 152,
        margin: 1,
        errorCorrectionLevel: "M",
      });
    } catch {
      eInvoiceQrDataUrl = "";
    }
  }

  let barcodeDataUrl = "";
  if (bankAccVal && settings.selectedBankAccount !== "none") {
    try {
      const bcCanvas = document.createElement("canvas");
      JsBarcode(bcCanvas, bankAccVal, {
        format: "CODE128",
        width: 1.5,
        height: 36,
        displayValue: true,
        fontSize: 11,
        margin: 2,
        background: "#ffffff",
      });
      barcodeDataUrl = bcCanvas.toDataURL("image/png");
    } catch {
      barcodeDataUrl = "";
    }
  }

  return {
    signatureUrl,
    festiveBgUrl: festiveBgUrl || undefined,
    logoUrl: logoUrl || undefined,
    bankLedger,
    upiQrDataUrl,
    eInvoiceQrDataUrl,
    barcodeDataUrl,
  };
}

interface PagePlanSpec {
  items: DynamicInvoiceItem[];
  itemStartIndex: number;
  showItemsTable: boolean;
  showEInvoiceBanner: boolean;
  showTaxSummary: boolean;
  showTotalsFooter: boolean;
}

interface PackedItemsPage {
  items: DynamicInvoiceItem[];
  startIndex: number;
  itemsHeight: number;
  avail: number;
}

function planInvoicePages(params: {
  allItems: DynamicInvoiceItem[];
  rowHeights: number[];
  availPage1: number;
  availNextPage: number;
  theadH: number;
  taxSummaryH: number;
  totalsFooterH: number;
}): PagePlanSpec[] {
  const { allItems, rowHeights, availPage1, availNextPage, theadH, taxSummaryH, totalsFooterH } = params;
  const totalItemsHeight = rowHeights.reduce((sum, h) => sum + h, 0);

  // 1. Everything fits cleanly onto a single A4 page
  if (totalItemsHeight + taxSummaryH + totalsFooterH <= availPage1) {
    return [
      {
        items: allItems,
        itemStartIndex: 0,
        showItemsTable: true,
        showEInvoiceBanner: true,
        showTaxSummary: true,
        showTotalsFooter: true,
      },
    ];
  }

  // 2. Pack item rows across pages without cutting any row
  const packed: PackedItemsPage[] = [];
  let cursor = 0;
  while (cursor < allItems.length) {
    const pageIdx = packed.length;
    const avail = pageIdx === 0 ? availPage1 : availNextPage;
    const pageItems: DynamicInvoiceItem[] = [];
    const startIndex = cursor;
    let used = 0;

    while (cursor < allItems.length) {
      const rowH = rowHeights[cursor] || 24;
      if (pageItems.length > 0 && used + rowH > avail) {
        break;
      }
      pageItems.push(allItems[cursor]);
      used += rowH;
      cursor += 1;
    }

    packed.push({ items: pageItems, startIndex, itemsHeight: used, avail });
  }

  if (packed.length === 0) {
    packed.push({ items: [], startIndex: 0, itemsHeight: 0, avail: availPage1 });
  }

  const specs: PagePlanSpec[] = packed.map((p, idx) => ({
    items: p.items,
    itemStartIndex: p.startIndex,
    showItemsTable: p.items.length > 0,
    showEInvoiceBanner: idx === 0,
    showTaxSummary: false,
    showTotalsFooter: false,
  }));

  const lastPacked = packed[packed.length - 1];
  const lastSpec = specs[specs.length - 1];
  const remainingOnLast = lastPacked.avail - lastPacked.itemsHeight;
  const closingOnlyAvail = availNextPage + theadH;

  // 3a. Both Tax Summary and Totals fit on the last item page
  if (taxSummaryH + totalsFooterH <= remainingOnLast) {
    lastSpec.showTaxSummary = true;
    lastSpec.showTotalsFooter = true;
    return specs;
  }

  // 3b. Tax Summary + Totals together fit on a new page
  if (taxSummaryH + totalsFooterH <= closingOnlyAvail) {
    // If Tax Summary is absent or moderate and the previous page has enough items,
    // pull up to 2 trailing items onto the final page so Page 2 feels balanced rather than sparse.
    if (taxSummaryH < 240 && lastPacked.items.length > 4) {
      const pullCount = 2;
      const pulledStart = lastPacked.items.length - pullCount;
      const pulledHeight = rowHeights
        .slice(lastPacked.startIndex + pulledStart, lastPacked.startIndex + lastPacked.items.length)
        .reduce((s, h) => s + h, 0);

      if (pulledHeight + taxSummaryH + totalsFooterH <= availNextPage) {
        const pulledItems = lastSpec.items.slice(pulledStart);
        lastSpec.items = lastSpec.items.slice(0, pulledStart);
        specs.push({
          items: pulledItems,
          itemStartIndex: lastPacked.startIndex + pulledStart,
          showItemsTable: true,
          showEInvoiceBanner: false,
          showTaxSummary: true,
          showTotalsFooter: true,
        });
        return specs;
      }
    }

    specs.push({
      items: [],
      itemStartIndex: allItems.length,
      showItemsTable: false,
      showEInvoiceBanner: false,
      showTaxSummary: true,
      showTotalsFooter: true,
    });
    return specs;
  }

  // 3c. Huge HSN/Tax Summary that cannot share a page with Totals Footer
  if (taxSummaryH > 0 && taxSummaryH <= remainingOnLast) {
    lastSpec.showTaxSummary = true;
  } else if (taxSummaryH > 0) {
    specs.push({
      items: [],
      itemStartIndex: allItems.length,
      showItemsTable: false,
      showEInvoiceBanner: false,
      showTaxSummary: true,
      showTotalsFooter: false,
    });
  }

  specs.push({
    items: [],
    itemStartIndex: allItems.length,
    showItemsTable: false,
    showEInvoiceBanner: false,
    showTaxSummary: false,
    showTotalsFooter: true,
  });

  return specs;
}

async function waitForRenderAndAssets(container: HTMLElement, delayMs = 60): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, delayMs))),
  );
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        setTimeout(done, 1500);
      });
    }),
  );
}

function expandItemsSpacerToFillPage(container: HTMLElement): void {
  const wrapper = container.querySelector("[data-pdf-items-wrapper]") as HTMLElement | null;
  if (!wrapper) return;
  const table = wrapper.querySelector("table") as HTMLElement | null;
  const spacerRow = wrapper.querySelector("[data-pdf-spacer-row]") as HTMLElement | null;
  if (!table || !spacerRow) return;

  const wrapperHeight = wrapper.clientHeight;
  const tableHeight = table.offsetHeight;
  const currentSpacerHeight = spacerRow.getBoundingClientRect().height;
  const extraHeight = Math.max(0, wrapperHeight - tableHeight);
  const targetSpacerHeight = Math.max(8, Math.floor(currentSpacerHeight + extraHeight - 1));

  // Pin explicit pixel height so html2canvas does not collapse CSS `h-full` on table rows
  spacerRow.style.height = `${targetSpacerHeight}px`;
  const cells = Array.from(spacerRow.children) as HTMLElement[];
  cells.forEach((td) => {
    td.style.height = `${targetSpacerHeight}px`;
  });
}

export interface BuildInvoicePdfParams {
  invoice: DynamicInvoiceData;
  settings: InvoiceStudioState;
  company?: DynamicCompanyData | null;
  paperSize?: PdfPaperSize;
  fastForEmail?: boolean;
}

export async function buildThemedInvoicePdf({
  invoice,
  settings,
  company,
  paperSize = "A4",
  fastForEmail = false,
}: BuildInvoicePdfParams) {
  const paper = getPaperSpec(paperSize);
  const effectiveSettings: InvoiceStudioState = { ...settings, paperSize };

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const preloaded = await preloadInvoicePdfAssets(
    invoice,
    effectiveSettings,
    company,
    paper.widthPx,
    paper.heightPx,
  );

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-12000px";
  host.style.top = "0";
  host.style.width = `${paper.widthPx}px`;
  host.style.background = "#ffffff";
  host.style.zIndex = "-1";
  host.style.pointerEvents = "none";
  document.body.appendChild(host);

  const root = createRoot(host);

  try {
    // Thermal continuous roll -> single auto-height page
    if (paper.continuous) {
      root.render(
        <DynamicThemedInvoice
          invoice={invoice}
          settings={effectiveSettings}
          company={company}
          printableId="pdf-render-page"
          pdfPage={{
            enabled: true,
            autoHeight: true,
            showItemsTable: true,
            showEInvoiceBanner: true,
            showTaxSummary: true,
            showTotalsFooter: true,
            sheetWidthPx: paper.widthPx,
            sheetHeightPx: paper.heightPx,
            preloaded,
          }}
        />,
      );
      await waitForRenderAndAssets(host, 90);
      const pageEl = (host.querySelector("[data-pdf-root]") as HTMLElement) || (host.firstElementChild as HTMLElement);
      const actualH = Math.max(200, Math.ceil(pageEl.getBoundingClientRect().height));
      const heightMm = Math.max(80, Math.ceil((actualH * paper.widthMm) / paper.widthPx));
      const canvas = await html2canvas(pageEl, {
        scale: fastForEmail ? 1.5 : 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        width: paper.widthPx,
        height: actualH,
        windowWidth: paper.widthPx,
        windowHeight: actualH,
      });
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [paper.widthMm, heightMm],
        compress: true,
      });
      const imgType = fastForEmail ? "JPEG" : "PNG";
      const imgData = fastForEmail ? canvas.toDataURL("image/jpeg", 0.92) : canvas.toDataURL("image/png");
      pdf.addImage(imgData, imgType, 0, 0, paper.widthMm, heightMm, undefined, "FAST");
      return {
        pdf,
        safeNumber: String(invoice.invoiceNumber || "invoice").replace(/[\/\\?%*:|"<>]/g, "_"),
        pageCount: 1,
      };
    }

    // Step 1: Render auto-height probe to measure exact row & block heights at A4 width
    root.render(
      <DynamicThemedInvoice
        invoice={invoice}
        settings={effectiveSettings}
        company={company}
        printableId="pdf-measure-probe"
        pdfPage={{
          enabled: true,
          autoHeight: true,
          showItemsTable: true,
          showEInvoiceBanner: true,
          showTaxSummary: true,
          showTotalsFooter: true,
          pageInfo: { current: 1, total: 2 },
          sheetWidthPx: paper.widthPx,
          sheetHeightPx: paper.heightPx,
          preloaded,
        }}
      />,
    );

    await waitForRenderAndAssets(host, 90);

    const probeRoot = (host.querySelector("[data-pdf-root]") as HTMLElement) || (host.firstElementChild as HTMLElement);
    const rootRect = probeRoot.getBoundingClientRect();
    const eInvoiceEl = host.querySelector("[data-pdf-einvoice]") as HTMLElement | null;
    const theadEl = host.querySelector("[data-pdf-thead]") as HTMLElement | null;
    const rowEls = Array.from(host.querySelectorAll("[data-pdf-item-row]")) as HTMLElement[];
    const taxSummaryEl = host.querySelector("[data-pdf-tax-summary]") as HTMLElement | null;
    const totalsFooterEl = host.querySelector("[data-pdf-totals-footer]") as HTMLElement | null;
    const pageFooterEl = host.querySelector("[data-pdf-page-footer]") as HTMLElement | null;
    const itemsWrapperEl = host.querySelector("[data-pdf-items-wrapper]") as HTMLElement | null;

    const eInvoiceH = eInvoiceEl ? eInvoiceEl.getBoundingClientRect().height : 0;
    const theadH = theadEl ? theadEl.getBoundingClientRect().height : 32;
    const rowHeights = rowEls.map((el) => el.getBoundingClientRect().height);
    const taxSummaryH = taxSummaryEl ? taxSummaryEl.getBoundingClientRect().height : 0;
    const totalsFooterH = totalsFooterEl ? totalsFooterEl.getBoundingClientRect().height : 0;
    const pageFooterH = pageFooterEl ? pageFooterEl.getBoundingClientRect().height + 12 : 24;

    const page1HeaderOverhead =
      rowEls.length > 0
        ? rowEls[0].getBoundingClientRect().top - rootRect.top
        : theadEl
          ? theadEl.getBoundingClientRect().bottom - rootRect.top
          : 300;
    const nextPageHeaderOverhead = Math.max(0, page1HeaderOverhead - eInvoiceH);

    const lastContentEl = totalsFooterEl || taxSummaryEl || itemsWrapperEl;
    const measuredBottomChrome = lastContentEl
      ? rootRect.bottom - lastContentEl.getBoundingClientRect().bottom
      : 40;
    const bottomChromeH = Math.max(measuredBottomChrome, pageFooterH + 26) + 14;

    const availPage1 = Math.max(120, paper.heightPx - page1HeaderOverhead - bottomChromeH);
    const availNextPage = Math.max(120, paper.heightPx - nextPageHeaderOverhead - bottomChromeH);

    const pageSpecs = planInvoicePages({
      allItems: invoice.items || [],
      rowHeights,
      availPage1,
      availNextPage,
      theadH,
      taxSummaryH,
      totalsFooterH,
    });

    // Step 2: Render each planned page at exact A4 dimensions and capture with html2canvas
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: paper.jsPdfFormat,
      compress: true,
    });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgType = fastForEmail ? "JPEG" : "PNG";

    for (let i = 0; i < pageSpecs.length; i += 1) {
      const spec = pageSpecs[i];
      root.render(
        <DynamicThemedInvoice
          invoice={invoice}
          settings={effectiveSettings}
          company={company}
          printableId={`pdf-page-${i + 1}`}
          pdfPage={{
            enabled: true,
            autoHeight: false,
            items: spec.items,
            itemStartIndex: spec.itemStartIndex,
            showItemsTable: spec.showItemsTable,
            showEInvoiceBanner: spec.showEInvoiceBanner,
            showTaxSummary: spec.showTaxSummary,
            showTotalsFooter: spec.showTotalsFooter,
            pageInfo: { current: i + 1, total: pageSpecs.length },
            sheetWidthPx: paper.widthPx,
            sheetHeightPx: paper.heightPx,
            preloaded,
          }}
        />,
      );

      await waitForRenderAndAssets(host, 65);
      expandItemsSpacerToFillPage(host);

      const pageEl = (host.querySelector("[data-pdf-root]") as HTMLElement) || (host.firstElementChild as HTMLElement);
      const canvas = await html2canvas(pageEl, {
        scale: fastForEmail ? 1.5 : 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        width: paper.widthPx,
        height: paper.heightPx,
        windowWidth: paper.widthPx,
        windowHeight: paper.heightPx,
      });

      const imgData = fastForEmail ? canvas.toDataURL("image/jpeg", 0.92) : canvas.toDataURL("image/png");
      if (i > 0) {
        pdf.addPage(paper.jsPdfFormat, "portrait");
      }
      pdf.addImage(imgData, imgType, 0, 0, pdfWidth, pdfHeight, undefined, "FAST");
    }

    return {
      pdf,
      safeNumber: String(invoice.invoiceNumber || "invoice").replace(/[\/\\?%*:|"<>]/g, "_"),
      pageCount: pageSpecs.length,
    };
  } finally {
    root.unmount();
    host.remove();
  }
}
