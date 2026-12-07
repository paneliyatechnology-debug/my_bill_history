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
  description: string;
  category: string;
  authorSlug: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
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
