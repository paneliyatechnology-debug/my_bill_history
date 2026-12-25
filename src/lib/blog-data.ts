export interface BlogAuthor {
  slug: string;
  name: string;
  role: string;
  bio: string;
}

export interface BlogCategory {
  slug: string;
  name: string;
  description: string;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle?: string;
  description: string;
  category: string;
  authorSlug: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  lastReviewed?: string;
  screenshot?: { src: string; alt: string };
  sources?: Array<{ label: string; url: string }>;
  keywords: string[];
  sections: BlogSection[];
  relatedTool?: { href: string; label: string };
  howToSteps?: Array<{ name: string; text: string }>;
}

export const BLOG_AUTHORS: Record<string, BlogAuthor> = {
  "gst-compliance-desk": {
    slug: "gst-compliance-desk",
    name: "MyOwnBillBook GST Compliance Desk",
    role: "Indian Tax & Invoicing Specialists",
    bio: "Researches and documents Indian GST invoicing rules, HSN/SAC classification, e-Invoicing, and GSTR reconciliation workflows for SMEs.",
  },
  "accounting-product-team": {
    slug: "accounting-product-team",
    name: "Paneliya Technology Product Team",
    role: "Accounting & ERP Engineering",
    bio: "Designs double-entry ledgers, multi-godown stock tracking, and barcode POS workflows at Paneliya Technology.",
  },
};

