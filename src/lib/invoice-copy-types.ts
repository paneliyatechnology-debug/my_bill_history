export type InvoiceCopyType =
  | "ORIGINAL"
  | "DUPLICATE"
  | "TRIPLICATE"
  | "QUADRUPLICATE"
  | "EXTRA_COPY"
  | "NOT_APPLICABLE";

export interface InvoiceCopyOption {
  value: InvoiceCopyType;
  label: string;
  printLabel: string;
}

export const DEFAULT_INVOICE_COPY_TYPE: InvoiceCopyType = "ORIGINAL";

export const INVOICE_COPY_OPTIONS: InvoiceCopyOption[] = [
  {
    value: "ORIGINAL",
    label: "Original for Recipient",
    printLabel: "ORIGINAL FOR RECIPIENT",
  },
  {
    value: "DUPLICATE",
    label: "Duplicate for Transporter",
    printLabel: "DUPLICATE FOR TRANSPORTER",
  },
  {
    value: "TRIPLICATE",
    label: "Triplicate for Supplier",
    printLabel: "TRIPLICATE FOR SUPPLIER",
  },
  {
    value: "QUADRUPLICATE",
    label: "Quadruplicate",
    printLabel: "QUADRUPLICATE",
  },
  {
    value: "EXTRA_COPY",
    label: "Extra Copy",
    printLabel: "EXTRA COPY",
  },
  {
    value: "NOT_APPLICABLE",
    label: "Not Applicable",
    printLabel: "",
  },
];

export function resolveInvoiceCopyLabel(copyType?: string | null): string {
  if (!copyType) return "ORIGINAL FOR RECIPIENT";
  const found = INVOICE_COPY_OPTIONS.find((opt) => opt.value === copyType);
  return found ? found.printLabel : copyType.toUpperCase();
}
