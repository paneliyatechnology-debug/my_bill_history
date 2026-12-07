import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  FileText,
  Package,
  CreditCard,
  BarChart3,
  ScanLine,
  Receipt,
  Users,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import {
  HeroCroActions,
  MobileStickyTrialCta,
  SmallBusinessPricingAndTestimonials,
  TrackedTrialLink,
} from "@/components/website/small-business-cro-actions";
import { buildSeoMetadata } from "@/lib/seo-metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo-schema";

const PAGE_PATH = "/billing-software-for-small-business";
const PAGE_TITLE =
  "Billing Software for Small Business in India – GST, POS & Accounting | MyOwnBillBook";
const PAGE_DESC =
  "All-in-one billing software for small businesses in India. Create GST invoices, track multi-godown inventory, run barcode POS, manage expenses & view P&L reports.";

export const metadata: Metadata = buildSeoMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: PAGE_PATH,
  keywords: [
    "billing software for small business",
    "billing software for small business India",
    "GST billing software for small business",
    "small shop billing software",
    "online billing software India",
  ],
});

const FAQS = [
  {
    q: "What makes MyOwnBillBook suitable as billing software for small businesses in India?",
    a: "MyOwnBillBook combines statutory Indian GST invoicing (CGST, SGST, IGST, HSN/SAC), barcode POS counter billing, multi-godown inventory, expense tracking, and automated double-entry accounting (including Rojmel, Trial Balance, and P&L) in a single cloud workspace available in English and Gujarati.",
  },
  {
    q: "Can I create both GST and non-GST bills for my small shop?",
    a: "Yes. You can issue full B2B and B2C GST tax invoices with automatic state-based tax splits as well as non-GST estimates, quotations, and cash memos.",
  },
  {
    q: "Does it support barcode POS and thermal receipt printers?",
    a: "Yes. The built-in POS counter supports barcode scanning, keyboard shortcuts, split payments (Cash, UPI, Card), and 58mm/80mm thermal receipt printing alongside A4/A5 laser prints.",
  },
  {
    q: "Can my staff use the software with restricted permissions?",
    a: "Yes. You can invite team members with role-based access control—such as cashier-only POS access or accountant ledger access—across branches and godowns with activity audit logs.",
  },
  {
    q: "How do I migrate existing items and customer balances?",
    a: "You can import customer/supplier masters, item catalogs, HSN codes, and opening balances directly using Excel or CSV import templates.",
  },
  {
    q: "Is there a free trial before choosing a paid plan?",
    a: "Yes. You can test MyOwnBillBook with a 30-day free trial, or use our free public GST Calculator and Invoice Generator tools without signing up.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Billing Software for Small Business", path: PAGE_PATH },
    ]),
    buildSoftwareApplicationSchema({
      name: "MyOwnBillBook — Billing Software for Small Business",
      description: PAGE_DESC,
      path: PAGE_PATH,
      featureList: [
        "Statutory Indian GST Invoicing (B2B, B2C, SEZ, E-Invoice, E-Way Bill)",
        "Sales, Purchase Billing & OCR Bill Scanner",
        "Multi-Godown Inventory & Stock Transfers",
        "Customer Payment Tracking, UPI QR & WhatsApp Reminders",
        "Category-Wise Expense Management",
        "Double-Entry Accounting, Rojmel, Trial Balance & P&L",
        "Barcode POS Counter & 58mm/80mm Thermal Printing",
        "Role-Based Staff Access & Multi-Branch Support",
      ],
    }),
    buildFaqSchema(FAQS),
  ],
};

