import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import type { MailAttachment } from "./send-app-email";

const safeFilePart = (value: string) => value.replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "document";

const INTERNAL_COLUMN = /(^|[_-])(id|uuid|tenantid|companyid|partyid|customerid|supplierid|userid|primaryid|createdbyid|updatedbyid)$/i;

function readableColumnName(key: string): string {
  const known: Record<string, string> = {
    invoiceNumber: "Invoice Number",
    invoiceDate: "Invoice Date",
    partyName: "Party Name",
    partyGstin: "Party GSTIN",
    placeOfSupply: "Place of Supply",
    paymentMode: "Payment Mode",
    taxableAmount: "Taxable Amount",
    cgstAmount: "CGST Amount",
    sgstAmount: "SGST Amount",
    igstAmount: "IGST Amount",
    grandTotal: "Grand Total",
    totalAmount: "Total Amount",
    dueDate: "Due Date",
  };
  if (known[key]) return known[key];
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function readableValue(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") {
    // API enum values should be readable in a client-facing attachment.
    return value.includes("_") || /^[A-Z0-9]+$/.test(value)
      ? value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
      : value;
  }
  if (typeof value !== "object") return value as number | boolean;
  if (Array.isArray(value)) {
    return value.map((item) => readableValue(item)).filter(Boolean).join(", ");
  }
  const objectValue = value as Record<string, unknown>;
  return String(
    objectValue.name ?? objectValue.invoiceNumber ?? objectValue.returnNumber ?? objectValue.code ?? "",
  );
}

/** Removes database/internal columns and converts API rows into client-readable Excel rows. */
function makeClientReadableRows(rows: unknown[]): Record<string, unknown>[] {
  return rows.map((row) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return { Value: readableValue(row) };
    return Object.entries(row as Record<string, unknown>).reduce<Record<string, unknown>>((cleanRow, [key, value]) => {
      if (INTERNAL_COLUMN.test(key)) return cleanRow;
      const displayValue = readableValue(value);
      if (displayValue !== "") cleanRow[readableColumnName(key)] = displayValue;
      return cleanRow;
    }, {});
  });
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let start = 0; start < bytes.length; start += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(start, start + chunkSize));
  }
  return btoa(binary);
}

/** Builds a real XLSX file for report emails rather than sending a local URL. */
export function buildSpreadsheetAttachment(input: {
  filename: string;
  sheetName: string;
  rows: unknown[];
}): MailAttachment {
  const rows = input.rows.length > 0
    ? makeClientReadableRows(input.rows)
    : [{ Note: "No records for the selected period." }];
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, input.sheetName.slice(0, 31) || "Report");
  const bytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  return {
    filename: `${safeFilePart(input.filename)}.xlsx`,
    contentBase64: bytesToBase64(new Uint8Array(bytes)),
    contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  };
}

/** Builds a concise PDF voucher attachment for document-share emails. */
export function buildVoucherPdfAttachment(input: {
  filename: string;
  title: string;
  companyName: string;
  documentNumber: string;
  date: string;
  partyName: string;
  grandTotal: string;
  lines?: Array<{ label: string; value: string }>;
}): MailAttachment {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 44;
  let y = 56;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text(input.companyName, margin, y);
  y += 32;
  pdf.setFontSize(15);
  pdf.text(input.title, margin, y);
  y += 28;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  const rows = [
    ["Document No.", input.documentNumber],
    ["Date", input.date],
    ["Party", input.partyName],
    ...(input.lines || []).map((line) => [line.label, line.value]),
    ["Grand Total", input.grandTotal],
  ];
  rows.forEach(([label, value]) => {
    pdf.setFont("helvetica", label === "Grand Total" ? "bold" : "normal");
    pdf.text(String(label), margin, y);
    pdf.text(String(value), 330, y, { align: "right" });
    y += 20;
  });
  y += 16;
  pdf.setDrawColor(203, 213, 225);
  pdf.line(margin, y, 551, y);
  y += 22;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("This is a system-generated document from MyOwnBillBook.", margin, y);

  return {
    filename: `${safeFilePart(input.filename)}.pdf`,
    contentBase64: pdf.output("datauristring").split(",")[1] || "",
    contentType: "application/pdf",
  };
}
