import { SeoLandingConfig } from "@/components/website/seo-landing-page";

function buildJsonLd(
  slug: string,
  title: string,
  description: string,
  breadcrumbLabel: string,
  applicationCategory = "BusinessApplication",
) {
  const url = `https://myownbillbook.com/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": "https://myownbillbook.com/#website" },
        inLanguage: "en-IN",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://myownbillbook.com/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: breadcrumbLabel,
            item: url,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${url}#software`,
        name: `MyOwnBillBook — ${breadcrumbLabel}`,
        applicationCategory,
        operatingSystem: "Web, Windows, Android, iOS",
        url,
        description,
        publisher: { "@id": "https://myownbillbook.com/#organization" },
      },
    ],
  };
}

export const SEO_LANDING_PAGES: Record<string, SeoLandingConfig> = {
  "gst-billing-software": {
    slug: "gst-billing-software",
    breadcrumbLabel: "GST Billing Software",
    badge: "Statutory Indian GST",
    h1: "GST Billing Software in India for Fast, Compliant Invoicing",
    subtitle:
      "Create B2B, B2C, and SEZ GST tax invoices with automatic CGST, SGST, and IGST splits, HSN/SAC summaries, e-Invoicing, e-Way Bills, and GSTR-1 / GSTR-3B / GSTR-2B reports.",
    directAnswerTitle: "What makes MyOwnBillBook ideal for Indian GST billing?",
    directAnswer:
      "MyOwnBillBook automatically determines intra-state (CGST + SGST) vs. inter-state (IGST) tax from your company state and customer GSTIN/place of supply, generates HSN-wise tax summaries, and prepares GSTR-1, GSTR-3B, and GSTR-2B reconciliation registers in real time.",
    screenshot: {
      src: "/themes/invoices-current.png",
      alt: "MyOwnBillBook GST Billing Software Invoice Screen",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Automatic CGST, SGST & IGST calculation",
      "B2B, B2C, SEZ & Reverse Charge invoices",
      "1-Click e-Invoice IRN & e-Way Bill",
      "GSTR-1, GSTR-3B & GSTR-2B reports",
    ],
    capabilitiesHeading: "Key GST Billing Capabilities",
    capabilities: [
      {
        title: "GSTIN Verification & Autofill",
        description:
          "Verify 15-digit customer and supplier GSTINs with state code detection and address autofill to prevent filing mismatches.",
      },
      {
        title: "HSN/SAC Tax Slab Mapping",
        description:
          "Map HSN and SAC codes to products and services with support for 0%, 5%, 12%, 18%, and 28% GST slabs and cess.",
      },
      {
        title: "Credit & Debit Notes",
        description:
          "Issue GST-compliant sales returns (credit notes) and purchase returns (debit notes) linked to original invoices.",
      },
    ],
    faqs: [
      {
        q: "Does MyOwnBillBook calculate CGST, SGST, and IGST automatically?",
        a: "Yes. Based on your business state and the customer's Place of Supply, MyOwnBillBook automatically splits tax into CGST + SGST for intra-state sales or IGST for inter-state sales.",
      },
      {
        q: "Can I generate GSTR-1 and GSTR-3B reports?",
        a: "Yes. All issued tax invoices, credit notes, and purchase bills flow into GSTR-1, GSTR-3B, and GSTR-2B reconciliation reports.",
      },
    ],
    relatedLinks: [
      { href: "/gst-calculator", label: "Free GST Calculator" },
      { href: "/invoice-generator", label: "GST Invoice Generator" },
      { href: "/accounting-software", label: "Accounting Software" },
      { href: "/features", label: "All Features" },
    ],
    jsonLd: buildJsonLd(
      "gst-billing-software",
      "GST Billing Software in India | MyOwnBillBook",
      "Indian GST billing software for B2B & B2C invoices, CGST/SGST/IGST splits, e-Invoicing, e-Way Bills, and GSTR reports.",
      "GST Billing Software",
    ),
  },

  "invoice-generator": {
    slug: "invoice-generator",
    breadcrumbLabel: "GST Invoice Generator",
    badge: "Professional Invoices",
    h1: "GST Invoice Generator – Create & Print Tax Invoices in Seconds",
    subtitle:
      "Design professional A4, A5, and thermal GST invoices with your business logo, UPI payment QR code, authorized signature, and instant WhatsApp/PDF sharing.",
    directAnswerTitle: "How does the MyOwnBillBook invoice generator work?",
    directAnswer:
      "Select a customer, add items from your catalog (with auto-filled HSN, rate, and GST%), and MyOwnBillBook calculates line totals, round-off, and tax splits instantly—ready to print on A4 laser or 58mm/80mm thermal printers or share as a PDF.",
    screenshot: {
      src: "/themes/invoices-current.png",
      alt: "MyOwnBillBook GST Invoice Generator",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "A4, A5 & 58mm/80mm thermal formats",
      "Dynamic UPI QR code on invoices",
      "English & Gujarati invoice support",
      "Convert quotations & challans to invoices",
    ],
    capabilitiesHeading: "Invoice Generator Features",
    capabilities: [
      {
        title: "Custom Invoice Themes",
        description:
          "Choose clean professional invoice layouts with customizable columns, bank details, terms, and digital signature.",
      },
      {
        title: "Tax Inclusive & Exclusive Pricing",
        description:
          "Switch seamlessly between tax-exclusive and MRP/tax-inclusive rates with accurate reverse tax extraction.",
      },
      {
        title: "Instant WhatsApp & Email Sharing",
        description:
          "Send formatted PDF tax invoices and payment reminders directly to customers via WhatsApp or email.",
      },
    ],
    faqs: [
      {
        q: "Can I create both GST and non-GST bills?",
        a: "Yes. You can generate GST Tax Invoices, Bills of Supply, Proforma Invoices, and non-GST estimates from the same workspace.",
      },
      {
        q: "Does it support Gujarati language invoices?",
        a: "Yes. MyOwnBillBook supports bilingual English and Gujarati item names, party names, and invoice labels.",
      },
    ],
    relatedLinks: [
      { href: "/gst-calculator", label: "GST Calculator" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/quotation-software", label: "Quotation Software" },
      { href: "/delivery-challan", label: "Delivery Challan" },
    ],
    jsonLd: buildJsonLd(
      "invoice-generator",
      "GST Invoice Generator Online | MyOwnBillBook",
      "Create and print GST tax invoices, A4/thermal bills, and UPI QR invoices in English and Gujarati.",
      "GST Invoice Generator",
    ),
  },

  "inventory-management-software": {
    slug: "inventory-management-software",
    breadcrumbLabel: "Inventory Management Software",
    badge: "Multi-Godown Stock",
    h1: "Inventory Management Software with Multi-Godown & Batch Tracking",
    subtitle:
      "Track real-time stock across retail shops, central godowns, and vans with FIFO/weighted average valuation, batch expiry alerts, and low-stock reorder warnings.",
    directAnswerTitle: "How does MyOwnBillBook manage multi-godown inventory?",
    directAnswer:
      "Every sales invoice, purchase bill, return, and stock transfer updates item quantities per warehouse in real time, giving you accurate closing stock valuation, batch/expiry visibility, and low-stock alerts.",
    screenshot: {
      src: "/themes/inventory-current.png",
      alt: "MyOwnBillBook Multi-Godown Inventory Screen",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Real-time multi-godown stock levels",
      "Batch number & expiry date tracking",
      "FIFO & Weighted Average valuation",
      "Barcode & SKU catalog management",
    ],
    capabilitiesHeading: "Inventory Control Capabilities",
    capabilities: [
      {
        title: "Warehouse & Godown Transfers",
        description:
          "Move stock between godowns and retail counters with traceable stock transfer vouchers and delivery challans.",
      },
      {
        title: "Bill of Materials & Manufacturing",
        description:
          "Convert raw materials into finished goods using Bills of Materials (BOM) and production orders.",
      },
      {
        title: "Stock Reconciliation & Audit",
        description:
          "Perform physical stock counts and record stock adjustment journals with full audit trail.",
      },
    ],
    faqs: [
      {
        q: "Can I track stock separately for multiple godowns?",
        a: "Yes. You can configure multiple warehouses/godowns and view item-wise stock per location.",
      },
      {
        q: "Does it support batch and expiry dates?",
        a: "Yes. Batch numbers, manufacturing dates, and expiry dates can be tracked for FMCG, pharma, and perishable goods.",
      },
    ],
    relatedLinks: [
      { href: "/pos-billing-software", label: "POS Billing Software" },
      { href: "/wholesale-billing-software", label: "Wholesale Billing Software" },
      { href: "/delivery-challan", label: "Delivery Challan" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "inventory-management-software",
      "Inventory Management Software India | MyOwnBillBook",
      "Multi-godown inventory management software with batch/expiry tracking, barcode SKUs, stock transfers, and valuation reports.",
      "Inventory Management Software",
    ),
  },

  "pos-billing-software": {
    slug: "pos-billing-software",
    breadcrumbLabel: "POS Billing Software",
    badge: "Fast Counter Checkout",
    h1: "POS Billing Software for Retail Counters & Supermarkets",
    subtitle:
      "Speed up counter checkout with barcode scanning, keyboard shortcuts, split Cash/UPI/Card payments, and instant 58mm/80mm thermal receipt printing.",
    directAnswerTitle: "Why use MyOwnBillBook POS for counter billing?",
    directAnswer:
      "MyOwnBillBook's POS counter is built for high-speed retail billing: scan barcodes, adjust quantities with keyboard shortcuts, accept split Cash + UPI tenders, and print thermal receipts while automatically deducting godown stock.",
    screenshot: {
      src: "/themes/dashboard-current.png",
      alt: "MyOwnBillBook POS & Billing Dashboard",
      aspectClass: "aspect-[1024/610]",
    },
    highlights: [
      "USB & wireless barcode scanner ready",
      "58mm & 80mm thermal roll printing",
      "Split Cash, UPI & Card tenders",
      "Automatic stock deduction per sale",
    ],
    capabilitiesHeading: "POS Counter Capabilities",
    capabilities: [
      {
        title: "Fast Item Search & Barcodes",
        description:
          "Scan product barcodes or search by item name/SKU in milliseconds to keep customer queues moving.",
      },
      {
        title: "Thermal Receipt & UPI QR",
        description:
          "Print crisp 2-inch or 3-inch thermal receipts complete with GST breakup and scannable UPI QR codes.",
      },
      {
        title: "Shift & Daily Cash Summary",
        description:
          "Reconcile daily counter cash, UPI, and card collections directly with your Rojmel daybook.",
      },
    ],
    faqs: [
      {
        q: "Does the POS work with standard thermal printers?",
        a: "Yes. MyOwnBillBook supports standard 58mm (2-inch) and 80mm (3-inch) thermal receipt printers as well as A4/A5 laser printers.",
      },
      {
        q: "Can I accept split payments like Cash + UPI?",
        a: "Yes. You can record split tender payments across Cash, UPI, Bank, and Card in a single checkout.",
      },
    ],
    relatedLinks: [
      { href: "/retail-billing-software", label: "Retail Billing Software" },
      { href: "/inventory-management-software", label: "Inventory Software" },
      { href: "/invoice-generator", label: "Invoice Generator" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "pos-billing-software",
      "POS Billing Software for Retail | MyOwnBillBook",
      "Fast barcode POS billing software with 58mm/80mm thermal printing, split UPI/cash payments, and live stock sync.",
      "POS Billing Software",
    ),
  },

  "accounting-software": {
    slug: "accounting-software",
    breadcrumbLabel: "Accounting Software",
    badge: "Double-Entry Bookkeeping",
    h1: "Accounting Software for Indian Businesses – Ledgers, Rojmel & Balance Sheet",
    subtitle:
      "Automate double-entry bookkeeping with every invoice, purchase, receipt, and expense. View real-time Party Khatas, Rojmel (Daybook), Trial Balance, P&L, and Balance Sheet.",
    directAnswerTitle: "How does MyOwnBillBook automate business accounting?",
    directAnswer:
      "Every sales invoice, purchase bill, payment-in, payment-out, and expense voucher automatically posts balanced double-entry journal lines—keeping your Party Ledgers, Cash & Bank Books, Trial Balance, Profit & Loss, and Balance Sheet accurate in real time.",
    screenshot: {
      src: "/themes/accounting-current.png",
      alt: "MyOwnBillBook Accounting & Financial Statements",
      aspectClass: "aspect-[1024/611]",
    },
    highlights: [
      "Automated double-entry journal posting",
      "Rojmel (Daybook) & Cash/Bank books",
      "Party Khata & ageing receivables",
      "Live Trial Balance, P&L & Balance Sheet",
    ],
    capabilitiesHeading: "Accounting & Financial Reporting",
    capabilities: [
      {
        title: "Customer & Supplier Khatas",
        description:
          "Track running balances, bill-by-bill settlements, credit limits, and credit days with WhatsApp payment reminders.",
      },
      {
        title: "Bank Reconciliation",
        description:
          "Reconcile bank ledger entries against statements to track cleared and uncleared transactions accurately.",
      },
      {
        title: "Financial Year & Audit Trail",
        description:
          "Manage financial year books with user role permissions and immutable activity logs for every voucher.",
      },
    ],
    faqs: [
      {
        q: "Do I need accounting knowledge to use MyOwnBillBook?",
        a: "No. Simply create invoices, record purchases, or enter payments—the double-entry journal postings, ledgers, and financial statements update automatically.",
      },
      {
        q: "Can I export ledgers and reports?",
        a: "Yes. Party statements, Daybook (Rojmel), Trial Balance, P&L, and Balance Sheet can be viewed, printed, or exported.",
      },
    ],
    relatedLinks: [
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/billing-software-for-small-business", label: "Small Business Billing" },
      { href: "/gst-calculator", label: "GST Calculator" },
      { href: "/features", label: "All Features" },
    ],
    jsonLd: buildJsonLd(
      "accounting-software",
      "Accounting Software for Small Business | MyOwnBillBook",
      "Double-entry accounting software with automated ledgers, Rojmel daybook, bank reconciliation, P&L, and Balance Sheet.",
      "Accounting Software",
    ),
  },

  "retail-billing-software": {
    slug: "retail-billing-software",
    breadcrumbLabel: "Retail Billing Software",
    badge: "Retail & Kirana",
    h1: "Retail Billing Software for Shops, Supermarkets & Showrooms",
    subtitle:
      "Bill walk-in customers faster with barcode POS checkout, thermal receipts, customer khata tracking, and instant stock alerts.",
    directAnswerTitle: "Built for fast-moving Indian retail stores",
    directAnswer:
      "MyOwnBillBook combines a barcode-ready POS counter, multi-unit pricing (PCS/BOX/KG), thermal receipt printing, and customer credit khata management so retail shopkeepers can handle rush hours effortlessly.",
    highlights: [
      "Fast barcode & SKU counter billing",
      "Customer credit khata & reminders",
      "Low-stock & expiry alerts",
      "English & Gujarati shop interface",
    ],
    capabilitiesHeading: "Designed for Retail Businesses",
    capabilities: [
      {
        title: "MRP & Discount Billing",
        description:
          "Configure retail prices, MRP, and item-level discounts with automatic GST calculation.",
      },
      {
        title: "Walk-in & Khata Customers",
        description:
          "Bill cash/UPI walk-in buyers in one click or maintain credit balances for regular neighbourhood customers.",
      },
      {
        title: "AI Purchase Bill Scanner",
        description:
          "Upload supplier bill photos to digitize purchase items and update retail stock faster.",
      },
    ],
    faqs: [
      {
        q: "Is MyOwnBillBook suitable for kirana, electronics, and garment shops?",
        a: "Yes. It supports barcodes, batch/expiry tracking, multi-unit conversions, and fast thermal/A4 billing for all retail formats.",
      },
    ],
    relatedLinks: [
      { href: "/pos-billing-software", label: "POS Billing Software" },
      { href: "/inventory-management-software", label: "Inventory Software" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "retail-billing-software",
      "Retail Billing Software India | MyOwnBillBook",
      "Retail billing software for shops and supermarkets with barcode POS, thermal receipts, khata management, and GST compliance.",
      "Retail Billing Software",
    ),
  },

  "wholesale-billing-software": {
    slug: "wholesale-billing-software",
    breadcrumbLabel: "Wholesale Billing Software",
    badge: "Wholesale & Distribution",
    h1: "Wholesale Billing Software with Party Rates, Credit Limits & e-Way Bills",
    subtitle:
      "Manage bulk B2B invoicing, party-specific pricing, credit limits and due dates, multi-godown stock transfers, and e-Way Bill generation.",
    directAnswerTitle: "How MyOwnBillBook supports wholesale & B2B traders",
    directAnswer:
      "Wholesalers can enforce party credit limits and credit days (auto-calculating invoice due dates), remember party-wise item rates, issue delivery challans, and generate B2B GST invoices with e-Way Bills and e-Invoices.",
    highlights: [
      "Party credit limits & auto due dates",
      "Party-wise item rate & discount memory",
      "B2B GST, e-Way Bill & e-Invoice",
      "Multi-godown & delivery challans",
    ],
    capabilitiesHeading: "Wholesale & B2B Capabilities",
    capabilities: [
      {
        title: "Credit Period & Limit Controls",
        description:
          "Set credit limits and credit days per party so every invoice and purchase bill calculates due dates automatically.",
      },
      {
        title: "Bulk Orders & Challans",
        description:
          "Create purchase orders, sales quotations, and delivery challans and convert them into tax invoices.",
      },
      {
        title: "Receivables Ageing & Follow-ups",
        description:
          "Monitor overdue B2B bills and share ledger statements or payment links via WhatsApp.",
      },
    ],
    faqs: [
      {
        q: "Can I set different prices for different wholesale buyers?",
        a: "Yes. MyOwnBillBook remembers party-specific item prices and discounts automatically on future invoices.",
      },
    ],
    relatedLinks: [
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/delivery-challan", label: "Delivery Challan" },
      { href: "/quotation-software", label: "Quotation Software" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "wholesale-billing-software",
      "Wholesale Billing Software India | MyOwnBillBook",
      "Wholesale B2B billing software with party-wise pricing, credit limits, delivery challans, e-Way Bills, and multi-godown stock.",
      "Wholesale Billing Software",
    ),
  },

  "billing-software-for-small-business": {
    slug: "billing-software-for-small-business",
    breadcrumbLabel: "Billing Software for Small Business",
    badge: "Built for Indian SMEs",
    h1: "Billing Software for Small Business in India – Simple, Fast & GST Ready",
    subtitle:
      "Run your entire small business from one cloud workspace: GST invoicing, expense tracking, supplier bills, inventory, and profit & loss reports.",
    directAnswerTitle: "Why small businesses choose MyOwnBillBook",
    directAnswer:
      "Designed for Indian SMEs, traders, and service providers, MyOwnBillBook removes accounting complexity—let your team create GST invoices, track cash/bank balances, and view business profits in English or Gujarati from web or mobile.",
    highlights: [
      "2-minute business setup",
      "Invoicing, purchases & expenses",
      "Bilingual English & Gujarati UI",
      "Role-based staff access & audit logs",
    ],
    capabilitiesHeading: "Everything a Small Business Needs",
    capabilities: [
      {
        title: "Sales, Purchases & Expenses",
        description:
          "Record sales invoices, supplier purchase bills, and daily business expenses in one unified ledger.",
      },
      {
        title: "Data Import from Excel / CSV",
        description:
          "Migrate parties, items, opening balances, and HSN masters quickly using Excel/CSV import templates.",
      },
      {
        title: "30-Day Free Trial",
        description:
          "Test billing, inventory, and reporting with your real business workflow before choosing a plan.",
      },
    ],
    faqs: [
      {
        q: "Can my staff use MyOwnBillBook with restricted permissions?",
        a: "Yes. You can invite staff users with role-based permissions and branch assignments.",
      },
    ],
    relatedLinks: [
      { href: "/accounting-software", label: "Accounting Software" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/gst-calculator", label: "GST Calculator" },
      { href: "/features", label: "All Features" },
    ],
    jsonLd: buildJsonLd(
      "billing-software-for-small-business",
      "Billing Software for Small Business India | MyOwnBillBook",
      "Simple GST billing, inventory, expense, and accounting software built for Indian small businesses in English & Gujarati.",
      "Billing Software for Small Business",
    ),
  },

  "quotation-software": {
    slug: "quotation-software",
    breadcrumbLabel: "Quotation Software",
    badge: "Estimates & Quotes",
    h1: "Quotation & Estimate Software – Send Quotes and Convert to GST Invoices",
    subtitle:
      "Create professional business quotations and proforma invoices with validity dates, itemized GST taxes, and one-click conversion to final tax invoices.",
    directAnswerTitle: "How MyOwnBillBook simplifies quotations and estimates",
    directAnswer:
      "Prepare itemized quotations and proforma invoices with clear validity dates and tax breakdowns, share them as PDFs with clients, and convert approved quotes into GST sales invoices without re-entering any line items.",
    highlights: [
      "Quotations & Proforma Invoices",
      "Auto-calculated validity dates",
      "1-Click convert quote to tax invoice",
      "WhatsApp & PDF sharing",
    ],
    capabilitiesHeading: "Quotation Management Features",
    capabilities: [
      {
        title: "Clean Itemized Estimates",
        description:
          "Include HSN/SAC codes, discounts, freight charges, terms, and tax estimates cleanly.",
      },
      {
        title: "Zero Double Data Entry",
        description:
          "Convert approved quotations directly into sales invoices while keeping linked quote references.",
      },
      {
        title: "Proforma Invoices",
        description:
          "Issue proforma invoices for advance payments before final tax invoice generation.",
      },
    ],
    faqs: [
      {
        q: "Does creating a quotation affect my inventory or GST liability?",
        a: "No. Quotations and proforma invoices are non-posting documents until you convert them into a tax invoice.",
      },
    ],
    relatedLinks: [
      { href: "/invoice-generator", label: "GST Invoice Generator" },
      { href: "/delivery-challan", label: "Delivery Challan" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "quotation-software",
      "Quotation & Estimate Software | MyOwnBillBook",
      "Create GST quotations, estimates, and proforma invoices and convert them to tax invoices in one click.",
      "Quotation Software",
    ),
  },

  "delivery-challan": {
    slug: "delivery-challan",
    breadcrumbLabel: "Delivery Challan Software",
    badge: "Dispatch & Transfers",
    h1: "Delivery Challan Software – Track Dispatches & Convert to Invoices",
    subtitle:
      "Generate GST-compliant delivery challans for goods movement, job work, approval basis, and godown transfers—with transport details and invoice conversion.",
    directAnswerTitle: "When and how to use delivery challans in MyOwnBillBook",
    directAnswer:
      "Use MyOwnBillBook delivery challans to dispatch goods when the final invoice is issued later, for inter-godown transfers, or for job-work movement—recording vehicle numbers, transport mode, e-Way Bill references, and converting to invoices anytime.",
    highlights: [
      "Dispatch & job-work challans",
      "Vehicle, transport & e-Way Bill fields",
      "Warehouse stock tracking",
      "Convert challan to GST invoice",
    ],
    capabilitiesHeading: "Delivery Challan Capabilities",
    capabilities: [
      {
        title: "Transport & Logistics Details",
        description:
          "Capture vehicle number, transport mode, dispatch date, and e-Way Bill number on every challan.",
      },
      {
        title: "Accurate Stock Movement",
        description:
          "Track dispatched goods from specific warehouses and avoid duplicate stock deductions on invoice conversion.",
      },
      {
        title: "Print & PDF Dispatch Slips",
        description:
          "Print clean delivery challan slips for drivers, gate passes, and customer sign-off.",
      },
    ],
    faqs: [
      {
        q: "Can I convert a delivery challan into a sales invoice?",
        a: "Yes. Approved delivery challans can be converted into GST tax invoices with all item details carried forward.",
      },
    ],
    relatedLinks: [
      { href: "/inventory-management-software", label: "Inventory Software" },
      { href: "/wholesale-billing-software", label: "Wholesale Billing" },
      { href: "/invoice-generator", label: "Invoice Generator" },
      { href: "/gst-calculator", label: "GST Calculator" },
    ],
    jsonLd: buildJsonLd(
      "delivery-challan",
      "Delivery Challan Software India | MyOwnBillBook",
      "Create GST delivery challans for dispatches, job work, and godown transfers and convert them to invoices.",
      "Delivery Challan Software",
    ),
  },
};