const PRODUCT_CAPABILITIES = [
  {
    icon: FileText,
    title: "GST & Non-GST Invoicing",
    description:
      "Generate compliant B2B, B2C, and SEZ invoices with automatic CGST, SGST, and IGST splits, HSN/SAC summaries, e-Invoicing (IRN), and e-Way Bills.",
    href: "/gst-billing-software",
    linkLabel: "Explore GST Billing",
  },
  {
    icon: ScanLine,
    title: "Sales, Purchases & OCR Scanner",
    description:
      "Create quotations, proformas, and delivery challans, and snap supplier paper bills with the purchase OCR scanner to auto-populate items and taxes.",
    href: "/online-invoicing-software",
    linkLabel: "Explore Online Invoicing",
  },
  {
    icon: Package,
    title: "Multi-Godown Inventory Control",
    description:
      "Track real-time stock across shops and warehouses, record stock transfers, monitor low-stock alerts, and import catalogs via Excel/CSV.",
    href: "/inventory-management-software",
    linkLabel: "Explore Inventory Software",
  },
  {
    icon: CreditCard,
    title: "Customer Payment & Dues Tracking",
    description:
      "Monitor upcoming 3-day/7-day and overdue receivables, record partial settlements, embed UPI QR codes on bills, and send WhatsApp reminders.",
    href: "/payment-tracking-software",
    linkLabel: "Explore Payment Tracking",
  },
  {
    icon: Receipt,
    title: "Expense & Cash/Bank Management",
    description:
      "Record rent, freight, utilities, and petty cash expenses by category so your cash-in-hand, bank balances, and net profit stay accurate.",
    href: "/expense-management-software",
    linkLabel: "Explore Expense Tracking",
  },
  {
    icon: BarChart3,
    title: "Double-Entry Accounting & Rojmel",
    description:
      "Every bill automatically updates double-entry ledgers—giving you daily Rojmel, Trial Balance, Profit & Loss, Balance Sheet, and GSTR-1/3B/2B reports.",
    href: "/accounting-software",
    linkLabel: "Explore Accounting Software",
  },
  {
    icon: ShieldCheck,
    title: "Barcode POS Counter Billing",
    description:
      "Speed up retail and counter checkouts with barcode scanning, split cash/UPI/card payments, and 58mm/80mm thermal receipt printing.",
    href: "/pos-billing-software",
    linkLabel: "Explore POS Billing",
  },
  {
    icon: Users,
    title: "Multi-Branch & Staff Permissions",
    description:
      "Manage multiple branches or outlets under one company with role-based staff permissions, activity logs, and bilingual English & Gujarati UI.",
    href: "/features",
    linkLabel: "See All 28 Modules",
  },
];

const WORKFLOW_DEMOS = [
  {
    title: "1. Unified Business & Dues Dashboard",
    caption:
      "See Receivables, Payables, Cash & Bank balances, 7-day sales trends, and upcoming/overdue bills in one screen.",
    src: "/themes/dashboard-current.png",
    alt: "MyOwnBillBook Small Business Dashboard showing receivables, payables, and upcoming dues",
  },
  {
    title: "2. GST Tax Invoices & Payment Status",
    caption:
      "Filter, print, download PDF, or share GST invoices on WhatsApp while tracking Paid, Partial, and Unpaid statuses.",
    src: "/themes/invoices-current.png",
    alt: "MyOwnBillBook GST Invoicing list and tax invoice management screen",
  },
  {
    title: "3. Multi-Godown Stock & Item Masters",
    caption:
      "Manage item SKUs, HSN codes, units, sale/purchase pricing, and live stock quantities across warehouses.",
    src: "/themes/inventory-current.png",
    alt: "MyOwnBillBook Inventory Management screen with stock levels",
  },
  {
    title: "4. Double-Entry Ledgers & Financial Reports",
    caption:
      "Review Daybook (Rojmel), General Ledger, Profit & Loss, Balance Sheet, and GSTR registers ready for your CA.",
    src: "/themes/accounting-current.png",
    alt: "MyOwnBillBook Double-Entry Accounting and Financial Reports screen",
  },
];

