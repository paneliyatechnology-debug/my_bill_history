import type { Metadata } from "next";
import Link from "next/link";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { InventoryCalculatorClient } from "@/components/tools/inventory-calculator-client";
import { buildSeoMetadata } from "@/lib/seo-metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo-schema";

export const metadata: Metadata = buildSeoMetadata({
  title: "Inventory Calculator – EOQ, Reorder Point & Safety Stock | MyOwnBillBook",
  description:
    "Calculate Economic Order Quantity (EOQ), Reorder Point (ROP), and Safety Stock levels to prevent stockouts and reduce holding costs.",
  path: "/inventory-calculator",
  keywords: [
    "Inventory Calculator",
    "EOQ Calculator",
    "Reorder Point Calculator",
    "Safety Stock Calculator",
  ],
});

const FAQS = [
  {
    q: "What is Economic Order Quantity (EOQ)?",
    a: "EOQ is the ideal purchase order quantity that minimizes total inventory costs by balancing ordering costs and annual holding costs.",
  },
  {
    q: "When should I reorder stock?",
    a: "Place a new supplier order when your available stock drops to or below the Reorder Point (Average Daily Sales × Lead Time + Safety Stock).",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Inventory Calculator", path: "/inventory-calculator" },
    ]),
    buildWebApplicationSchema({
      name: "MyOwnBillBook Inventory EOQ & Reorder Calculator",
      description:
        "Free online inventory calculator for Economic Order Quantity (EOQ), safety stock, and reorder point.",
      path: "/inventory-calculator",
    }),
    buildFaqSchema(FAQS),
  ],
};

export default function InventoryCalculatorPage() {
  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#2563EB]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">
              Inventory Calculator
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            Free Stock Tool
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#172033] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Inventory EOQ, Reorder Point &amp; Safety Stock Calculator
          </h1>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
            Optimize your warehouse purchasing with instant Economic Order Quantity, safety buffer, and reorder point calculations.
          </p>
        </header>

        <InventoryCalculatorClient />

        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-4">
          <h2
            className="text-xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#172033]">{f.q}</h3>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-3 text-xs">
            <Link href="/inventory-management-software" className="text-[#2563EB] font-medium hover:underline">
              Inventory Management Software →
            </Link>
            <Link href="/profit-calculator" className="text-[#2563EB] font-medium hover:underline">
              Profit Calculator →
            </Link>
            <Link href="/wholesale-billing-software" className="text-[#2563EB] font-medium hover:underline">
              Wholesale Billing Software →
            </Link>
          </div>
        </section>
      </div>
    </PublicSeoShell>
  );
}
