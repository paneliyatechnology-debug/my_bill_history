export interface InvoiceStep {
  number: number;
  title: string;
  description: string;
  richParts?: Array<{ text: string; bold?: boolean }>;
}

export interface CustomiseFeatureRow {
  id: string;
  title: string;
  paragraphs: string[];
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
  imagePosition: "left" | "right";
}

export interface AiBillingBenefit {
  id: string;
  title: string;
  description: string;
  iconSrc: string;
}

export interface InvoiceManagementItem {
  id: string;
  title: string;
  description: string;
}

export interface GstComplianceItem {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
  imagePosition: "left" | "right";
}

export interface InvoiceTypeCard {
  id: string;
  title: string;
  description: string;
  iconSrc: string;
}

export interface PowerfulFeatureCard {
  id: string;
  title: string;
  description: string;
  icon: "invoice" | "reports" | "customers" | "payments" | "backup" | "anywhere";
}

export const POWERFUL_FEATURES: PowerfulFeatureCard[] = [
  {
    id: "gst-non-gst-invoices",
    title: "GST & Non-GST Invoices",
    description: "Generate invoices in just a few clicks.",
    icon: "invoice",
  },
  {
    id: "sales-reports",
    title: "Sales Reports",
    description: "Track sales, taxes and profits easily.",
    icon: "reports",
  },
  {
    id: "customer-management",
    title: "Customer Management",
    description: "Manage party ledgers and balances.",
    icon: "customers",
  },
  {
    id: "payment-tracking",
    title: "Payment Tracking",
    description: "Record & track paid and pending bills.",
    icon: "payments",
  },
  {
    id: "data-backup",
    title: "Data Backup",
    description: "Automatic secure cloud backups.",
    icon: "backup",
  },
  {
    id: "access-anywhere",
    title: "Access Anywhere",
    description: "Use smoothly on web, PC & mobile.",
    icon: "anywhere",
  },
];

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

export const CUSTOMISE_ROWS: CustomiseFeatureRow[] = [
  {
    id: "invoice-settings",
    title: "Invoice Settings",
    paragraphs: [
      "Set invoice prefixes and numbering, show or hide fields such as PO Number, E-Way Bill Number and Vehicle Number, or add custom invoice fields.",
    ],
    imageSrc: "/images/solution/customise-invoice-settings.webp",
    imageAlt: "Quick Settings modal showing Invoice Settings and custom field toggles",
    width: 603,
    height: 350,
    imagePosition: "right",
  },
  {
    id: "custom-customer-fields",
    title: "Custom Customer Fields",
    paragraphs: [
      "Create custom party fields to capture additional customer information and include it in your billing workflow.",
    ],
    imageSrc: "/images/solution/customise-customer-fields.webp",
    imageAlt: "Configure Customer Fields modal in MyOwnBillBook Quick Settings",
    width: 664,
    height: 350,
    imagePosition: "left",
  },
  {
    id: "personalise-item-table",
    title: "Personalise the Item Table",
    paragraphs: [
      "Choose which columns appear in your invoice, add custom item fields, display item images and access Price History while billing.",
    ],
    imageSrc: "/images/solution/customise-item-table.webp",
    imageAlt: "Custom fields configuration panel for personalising invoice item tables",
    width: 667,
    height: 350,
    imagePosition: "right",
  },
  {
    id: "business-branding",
    title: "Add Your Business Branding",
    paragraphs: [
      "Personalise invoices with your business logo, colours, fonts, signature, bank details, payment QR code and terms and conditions.",
    ],
    imageSrc: "/images/solution/customise-branding.webp",
    imageAlt: "Invoice Branding dashboard with logo, colours, fonts, and signature options",
    width: 664,
    height: 303,
    imagePosition: "left",
  },
  {
    id: "invoice-themes",
    title: "Choose Invoice Themes and Layouts",
    paragraphs: [
      "Select from ready-made invoice themes, including GST, regular, compact, business and festive designs, based on how you want your bills to look.",
    ],
    imageSrc: "/images/solution/customise-themes-gallery.webp",
    imageAlt: "Gallery of GST, regular, compact, business, and festive invoice themes",
    width: 704,
    height: 236,
    imagePosition: "right",
  },
  {
    id: "ai-themes",
    title: "Design Invoice Themes with AI",
    paragraphs: [
      "Use MyOwnBillBook’s AI-powered Custom Theme editor to describe your preferred design, start with preset suggestions or upload a reference image to customise your invoice layout.",
      "Explore all available design options through Invoice Customization in MyOwnBillBook.",
    ],
    imageSrc: "/images/solution/customise-ai-themes.webp",
    imageAlt: "MyOwnBillBook live invoice preview and AI theme customization workspace",
    width: 664,
    height: 410,
    imagePosition: "left",
  },
];