export default function BillingSoftwareSmallBusinessPage() {
  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#2563EB] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">
              Billing Software for Small Business
            </li>
          </ol>
        </nav>

        {/* Hero Section */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
              Built for Indian Small Businesses &amp; Shops
            </span>
            <h1
              className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#172033] tracking-tight leading-[1.14]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Billing Software for Small Business in India – GST, POS &amp; Accounting
            </h1>
            <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
              Run your shop, wholesale trade, or service business from one cloud workspace. Create statutory GST invoices, scan purchase bills, manage multi-godown inventory, track customer dues, and generate CA-ready accounting reports in English or Gujarati.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {[
                "GST & Non-GST Invoicing + E-Way Bills",
                "Barcode POS & 58mm/80mm Thermal Print",
                "Automated Double-Entry & Rojmel",
                "30-Day Free Trial · No Setup Fees",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-[#172033]">
                  <span className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <HeroCroActions />
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E5EAF1] bg-white p-3 shadow-lg">
              <div className="relative rounded-xl border border-[#E5EAF1] overflow-hidden aspect-[1024/592]">
                <Image
                  src="/themes/dashboard-current.png"
                  alt="MyOwnBillBook Billing Software for Small Business Dashboard"
                  fill
                  priority
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Direct Answer / Positioning */}
        <section className="rounded-2xl bg-white border border-[#E5EAF1] p-6 sm:p-8 shadow-2xs space-y-3">
          <h2
            className="text-xl sm:text-2xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            What Makes MyOwnBillBook Different from Traditional Billing Apps?
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Small businesses in India often have to choose between simple mobile billing apps that lack real accounting depth, or complex desktop accounting tools that take weeks to learn. MyOwnBillBook bridges both worlds: your staff gets fast GST invoicing, barcode POS, and WhatsApp payment reminders, while every transaction automatically posts balanced double-entry ledgers, Rojmel (Daybook), and GSTR registers in the cloud.
          </p>
        </section>

        {/* 8 Core Capabilities with Internal Topical Links */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-2">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Everything a Small Business Needs in One Platform
            </h2>
            <p className="text-sm text-[#667085]">
              Every module works together automatically—no duplicate data entry across billing, stock, and accounting.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRODUCT_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl bg-white border border-[#E5EAF1] p-5 flex flex-col justify-between space-y-4 shadow-2xs"
                >
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#172033]">{cap.title}</h3>
                    <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                  <Link
                    href={cap.href}
                    className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{cap.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Real Product Screenshots / Workflow Proof */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-2">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Inside MyOwnBillBook: Real Workflow Screens
            </h2>
            <p className="text-sm text-[#667085]">
              Preview how small businesses manage daily billing, inventory, and financial reporting inside the application.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WORKFLOW_DEMOS.map((demo) => (
              <div
                key={demo.title}
                className="rounded-2xl bg-white border border-[#E5EAF1] p-4 sm:p-5 space-y-3 shadow-2xs"
              >
                <div className="relative rounded-xl border border-[#E5EAF1] overflow-hidden aspect-[1024/592]">
                  <Image
                    src={demo.src}
                    alt={demo.alt}
                    fill
                    sizes="(min-width: 768px) 580px, 100vw"
                    className="object-cover object-top"
                  />
                </div>
                <h3 className="text-base font-semibold text-[#172033]">{demo.title}</h3>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">{demo.caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Industry Solutions */}
        <section className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Tailored for Every Small Business Industry in India
            </h2>
            <p className="text-sm text-[#667085]">
              Whether you run a retail counter, wholesale godown, restaurant, or service firm, MyOwnBillBook adapts to your daily billing workflow.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "Retailers & Kirana Shops",
                desc: "Fast barcode POS, 58mm/80mm thermal receipts, UPI QR, and instant stock deduction.",
                href: "/retail-billing-software",
                label: "Retail Billing Software",
              },
              {
                title: "Wholesalers & Distributors",
                desc: "Bulk B2B GST invoicing, delivery challans, credit limits, and multi-godown transfers.",
                href: "/wholesale-billing-software",
                label: "Wholesale Billing Software",
              },
              {
                title: "Restaurants & Cafes",
                desc: "Quick counter checkout, 5% GST food billing, split cash/UPI/card, and daily Rojmel closing.",
                href: "/restaurant-billing-software",
                label: "Restaurant Billing Software",
              },
              {
                title: "Service & Freelance Firms",
                desc: "SAC-coded GST invoices, quotations, recurring billing, and online payment tracking.",
                href: "/online-invoicing-software",
                label: "Online Invoicing Software",
              },
            ].map((ind) => (
              <div
                key={ind.title}
                className="rounded-2xl bg-white border border-[#E5EAF1] p-5 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#172033]">{ind.title}</h3>
                  <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">{ind.desc}</p>
                </div>
                <Link
                  href={ind.href}
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  <span>{ind.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison Table */}
        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-5">
          <h2
            className="text-xl sm:text-2xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            How MyOwnBillBook Compares for Small Businesses
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF1] text-[#667085]">
                  <th className="py-3 px-3 font-semibold">Capability</th>
                  <th className="py-3 px-3 font-semibold text-[#2563EB]">MyOwnBillBook</th>
                  <th className="py-3 px-3 font-semibold">Basic Mobile Billing Apps</th>
                  <th className="py-3 px-3 font-semibold">Legacy Desktop Accounting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1] text-[#334155]">
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Billing &amp; GST Compliance</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">B2B/B2C, E-Invoice, E-Way Bill, GSTR-1/3B/2B</td>
                  <td className="py-3 px-3">Basic GST billing</td>
                  <td className="py-3 px-3">Full GST compliance</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Inventory &amp; Multi-Godown</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">Real-time godown stock &amp; transfers</td>
                  <td className="py-3 px-3">Basic item stock</td>
                  <td className="py-3 px-3">Multi-godown desktop</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">POS &amp; Thermal Printing</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">Built-in barcode POS, 58mm/80mm &amp; A4/A5</td>
                  <td className="py-3 px-3">Thermal on select plans</td>
                  <td className="py-3 px-3">Requires add-on setup</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Double-Entry Accounting</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">Automated Trial Balance, P&amp;L &amp; Rojmel</td>
                  <td className="py-3 px-3">Basic cash/party summary</td>
                  <td className="py-3 px-3">Requires accounting training</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Cloud vs. Offline Access</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">Cloud sync + PWA offline fallback</td>
                  <td className="py-3 px-3">Mobile offline / sync</td>
                  <td className="py-3 px-3">Desktop-bound</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Pricing &amp; Trial</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">30-day free trial + transparent monthly/annual plans</td>
                  <td className="py-3 px-3">Freemium / annual</td>
                  <td className="py-3 px-3">Higher annual license</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-[#172033]">Customer Support</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">Phone, Email &amp; WhatsApp (EN &amp; GU)</td>
                  <td className="py-3 px-3">Ticket / phone</td>
                  <td className="py-3 px-3">Partner / dealer support</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Transparent Pricing & Genuine Customer Testimonials */}
        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <SmallBusinessPricingAndTestimonials />
        </div>

        {/* Trust, Company Info & Transparent Trial */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-4">
            <h2
              className="text-xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Built &amp; Supported in India by Paneliya Technology
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              MyOwnBillBook is developed by Paneliya Technology (Ahmedabad, Gujarat) with dedicated phone, email, and WhatsApp onboarding support for Indian small businesses. Start with a 30-day free trial and view transparent monthly and annual subscription plans anytime.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#334155]">
              <div className="flex items-start gap-2 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-3">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Ahmedabad, Gujarat, India</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-3">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <a href="tel:+918849218118" className="font-medium hover:text-[#2563EB]">
                  +91 88492 18118 
                </a>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-3">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <a href="mailto:support@myownbillbook.com" className="hover:text-[#2563EB] truncate">
                  support@myownbillbook.com
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/#pricing"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                View Transparent Pricing Plans →
              </Link>
              <Link
                href="/login"
                className="text-xs font-semibold text-[#172033] hover:text-[#2563EB]"
              >
                Start 30-Day Free Trial →
              </Link>
            </div>
          </div>

          {/* Topical Authority Links & Free Tools */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-4">
            <h2
              className="text-xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Free Tools &amp; Related Guides
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link href="/gst-calculator" className="text-[#2563EB] font-medium hover:underline">
                  Free Indian GST Calculator (CGST, SGST &amp; IGST)
                </Link>
              </li>
              <li>
                <Link href="/invoice-generator" className="text-[#2563EB] font-medium hover:underline">
                  Free Online Invoice Generator (No Signup)
                </Link>
              </li>
              <li>
                <Link href="/retail-billing-software" className="text-[#2563EB] font-medium hover:underline">
                  Retail Billing Software for Shops &amp; Supermarkets
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/gst-invoice-format-and-mandatory-fields-india"
                  className="text-[#172033] hover:text-[#2563EB]"
                >
                  Guide: GST Invoice Format &amp; 10 Mandatory Fields
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/double-entry-accounting-and-rojmel-for-smes"
                  className="text-[#172033] hover:text-[#2563EB]"
                >
                  Guide: Double-Entry Accounting &amp; Rojmel for SMEs
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/how-to-reduce-overdue-payments-with-invoice-tracking"
                  className="text-[#172033] hover:text-[#2563EB]"
                >
                  Guide: 5 Ways to Reduce Overdue Customer Payments
                </Link>
              </li>
            </ul>
          </div>
        </section>

        {/* FAQs */}
        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-5">
          <h2
            className="text-xl sm:text-2xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 sm:p-5 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-[#172033]">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-2xl bg-[#172033] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Ready to Simplify Your Small Business Billing?
            </h2>
            <p className="text-sm text-slate-300">
              Start your 30-day free trial in 2 minutes and experience GST invoicing, inventory, POS, and accounting in one workspace.
            </p>
          </div>
          <TrackedTrialLink
            location="bottom_cta"
            label="Get Started Free"
            className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors"
          />
        </section>
      </div>
      <MobileStickyTrialCta />
    </PublicSeoShell>
  );
}