export const BLOG_CATEGORIES: Record<string, BlogCategory> = {
  "gst-billing": {
    slug: "gst-billing",
    name: "GST & Invoicing",
    description:
      "Practical guides on Indian GST tax invoices, CGST/SGST/IGST rules, HSN codes, and e-Invoicing compliance.",
  },
  inventory: {
    slug: "inventory",
    name: "Inventory & Warehousing",
    description:
      "Best practices for multi-godown stock control, reorder points, batch tracking, and wholesale dispatch.",
  },
  accounting: {
    slug: "accounting",
    name: "Accounting & Cash Flow",
    description:
      "Double-entry bookkeeping, Rojmel daybooks, expense control, and faster receivables collection for small businesses.",
  },
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "gst-invoice-format-and-mandatory-fields-india",
    title: "GST Invoice Format in India: 10 Mandatory Fields Every Bill Must Have",
    seoTitle: "GST Invoice Format India: 10 Key Fields",
    description:
      "Learn the statutory Indian GST tax invoice format, mandatory fields under Rule 46 of CGST Rules, HSN requirements, and how to generate compliant bills.",
    category: "gst-billing",
    authorSlug: "gst-compliance-desk",
    publishedAt: "2026-11-10",
    updatedAt: "2026-12-01",
    readingMinutes: 5,
    keywords: [
      "GST invoice format",
      "GST bill format India",
      "Rule 46 CGST tax invoice",
      "HSN code on GST bill",
    ],
    relatedTool: { href: "/gst-invoice-generator", label: "Try Free GST Invoice Generator" },
    howToSteps: [
      {
        name: "Add Supplier Details and GSTIN",
        text: "Include your registered business name, address, and 15-digit GSTIN at the top of the invoice.",
      },
      {
        name: "Assign a Unique Consecutive Invoice Number",
        text: "Use a sequential financial-year invoice series (up to 16 characters, e.g., INV/26-27/001) and include the invoice date.",
      },
      {
        name: "Enter Buyer Details and Place of Supply",
        text: "Record the customer name, billing address, state code, and buyer GSTIN for B2B transactions.",
      },
      {
        name: "List Line Items with HSN/SAC and Tax Split",
        text: "Specify item description, quantity, unit, taxable value, GST rate, and separate CGST + SGST (intra-state) or IGST (inter-state) amounts.",
      },
    ],
    sections: [
      {
        heading: "Why a Compliant GST Invoice Format Matters",
        paragraphs: [
          "Under Rule 46 of the CGST Rules, 2017, every GST-registered supplier must issue a tax invoice containing specific statutory fields. Missing or incorrect fields—especially GSTIN, Place of Supply, or HSN codes—can block your buyer's Input Tax Credit (ITC) and trigger mismatches in GSTR-1 and GSTR-2B.",
        ],
      },
      {
        heading: "Mandatory Fields on an Indian GST Tax Invoice",
        paragraphs: [
          "Whether you print A4 tax invoices or 80mm thermal counter receipts, ensure every GST bill includes:",
        ],
        bullets: [
          "Supplier name, address, and 15-character GSTIN",
          "Consecutive serial invoice number (max 16 characters) and date of issue",
          "Recipient name, address, and GSTIN (mandatory for B2B; state/place of supply for B2C above threshold)",
          "HSN or SAC code for each goods/service line item",
          "Quantity, unit of measurement, unit rate, discounts, and taxable value",
          "Applicable GST rate and separate CGST, SGST/UTGST, or IGST tax amounts",
          "Reverse Charge (Y/N) indicator and authorized signature or digital sign-off",
        ],
      },
      {
        heading: "Automating GST Formats Without Spreadsheets",
        paragraphs: [
          "Manually checking state codes and tax splits for every bill is error-prone. Using dedicated GST billing software or a structured GST Invoice Generator ensures your tax splits, HSN summaries, and invoice numbering stay accurate automatically.",
        ],
      },
    ],
  },
  {
    slug: "how-to-calculate-cgst-sgst-and-igst",
    title: "How to Calculate CGST, SGST, and IGST Accurately (With Examples)",
    seoTitle: "How to Calculate CGST, SGST & IGST",
    description:
      "Clear guide to Indian GST calculation formulas for inclusive and exclusive pricing, plus when to apply CGST + SGST vs IGST.",
    category: "gst-billing",
    authorSlug: "gst-compliance-desk",
    publishedAt: "2026-11-15",
    updatedAt: "2026-12-02",
    readingMinutes: 4,
    keywords: [
      "CGST SGST IGST calculation",
      "GST inclusive vs exclusive formula",
      "how to calculate 18 percent GST",
    ],
    relatedTool: { href: "/gst-calculator", label: "Open Free GST Calculator" },
    sections: [
      {
        heading: "Intra-State vs. Inter-State Supply",
        paragraphs: [
          "In India, GST is split based on the supplier's state and the Place of Supply. When both are in the same state, the GST rate is divided equally into Central GST (CGST) and State GST (SGST). When the sale crosses state borders, Integrated GST (IGST) applies at the full rate.",
        ],
      },
      {
        heading: "Exclusive vs. Inclusive GST Formulas",
        paragraphs: [
          "For GST-exclusive pricing (adding GST on top of base price): GST Amount = Base Price × (Rate / 100). For example, 18% GST on ₹1,000 equals ₹180 (₹90 CGST + ₹90 SGST), making the invoice total ₹1,180.",
          "For GST-inclusive pricing (extracting GST from a final MRP): Base Price = Inclusive Amount ÷ (1 + Rate / 100). On ₹1,180 at 18%, Base = 1,180 ÷ 1.18 = ₹1,000 and GST = ₹180.",
        ],
      },
    ],
  },
  {
    slug: "multi-godown-inventory-management-best-practices",
    title: "Multi-Godown Inventory Management: Preventing Stockouts and Dead Stock",
    seoTitle: "Multi-Godown Inventory Best Practices",
    description:
      "How wholesalers and multi-branch retailers track real-time stock across warehouses, set reorder points, and manage internal transfers.",
    category: "inventory",
    authorSlug: "accounting-product-team",
    publishedAt: "2026-11-20",
    updatedAt: "2026-12-03",
    readingMinutes: 5,
    keywords: [
      "multi godown inventory management",
      "reorder point formula",
      "warehouse stock transfer",
    ],
    relatedTool: { href: "/inventory-calculator", label: "Use Free Inventory Calculator" },
    sections: [
      {
        heading: "The Hidden Cost of Unsynced Warehouses",
        paragraphs: [
          "Growing traders often operate a retail counter alongside one or more storage godowns. Without godown-wise stock ledgers, teams either over-order items already sitting in another warehouse or promise delivery on stock that is out of reach.",
        ],
      },
      {
        heading: "Three Practices That Keep Stock Accurate",
        paragraphs: [
          "Adopt these operational habits to maintain reliable stock counts:",
        ],
        bullets: [
          "Record every movement between shop and godown as a formal Stock Transfer voucher.",
          "Set item-level Reorder Points using average daily sales and supplier lead time.",
          "Run periodic physical stock reconciliation to catch shrinkage or damaged goods early.",
        ],
      },
    ],
  },
  {
    slug: "double-entry-accounting-and-rojmel-for-smes",
    title: "Double-Entry Accounting & Rojmel (Daybook) Explained for Indian SMEs",
    seoTitle: "Double-Entry Accounting & Rojmel Guide",
    description:
      "Understand how modern billing software combines familiar daily Rojmel cashbooks with automated double-entry ledgers for CA-ready financials.",
    category: "accounting",
    authorSlug: "accounting-product-team",
    publishedAt: "2026-11-24",
    updatedAt: "2026-12-04",
    readingMinutes: 4,
    keywords: [
      "double entry accounting India",
      "Rojmel daybook software",
      "small business bookkeeping",
    ],
    relatedTool: { href: "/profit-calculator", label: "Try Free Profit Calculator" },
    sections: [
      {
        heading: "Why Rojmel Alone Isn't Enough at Scale",
        paragraphs: [
          "Traditional Rojmel tracks daily cash inflows and outflows well, but as a business adds credit sales, bank transfers, GST input credits, and supplier payables, a cash-only register cannot produce a Trial Balance or Balance Sheet.",
        ],
      },
      {
        heading: "Automated Double-Entry Behind Everyday Billing",
        paragraphs: [
          "With automated double-entry accounting, every sales invoice, purchase bill, expense, and receipt posts balanced debit and credit entries behind the scenes. Business owners keep a simple daybook view while Chartered Accountants get clean ledgers, P&L, and Balance Sheet reports.",
        ],
      },
    ],
  },
  {
    slug: "how-to-reduce-overdue-payments-with-invoice-tracking",
    title: "5 Practical Ways to Reduce Overdue Customer Payments in B2B Trade",
    seoTitle: "5 Ways to Reduce Overdue B2B Payments",
    description:
      "Improve working capital with invoice-level payment tracking, UPI QR codes on bills, credit limits, and timely WhatsApp reminders.",
    category: "accounting",
    authorSlug: "accounting-product-team",
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-05",
    readingMinutes: 4,
    keywords: [
      "payment tracking software",
      "reduce overdue invoices",
      "B2B receivables management India",
    ],
    relatedTool: { href: "/invoice-generator", label: "Create Clean Invoices Free" },
    sections: [
      {
        heading: "Cash Flow Delays Hurt Profitable Businesses",
        paragraphs: [
          "Even profitable wholesalers and service providers face cash crunches when receivables stretch past 30 or 60 days. Most delays happen simply because due dates aren't tracked at the invoice level or payment friction is too high.",
        ],
      },
      {
        heading: "Actionable Steps to Collect Faster",
        paragraphs: [
          "Implement these five workflows in your billing routine:",
        ],
        bullets: [
          "State clear payment terms and due dates on every invoice.",
          "Embed a scannable UPI QR code directly on A4 and thermal bills.",
          "Review 3-day and 7-day upcoming dues every morning on your dashboard.",
          "Allocate partial payments against exact invoices to avoid ledger disputes.",
          "Send polite WhatsApp PDF reminders with outstanding balance summaries.",
        ],
      },
    ],
  },
  {
    slug: "how-to-generate-e-invoices-under-indian-gst-rules",
    title: "How to Generate E-Invoices Under Indian GST Rules (IRN & QR Guide)",
    seoTitle: "How to Generate GST E-Invoices (IRN)",
    description:
      "Step-by-step guide to Indian GST e-Invoicing: applicability thresholds, schema fields, IRN generation on the IRP portal, and printing QR-coded B2B invoices.",
    category: "gst-billing",
    authorSlug: "gst-compliance-desk",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    lastReviewed: "2026-12-07",
    readingMinutes: 6,
    screenshot: {
      src: "/themes/invoices-current.webp",
      alt: "MyOwnBillBook GST Tax Invoice & E-Invoice Workflow Screen",
    },
    sources: [
      { label: "NIC GST e-Invoice Portal (einvoice1.gst.gov.in)", url: "https://einvoice1.gst.gov.in/" },
      { label: "CBIC Official GST Notifications (cbic.gov.in)", url: "https://www.cbic.gov.in/" },
    ],
    keywords: [
      "e-invoice GST India",
      "how to generate IRN e-invoice",
      "GST e-invoicing rules",
    ],
    relatedTool: { href: "/gst-billing-software", label: "Explore GST Billing Software" },
    howToSteps: [
      {
        name: "Verify E-Invoicing Applicability",
        text: "Check whether your aggregate annual turnover in any preceding financial year from 2017-18 onwards exceeds the CBIC-notified threshold (₹5 crore).",
      },
      {
        name: "Prepare Invoice Data in JSON / Billing Software",
        text: "Ensure supplier GSTIN, buyer GSTIN, document number, HSN codes, taxable value, and CGST/SGST/IGST splits are complete.",
      },
      {
        name: "Submit to Invoice Registration Portal (IRP)",
        text: "Upload the invoice JSON or transmit via API/GSP to the IRP to receive the unique 64-character Invoice Reference Number (IRN) and digitally signed QR code.",
      },
      {
        name: "Print & Share the Signed E-Invoice",
        text: "Print the signed QR code and IRN on your B2B tax invoice and auto-populate GSTR-1.",
      },
    ],
    sections: [
      {
        heading: "What Is GST E-Invoicing in India?",
        paragraphs: [
          "GST e-Invoicing does not mean generating invoices on a government website. Instead, businesses continue creating B2B, SEZ, and export invoices in their billing software and report the standardized invoice data (INV-01 schema) to the Invoice Registration Portal (IRP) for authentication.",
          "As notified by the Central Board of Indirect Taxes and Customs (CBIC), e-Invoicing is mandatory for registered taxpayers whose aggregate turnover in any preceding financial year from 2017-18 onwards exceeds ₹5 crore.",
        ],
      },
      {
        heading: "What the IRP Returns: IRN & Signed QR Code",
        paragraphs: [
          "Once validated, the IRP generates a unique 64-character Invoice Reference Number (IRN) and a digitally signed QR code. Both must be embedded on the tax invoice shared with your B2B buyer so they can claim valid Input Tax Credit (ITC).",
        ],
      },
      {
        heading: "Practical SME Example",
        paragraphs: [
          "Suppose a Surat textile wholesaler issues a ₹1,18,000 B2B invoice (₹1,00,000 taxable + ₹18,000 IGST) to a buyer in Mumbai. Using GST billing software connected to e-Invoicing workflows, the wholesaler validates HSN 5407, generates the IRN and QR code, and avoids manual re-entry when filing GSTR-1.",
        ],
      },
    ],
  },
  {
    slug: "gstr-1-vs-gstr-3b-vs-gstr-2b-reconciliation-guide",
    title: "GSTR-1 vs GSTR-3B vs GSTR-2B Reconciliation Guide for Indian SMEs",
    seoTitle: "GSTR-1 vs GSTR-3B vs GSTR-2B Guide",
    description:
      "Understand the exact difference between GSTR-1, GSTR-3B, and GSTR-2B, why mismatches happen, and how to reconcile sales and Input Tax Credit before filing.",
    category: "gst-billing",
    authorSlug: "gst-compliance-desk",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    lastReviewed: "2026-12-07",
    readingMinutes: 6,
    screenshot: {
      src: "/themes/reports-current.webp",
      alt: "MyOwnBillBook GST & Financial Reports Screen",
    },
    sources: [
      { label: "Goods and Services Tax Portal (gst.gov.in)", url: "https://www.gst.gov.in/" },
    ],
    keywords: [
      "GSTR-1 vs GSTR-3B vs GSTR-2B",
      "GSTR-2B reconciliation",
      "GST return reconciliation India",
    ],
    relatedTool: { href: "/gst-calculator", label: "Use Free GST Calculator" },
    sections: [
      {
        heading: "Role of Each Return on gst.gov.in",
        paragraphs: [
          "GSTR-1 is your outward supply (sales) statement, GSTR-2B is an auto-drafted static Input Tax Credit (ITC) statement generated from your suppliers' GSTR-1 filings, and GSTR-3B is the monthly or quarterly summary return where you discharge net GST liability.",
        ],
      },
      {
        heading: "Why Reconciliation Matters Every Month",
        paragraphs: [
          "If your GSTR-1 outward tax exceeds GSTR-3B, or if you claim more ITC in GSTR-3B than what appears in GSTR-2B, the GST portal flags discrepancies that can trigger notices or block ITC.",
        ],
        bullets: [
          "Match B2B sales invoices, credit notes, and HSN summaries between your billing register and GSTR-1.",
          "Compare supplier purchase bills recorded in your books against GSTR-2B before claiming ITC.",
          "Follow up with vendors whose invoices are missing from GSTR-2B before the return due date.",
        ],
      },
    ],
  },
  {
    slug: "how-to-calculate-reorder-points-and-safety-stock",
    title: "How to Calculate Reorder Points and Safety Stock (With SME Examples)",
    seoTitle: "Calculate Reorder Points & Safety Stock",
    description:
      "Learn the exact Reorder Point (ROP) and Safety Stock formulas to prevent stockouts and overstocking in retail shops and wholesale godowns.",
    category: "inventory",
    authorSlug: "accounting-product-team",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    lastReviewed: "2026-12-07",
    readingMinutes: 5,
    screenshot: {
      src: "/themes/inventory-current.webp",
      alt: "MyOwnBillBook Inventory & Stock Levels Screen",
    },
    keywords: [
      "how to calculate reorder point",
      "safety stock formula",
      "inventory reorder level",
    ],
    relatedTool: { href: "/inventory-calculator", label: "Open Free Inventory Calculator" },
    sections: [
      {
        heading: "The Core Formulas",
        paragraphs: [
          "Safety Stock = (Maximum Daily Sales × Maximum Lead Time) − (Average Daily Sales × Average Lead Time).",
          "Reorder Point (ROP) = (Average Daily Sales × Average Lead Time) + Safety Stock.",
        ],
      },
      {
        heading: "Practical Retail & Wholesale Example",
        paragraphs: [
          "Suppose an Ahmedabad grocery distributor sells an average of 20 cartons/day (peak 30 cartons/day), and supplier delivery takes 4 days on average (up to 6 days during festival peaks). Safety Stock = (30 × 6) − (20 × 4) = 180 − 80 = 100 cartons. Reorder Point = (20 × 4) + 100 = 180 cartons.",
          "Whenever godown stock drops to 180 cartons, it is time to raise a Purchase Order.",
        ],
      },
    ],
  },
  {
    slug: "barcode-billing-setup-guide-for-kirana-and-retail-stores",
    title: "Barcode Billing Setup Guide for Kirana and Retail Stores in India",
    seoTitle: "Barcode Billing Setup for Retail Stores",
    description:
      "Practical checklist to set up barcode scanning, SKU masters, and 58mm/80mm thermal receipt printing for fast retail counter checkouts.",
    category: "inventory",
    authorSlug: "accounting-product-team",
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    lastReviewed: "2026-12-07",
    readingMinutes: 5,
    screenshot: {
      src: "/themes/dashboard-current.webp",
      alt: "MyOwnBillBook Retail & POS Billing Overview",
    },
    keywords: [
      "barcode billing setup kirana store",
      "retail POS thermal printer setup",
      "small shop barcode billing",
    ],
    relatedTool: { href: "/pos-billing-software", label: "Explore POS Billing Software" },
    sections: [
      {
        heading: "Hardware You Need at the Counter",
        paragraphs: [
          "A fast retail counter only needs three pieces of standard hardware: a USB or wireless 1D/2D barcode scanner (works like keyboard input), a 58mm or 80mm thermal receipt printer, and any browser-capable PC, laptop, or tablet.",
        ],
      },
      {
        heading: "4-Step Store Setup Checklist",
        paragraphs: [
          "Follow this sequence to go live without slowing down your counter:",
        ],
        bullets: [
          "Import packaged FMCG items with their manufacturer EAN/UPC barcode in the SKU field via Excel/CSV.",
          "Assign HSN codes and GST slab rates (0%, 5%, 12%, 18%, 28%) per item.",
          "Test scanning an item directly into the POS billing screen to verify instant price and tax lookup.",
          "Configure 58mm/80mm thermal receipt layout with your store name, GSTIN, and UPI QR code.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getBlogPostsByCategory(categorySlug: string): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.category === categorySlug);
}

export function getBlogPostsByAuthor(authorSlug: string): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.authorSlug === authorSlug);
}

export function getRelatedBlogPosts(post: BlogPost, limit = 3): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => (a.category === post.category ? -1 : 1) - (b.category === post.category ? -1 : 1))
    .slice(0, limit);
}