export const AI_BILLING_BENEFITS: AiBillingBenefit[] = [
  {
    id: "auto-data-extraction",
    title: "Auto Data Extraction",
    description: "Let AI read your bills and fill details instantly.",
    iconSrc: "/images/solution/icons/ai-extract.svg",
  },
  {
    id: "save-time",
    title: "Save Time",
    description: "No more manual data entry.",
    iconSrc: "/images/solution/icons/ai-save-time.svg",
  },
  {
    id: "reduce-errors",
    title: "Reduce Errors",
    description: "Get accurate data every time.",
    iconSrc: "/images/solution/icons/ai-reduce-errors.svg",
  },
  {
    id: "focus-on-growth",
    title: "Focus on Growth",
    description: "Spend more time on what matters.",
    iconSrc: "/images/solution/icons/ai-growth.svg",
  },
];

export const INVOICE_MANAGEMENT_TOP_CARDS: InvoiceManagementItem[] = [
  {
    id: "print-invoices",
    title: "Print Your Invoices",
    description:
      "Print customer bills in regular or thermal formats based on your business requirements. Explore the thermal printing options in MyOwnBillBook.",
  },
  {
    id: "download-share",
    title: "Download and Share Invoices",
    description:
      "Download invoices as PDFs or share them with customers through supported channels such as WhatsApp and email.",
  },
];

export const INVOICE_MANAGEMENT_FULL_CARDS: InvoiceManagementItem[] = [
  {
    id: "edit-cancel",
    title: "Edit or Cancel Invoices",
    description:
      "Access saved invoices to review or make changes where supported. If a bill needs to be cancelled, use invoice cancellation while keeping the record available for reference.",
  },
  {
    id: "record-payments",
    title: "Record and Track Payments",
    description:
      "Record full or partial payments, check outstanding balances and manage collections using online payments and cash and bank records.",
  },
  {
    id: "payment-reminders",
    title: "Send Payment Reminders",
    description:
      "Keep track of unpaid invoices and follow up with customers using payment reminders. Set up supported SMS reminders around invoice due dates or initiate payment follow-ups through WhatsApp. You can also use MyOwnBillBook’s smart AI reminder feature to do this for you.",
  },
];

export const GST_COMPLIANCE_ITEMS: GstComplianceItem[] = [
  {
    id: "generate-einvoices",
    title: "Generate e-Invoices from Sales Invoices",
    description:
      "For eligible transactions, generate an e-Invoice directly from your sales invoice using the existing customer, item and tax details. Learn more about e-Invoicing in MyOwnBillBook.",
    imageSrc: "/images/solution/gst-einvoice-approval.webp",
    imageAlt: "Approved GST e-Invoice generation illustration",
    width: 271,
    height: 148,
    imagePosition: "right",
  },
  {
    id: "create-eway-bills",
    title: "Create e-Way Bills Using Invoice Details",
    description:
      "Use the details from an existing invoice to create an e-Way Bill when required. Add the necessary transport information and generate the document through the e-Way Bill feature.",
    imageSrc: "/images/solution/gst-eway-bill.webp",
    imageAlt: "e-Way Bill logistics and transport delivery illustration",
    width: 350,
    height: 169,
    imagePosition: "left",
  },
  {
    id: "access-gst-reports",
    title: "Access GST Reports from Recorded Sales",
    description:
      "Every GST sales invoice contributes to your relevant GST reports, so you can review taxable sales, tax amounts and transaction details without preparing separate records. Explore GST reports in MyOwnBillBook.",
    imageSrc: "/images/solution/gst-reports-download.webp",
    imageAlt: "GST reports analytics dashboard download illustration",
    width: 258,
    height: 156,
    imagePosition: "right",
  },
  {
    id: "stay-compliant",
    title: "Stay Compliant With Ease",
    description:
      "Keep customer GSTINs, HSN tax summaries, and GSTR-ready sales registers organised automatically so your business stays audit-ready and compliant effortlessly.",
    imageSrc: "/images/solution/gst-compliance-checklist.webp",
    imageAlt: "Verified GST compliance checklist illustration",
    width: 240,
    height: 160,
    imagePosition: "left",
  },
];

export const INVOICE_TYPE_CARDS: InvoiceTypeCard[] = [
  {
    id: "sales-invoice",
    title: "Sales Invoice",
    description:
      "Create the final customer bill for a sale with item, tax, discount and payment details.",
    iconSrc: "/images/solution/icons/invoice-type-sales.svg",
  },
  {
    id: "proforma-invoice",
    title: "Proforma Invoice",
    description:
      "Share quotations and proforma bills with item, tax and pricing breakdowns before final billing.",
    iconSrc: "/images/solution/icons/invoice-type-proforma.svg",
  },
  {
    id: "purchase-invoice",
    title: "Purchase Invoice",
    description:
      "Record supplier purchase bills with GST, HSN codes and automatic inventory updates in one click.",
    iconSrc: "/images/solution/icons/invoice-type-purchase.svg",
  },
];
