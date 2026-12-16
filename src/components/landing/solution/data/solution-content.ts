export interface InvoiceStep {
  number: number;
  title: string;
  description: string;
  richParts?: Array<{ text: string; bold?: boolean }>;
}

export const INVOICE_TOP_STEPS: InvoiceStep[] = [
  {
    number: 1,
    title: "Start a Sales Invoice",
    description: "Open Create Sales Invoice to create a GST or non-GST bill.",
  },
  {
    number: 2,
    title: "Add Customer Details",
    description:
      "Select an existing customer or add a new one with GSTIN and other details, if required.",
  },
  {
    number: 3,
    title: "Enter Invoice Details",
    description:
      "Set the invoice number, date, due date and optional fields such as PO or Vehicle Number.",
  },
  {
    number: 4,
    title: "Add Products or Services",
    description:
      "Select items or scan barcodes. Enter quantity, price, HSN, discounts and tax details. You can also use saved party-wise item prices to bill different customers at their applicable rates.",
  },
];

export const INVOICE_BOTTOM_STEPS: InvoiceStep[] = [
  {
    number: 5,
    title: "Apply GST and Discounts",
    description:
      "Review calculated GST, apply item-wise or invoice-level discounts, and add extra charges if needed. You can also offer discounts on MRP and use Auto Round Off to adjust the final bill amount.",
  },
  {
    number: 6,
    title: "Edit or Cancel Invoices",
    description:
      "Search and access previously created invoices to review details, make changes where supported, or print and share them again. If a bill needs to be cancelled, use invoice cancellation while keeping its record available for reference.",
  },
  {
    number: 7,
    title: "Add Other Bill Details",
    description:
      "Include notes, terms and conditions, bank details, payment QR code and signature.",
  },
  {
    number: 8,
    title: "Record Payment",
    description:
      "Choose the payment mode, enter the amount received or use Split Payment for multiple payment modes.",
  },
  {
    number: 9,
    title: "Preview and Save",
    description:
      "Review the invoice in Preview Mode, make changes if needed, and select Save or Save & New.",
    richParts: [
      { text: "Review the invoice in " },
      { text: "Preview Mode", bold: true },
      { text: ", make changes if needed, and select " },
      { text: "Save", bold: true },
      { text: " or " },
      { text: "Save & New", bold: true },
      { text: "." },
    ],
  },
];
