import { SeoLandingConfig } from "@/components/website/seo-landing-page";

function buildJsonLd(
  slug: string,
  title: string,
  description: string,
  breadcrumbLabel: string,
  applicationCategory = "BusinessApplication",
) {
  const url = `https://www.myownbillbook.com/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": "https://www.myownbillbook.com/#website" },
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
            item: "https://www.myownbillbook.com/",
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
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: "https://www.myownbillbook.com/#pricing",
        },
        publisher: { "@id": "https://www.myownbillbook.com/#organization" },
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
      src: "/themes/invoices-current.webp",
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
      src: "/themes/invoices-current.webp",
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
      src: "/themes/inventory-current.webp",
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
      src: "/themes/dashboard-current.webp",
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
      src: "/themes/accounting-current.webp",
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

  "free-billing-software": {
    slug: "free-billing-software",
    breadcrumbLabel: "Free Billing Software",
    badge: "Free Trial & Starter",
    h1: "Free Billing Software for Small Businesses & Shops in India",
    subtitle:
      "Start creating GST and non-GST bills, managing customer balances, and sharing PDF invoices on WhatsApp without upfront setup fees.",
    directAnswerTitle: "What can you do with MyOwnBillBook Free Billing Software?",
    directAnswer:
      "MyOwnBillBook lets Indian retailers, freelancers, and growing businesses start billing immediately with GST-ready invoice templates, UPI QR payment links, party khata tracking, and multi-device cloud access—plus free public tools like our GST Calculator and Invoice Generator.",
    screenshot: {
      src: "/themes/dashboard-current.webp",
      alt: "MyOwnBillBook Free Billing Software Dashboard",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "GST & non-GST invoice templates",
      "WhatsApp PDF & UPI QR sharing",
      "Party ledger & payment reminders",
      "English & Gujarati billing UI",
    ],
    capabilitiesHeading: "Everything You Need to Start Billing",
    capabilities: [
      {
        title: "Zero-Friction Invoice Creation",
        description:
          "Create professional A4, A5, or thermal invoices in seconds with automatic tax calculation and item-level discounts.",
      },
      {
        title: "Instant Payment Links",
        description:
          "Print dynamic UPI QR codes directly on your bills so customers can scan and pay at the counter or from home.",
      },
      {
        title: "Built-In Khata & Stock Tracking",
        description:
          "Every bill automatically updates customer receivables and reduces item stock without manual spreadsheet entry.",
      },
    ],
    faqs: [
      {
        q: "Can I use MyOwnBillBook billing tools without creating an account?",
        a: "Yes. Our public GST Calculator, Invoice Generator, Profit Calculator, and Inventory Calculator work directly in your browser without mandatory registration.",
      },
      {
        q: "Does it support both GST and non-GST bills?",
        a: "Yes. You can issue full GST tax invoices with HSN codes as well as simple non-GST estimates and cash memos.",
      },
    ],
    relatedLinks: [
      { href: "/invoice-generator", label: "Free Invoice Generator" },
      { href: "/gst-calculator", label: "Free GST Calculator" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/online-billing-software", label: "Online Billing Software" },
    ],
    jsonLd: buildJsonLd(
      "free-billing-software",
      "Free Billing Software for Small Business India | MyOwnBillBook",
      "Create GST and non-GST bills, track party balances, and share PDF invoices on WhatsApp with MyOwnBillBook.",
      "Free Billing Software",
    ),
  },

  "online-billing-software": {
    slug: "online-billing-software",
    breadcrumbLabel: "Online Billing Software",
    badge: "Cloud Billing",
    h1: "Online Billing Software – Bill From Desktop, Mobile & POS",
    subtitle:
      "Access your invoices, stock levels, and financial reports from anywhere with real-time cloud synchronization and role-based team permissions.",
    directAnswerTitle: "Why switch to cloud-based online billing software?",
    directAnswer:
      "Unlike desktop-only billing tools tied to a single PC, MyOwnBillBook online billing software syncs invoices, payments, and warehouse stock across your shop counter, office laptop, and mobile browser in real time.",
    screenshot: {
      src: "/themes/invoices-current.webp",
      alt: "MyOwnBillBook Online Cloud Billing Software",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Real-time multi-device cloud sync",
      "Role-based staff & CA access",
      "Automated cloud backups",
      "Works on Windows, Mac & mobile",
    ],
    capabilitiesHeading: "Cloud Billing Built for Growing Teams",
    capabilities: [
      {
        title: "Multi-User Staff Permissions",
        description:
          "Grant cashiers POS-only access, accountants ledger access, and owners full financial visibility with audit logs.",
      },
      {
        title: "Anywhere Invoice Sharing",
        description:
          "Generate and email or WhatsApp tax invoices from the field, warehouse, or office without waiting to return to a counter PC.",
      },
      {
        title: "Always Up-to-Date Tax Rules",
        description:
          "GST formats, HSN summaries, and e-Invoice schemas stay current automatically with zero manual software patches.",
      },
    ],
    faqs: [
      {
        q: "Can multiple staff members bill at the same time?",
        a: "Yes. Multiple users can create invoices, record payments, and check stock simultaneously with role-based permissions.",
      },
      {
        q: "Is my billing data backed up?",
        a: "Yes. All invoices, ledgers, and inventory records are stored securely in the cloud with automated backups.",
      },
    ],
    relatedLinks: [
      { href: "/online-invoicing-software", label: "Online Invoicing Software" },
      { href: "/pos-billing-software", label: "POS Billing Software" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/accounting-software", label: "Accounting Software" },
    ],
    jsonLd: buildJsonLd(
      "online-billing-software",
      "Online Billing Software India – Cloud GST Billing | MyOwnBillBook",
      "Cloud-based online billing software for Indian businesses with multi-user access, GST invoicing, and real-time sync.",
      "Online Billing Software",
    ),
  },

  "gst-invoice-generator": {
    slug: "gst-invoice-generator",
    breadcrumbLabel: "GST Invoice Generator",
    badge: "Free GST Tool",
    h1: "GST Invoice Generator – Create CGST, SGST & IGST Invoices Online",
    subtitle:
      "Build compliant Indian GST tax invoices with HSN/SAC codes, automatic intra-state or inter-state tax splits, and instant print or PDF export.",
    directAnswerTitle: "How to generate a compliant GST tax invoice online",
    directAnswer:
      "Enter your seller GSTIN, customer details, item HSN codes, quantities, and GST slab rates. The GST Invoice Generator automatically computes CGST + SGST (intra-state) or IGST (inter-state) and formats a clean, printable tax invoice.",
    screenshot: {
      src: "/themes/invoices-current.webp",
      alt: "MyOwnBillBook GST Invoice Generator Preview",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Automatic CGST / SGST / IGST split",
      "HSN/SAC & GSTIN fields included",
      "Instant print & PDF download",
      "No mandatory signup required",
    ],
    capabilitiesHeading: "GST Invoice Generator Capabilities",
    capabilities: [
      {
        title: "Statutory Tax Breakdown",
        description:
          "Supports 0%, 5%, 12%, 18%, and 28% GST slabs with accurate taxable value, tax split, and grand total rounding.",
      },
      {
        title: "B2B & B2C Ready Format",
        description:
          "Include seller and buyer GSTINs, state codes, invoice numbers, and itemized HSN/SAC codes.",
      },
      {
        title: "Upgrade to Full Automation",
        description:
          "Need e-Invoicing, e-Way Bills, and automatic GSTR-1 filing? Create a free MyOwnBillBook account anytime.",
      },
    ],
    faqs: [
      {
        q: "What details are mandatory on an Indian GST tax invoice?",
        a: "A valid GST invoice includes supplier name, address, GSTIN, consecutive invoice number, date, buyer details (and GSTIN for B2B), HSN/SAC code, taxable value, GST rate, CGST/SGST or IGST amounts, and total value.",
      },
      {
        q: "Can I print or save the generated GST invoice as PDF?",
        a: "Yes. Use the Print / Save PDF button in the tool below to export a clean, print-ready tax invoice directly from your browser.",
      },
    ],
    relatedLinks: [
      { href: "/gst-calculator", label: "GST Calculator" },
      { href: "/invoice-generator", label: "Invoice Generator" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
      { href: "/blog", label: "GST Guides & Blog" },
    ],
    jsonLd: buildJsonLd(
      "gst-invoice-generator",
      "GST Invoice Generator Online – Free Tax Invoice Maker | MyOwnBillBook",
      "Create and print Indian GST tax invoices online with automatic CGST, SGST, IGST calculation and HSN codes.",
      "GST Invoice Generator",
      "FinanceApplication",
    ),
  },

  "restaurant-billing-software": {
    slug: "restaurant-billing-software",
    breadcrumbLabel: "Restaurant Billing Software",
    badge: "POS & Food Service",
    h1: "Restaurant Billing Software – Fast POS, KOT & GST Counter Billing",
    subtitle:
      "Speed up dine-in, takeaway, and counter service with keyboard-driven POS billing, thermal receipt printing, menu item modifiers, and daily cash reconciliation.",
    directAnswerTitle: "How MyOwnBillBook helps restaurants, cafes, and bakeries",
    directAnswer:
      "MyOwnBillBook combines a fast thermal POS counter with 5% GST restaurant billing, raw material and packaged stock tracking, multiple payment modes (cash, UPI, card), and end-of-day Rojmel cash closing.",
    screenshot: {
      src: "/landing/pos-counter.webp",
      alt: "MyOwnBillBook Restaurant & Cafe POS Billing Counter",
      aspectClass: "aspect-[4/3]",
    },
    highlights: [
      "58mm & 80mm thermal receipt printing",
      "Fast counter & takeaway checkout",
      "Split cash, UPI & card payments",
      "Daily shift & Rojmel cash closing",
    ],
    capabilitiesHeading: "Built for Fast Food & Hospitality Counters",
    capabilities: [
      {
        title: "High-Speed Counter Checkout",
        description:
          "Search menu items by name or shortcut code, adjust quantities rapidly, and print crisp thermal customer bills.",
      },
      {
        title: "Accurate 5% GST & Packaged Item Tax",
        description:
          "Configure item-wise GST rates for dine-in food, beverages, and packaged MRP items effortlessly.",
      },
      {
        title: "Ingredient & Stock Control",
        description:
          "Track beverage bottles, dairy, packaging boxes, and kitchen supplies with low-stock alerts.",
      },
    ],
    faqs: [
      {
        q: "Does it work with 58mm and 80mm thermal printers?",
        a: "Yes. MyOwnBillBook supports standard 58mm and 80mm thermal receipt printers as well as A4/A5 printers.",
      },
      {
        q: "Can I accept split payments via UPI and cash?",
        a: "Yes. Cashiers can record split payments across cash, UPI QR, and card on a single bill.",
      },
    ],
    relatedLinks: [
      { href: "/pos-billing-software", label: "POS Billing Software" },
      { href: "/retail-billing-software", label: "Retail Billing Software" },
      { href: "/inventory-management-software", label: "Inventory Management" },
      { href: "/expense-management-software", label: "Expense Management" },
    ],
    jsonLd: buildJsonLd(
      "restaurant-billing-software",
      "Restaurant Billing Software India – POS & Thermal Receipt | MyOwnBillBook",
      "Fast restaurant and cafe POS billing software with 58mm/80mm thermal printing, GST billing, and daily cash closing.",
      "Restaurant Billing Software",
    ),
  },

  "small-business-accounting-software": {
    slug: "small-business-accounting-software",
    breadcrumbLabel: "Small Business Bookkeeping",
    badge: "No-Jargon SME Bookkeeping",
    h1: "Small Business Accounting Software – Automated Bookkeeping Without Jargon",
    subtitle:
      "Built for small business owners—not just accountants. Track daily cash & bank flows, customer udhaar, vendor bills, and monthly profit automatically.",
    directAnswerTitle: "How MyOwnBillBook simplifies bookkeeping for small business owners",
    directAnswer:
      "Instead of forcing shopkeepers and founders to pass manual debit/credit journal entries, MyOwnBillBook turns everyday sales bills, purchases, and expenses into clean cashbooks, party statements, and profit summaries—while still giving your CA full double-entry exports.",
    screenshot: {
      src: "/themes/accounting-current.webp",
      alt: "MyOwnBillBook Small Business Accounting Software Ledgers",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Automated double-entry bookkeeping",
      "Daybook (Rojmel) & Cash/Bank books",
      "Receivables & payables ageing",
      "CA-ready Trial Balance & P&L",
    ],
    capabilitiesHeading: "Complete Accounting Without Complexity",
    capabilities: [
      {
        title: "Zero Manual Journal Posting",
        description:
          "Create bills and record receipts as usual—MyOwnBillBook handles the underlying accounting entries automatically.",
      },
      {
        title: "Cash, Bank & Expense Control",
        description:
          "Monitor petty cash, bank accounts, contra transfers, and categorized business expenses in one place.",
      },
      {
        title: "Tax & Audit Readiness",
        description:
          "Export clean GSTR registers, party statements, and financial year reports directly for your Chartered Accountant.",
      },
    ],
    faqs: [
      {
        q: "Do I need accounting knowledge to use MyOwnBillBook?",
        a: "No. The interface is built for business owners—you simply create invoices and record payments while double-entry ledgers update automatically.",
      },
      {
        q: "Can my CA review the reports?",
        a: "Yes. You can export Trial Balance, Profit & Loss, Balance Sheet, Daybook, and GST reports in Excel or PDF.",
      },
    ],
    relatedLinks: [
      { href: "/accounting-software", label: "Accounting Software" },
      { href: "/billing-software-for-small-business", label: "Small Business Billing" },
      { href: "/expense-management-software", label: "Expense Management" },
      { href: "/payment-tracking-software", label: "Payment Tracking" },
    ],
    jsonLd: buildJsonLd(
      "small-business-accounting-software",
      "Small Business Accounting Software India | MyOwnBillBook",
      "Automated double-entry accounting software for small businesses with ledgers, Rojmel, P&L, Balance Sheet, and GST reports.",
      "Small Business Accounting Software",
    ),
  },

  "online-invoicing-software": {
    slug: "online-invoicing-software",
    breadcrumbLabel: "Online Invoicing Software",
    badge: "Invoicing & Sharing",
    h1: "Online Invoicing Software – Create, Share & Get Paid Faster",
    subtitle:
      "Send branded GST and non-GST invoices online with embedded UPI QR codes, automated due-date reminders, and real-time payment status tracking.",
    directAnswerTitle: "How online invoicing speeds up customer payments",
    directAnswer:
      "MyOwnBillBook lets you create professional invoices in seconds, share PDF links directly on WhatsApp or email, embed scannable UPI QR payment codes, and automatically mark bills as Paid or Partial as collections arrive.",
    screenshot: {
      src: "/themes/invoices-current.webp",
      alt: "MyOwnBillBook Online Invoicing Software",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Customizable invoice themes",
      "One-click WhatsApp & email PDF",
      "Embedded UPI payment QR codes",
      "Automated invoice numbering",
    ],
    capabilitiesHeading: "Professional Online Invoicing",
    capabilities: [
      {
        title: "Branded Invoice Layouts",
        description:
          "Add your company logo, signature, bank details, terms, and choose clean A4, A5, or thermal layouts.",
      },
      {
        title: "Quotations to Invoices",
        description:
          "Convert approved estimates, proforma invoices, and delivery challans into final tax invoices in one click.",
      },
      {
        title: "Recurring & Automated Billing",
        description:
          "Schedule repeat invoices for retainers, subscriptions, and monthly service contracts.",
      },
    ],
    faqs: [
      {
        q: "Can I share invoices on WhatsApp directly?",
        a: "Yes. Every invoice can be shared as a clean PDF or payment link via WhatsApp and email.",
      },
      {
        q: "Does it support international currencies?",
        a: "Yes. You can configure currency formatting and export invoices for both domestic Indian GST and international clients.",
      },
    ],
    relatedLinks: [
      { href: "/invoice-generator", label: "Invoice Generator" },
      { href: "/gst-invoice-generator", label: "GST Invoice Generator" },
      { href: "/payment-tracking-software", label: "Payment Tracking Software" },
      { href: "/quotation-software", label: "Quotation Software" },
    ],
    jsonLd: buildJsonLd(
      "online-invoicing-software",
      "Online Invoicing Software – Create & Share Invoices | MyOwnBillBook",
      "Send professional GST and non-GST invoices online with WhatsApp sharing, UPI QR codes, and payment tracking.",
      "Online Invoicing Software",
    ),
  },

  "expense-management-software": {
    slug: "expense-management-software",
    breadcrumbLabel: "Expense Management Software",
    badge: "Cost Control",
    h1: "Expense Management Software – Track Business Spend & ITC",
    subtitle:
      "Record office rent, utilities, freight, salaries, and vendor expenses by category, attach bill references, and keep your Profit & Loss accurate every day.",
    directAnswerTitle: "Why track business expenses inside your billing software?",
    directAnswer:
      "Tracking expenses alongside sales and purchases gives you true net profit visibility, prevents cash leakage from petty cash, and separates GST-eligible expenses for clean accounting.",
    screenshot: {
      src: "/themes/reports-current.webp",
      alt: "MyOwnBillBook Expense Management & Reports",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Category-wise expense tracking",
      "Cash & bank payment mode tagging",
      "GST & non-GST expense support",
      "Expense category P&L reports",
    ],
    capabilitiesHeading: "Clear Visibility Into Every Rupee Spent",
    capabilities: [
      {
        title: "Organized Expense Categories",
        description:
          "Classify rent, electricity, transport, marketing, packaging, and staff expenses cleanly for tax and management review.",
      },
      {
        title: "Direct Cash & Bank Deduction",
        description:
          "Automatically update your cash-in-hand or bank ledger balance whenever an expense voucher is recorded.",
      },
      {
        title: "Instant Profit & Loss Impact",
        description:
          "See how operating expenses affect monthly net profit using real-time Expense Category and P&L reports.",
      },
    ],
    faqs: [
      {
        q: "Can I track both cash and bank expenses?",
        a: "Yes. Every expense can be linked to cash, bank, or UPI accounts so your balances always reconcile.",
      },
      {
        q: "Do expenses appear in my Profit & Loss statement?",
        a: "Yes. Recorded expenses automatically flow into your Expense Category report and Profit & Loss statement.",
      },
    ],
    relatedLinks: [
      { href: "/accounting-software", label: "Accounting Software" },
      { href: "/profit-calculator", label: "Free Profit Calculator" },
      { href: "/small-business-accounting-software", label: "Small Business Accounting" },
      { href: "/payment-tracking-software", label: "Payment Tracking" },
    ],
    jsonLd: buildJsonLd(
      "expense-management-software",
      "Expense Management Software for Small Business | MyOwnBillBook",
      "Track business expenses by category, reconcile cash and bank balances, and monitor net profit in real time.",
      "Expense Management Software",
    ),
  },

  "payment-tracking-software": {
    slug: "payment-tracking-software",
    breadcrumbLabel: "Payment Tracking Software",
    badge: "Receivables & Payables",
    h1: "Payment Tracking Software – Collect Receivables Faster & Track Dues",
    subtitle:
      "Monitor unpaid customer invoices, vendor payables, partial settlements, and upcoming due dates—and send timely WhatsApp payment reminders.",
    directAnswerTitle: "How MyOwnBillBook eliminates overdue invoices",
    directAnswer:
      "MyOwnBillBook tracks every rupee receivable and payable at the invoice level, highlights overdue bills on your dashboard, supports partial and advance payment allocations, and lets you send polite WhatsApp reminders in one click.",
    screenshot: {
      src: "/themes/dashboard-current.webp",
      alt: "MyOwnBillBook Payment Tracking & Upcoming Dues Dashboard",
      aspectClass: "aspect-[1024/592]",
    },
    highlights: [
      "Upcoming & overdue dues dashboard",
      "Invoice-level payment allocation",
      "One-click WhatsApp reminders",
      "Customer & supplier ageing reports",
    ],
    capabilitiesHeading: "Stay on Top of Cash Flow",
    capabilities: [
      {
        title: "Invoice-by-Invoice Settlement",
        description:
          "Record Payment In and Payment Out vouchers and allocate them against single or multiple pending bills.",
      },
      {
        title: "Partial & Advance Payments",
        description:
          "Track paid vs. unpaid amounts accurately on every invoice, including customer advances and credit notes.",
      },
      {
        title: "Actionable Dues Alerts",
        description:
          "View receivables and payables due in 3 days, 7 days, or overdue directly from your home dashboard.",
      },
    ],
    faqs: [
      {
        q: "Can I record partial payments against an invoice?",
        a: "Yes. Partial payments automatically update the invoice status to Partial and show the exact remaining unpaid balance.",
      },
      {
        q: "Can I see all pending customer dues in one place?",
        a: "Yes. The Upcoming Dues panel and Party Ageing reports show every pending receivable and payable.",
      },
    ],
    relatedLinks: [
      { href: "/online-invoicing-software", label: "Online Invoicing Software" },
      { href: "/accounting-software", label: "Accounting Software" },
      { href: "/expense-management-software", label: "Expense Management" },
      { href: "/gst-billing-software", label: "GST Billing Software" },
    ],
    jsonLd: buildJsonLd(
      "payment-tracking-software",
      "Payment Tracking Software – Receivables & Dues | MyOwnBillBook",
      "Track unpaid invoices, partial payments, vendor dues, and send WhatsApp payment reminders with MyOwnBillBook.",
      "Payment Tracking Software",
    ),
  },
};
