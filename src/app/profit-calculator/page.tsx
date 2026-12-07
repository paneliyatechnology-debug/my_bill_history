import type { Metadata } from "next";
import Link from "next/link";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { ProfitCalculatorClient } from "@/components/tools/profit-calculator-client";
import { buildSeoMetadata, SITE_URL } from "@/lib/seo-metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo-schema";

export const metadata: Metadata = buildSeoMetadata({
  title: "Profit Margin & Markup Calculator Online | MyOwnBillBook",
  description:
    "Calculate gross profit margin, net profit, markup percentage, and total revenue for your products instantly with our free online profit calculator.",
  path: "/profit-calculator",
  keywords: [
    "Profit Calculator",
    "Profit Margin Calculator",
    "Markup Calculator",
    "Gross Margin Calculator India",
  ],
});

const FAQS = [
  {
    q: "What is the difference between profit margin and markup?",
    a: "Profit margin is profit divided by selling price, whereas markup is profit divided by cost price. For example, an item bought at ₹500 and sold at ₹750 has ₹250 profit—a 33.33% gross margin and a 50% markup.",
  },
  {
    q: "How do I calculate net profit?",
    a: "Subtract both the product cost price and any direct operating expenses (shipping, packaging, commission) from your selling price.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Profit Calculator", path: "/profit-calculator" },
    ]),
    buildWebApplicationSchema({
      name: "MyOwnBillBook Profit Margin & Markup Calculator",
      description:
        "Free online profit calculator for gross margin, net margin, markup percentage, and unit profitability.",
      path: "/profit-calculator",
    }),
    buildFaqSchema(FAQS),
  ],
};

export default function ProfitCalculatorPage() {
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
              Profit Calculator
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            Free Business Tool
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#172033] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Profit Margin &amp; Markup Calculator
          </h1>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
            Instantly compute gross margin, net profit per unit, markup percentage, and total batch profitability without signup.
          </p>
        </header>

        <ProfitCalculatorClient />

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
            <Link href="/gst-calculator" className="text-[#2563EB] font-medium hover:underline">
              GST Calculator →
            </Link>
            <Link href="/inventory-calculator" className="text-[#2563EB] font-medium hover:underline">
              Inventory Calculator →
            </Link>
            <Link href="/accounting-software" className="text-[#2563EB] font-medium hover:underline">
              Explore Accounting Software →
            </Link>
            <span className="text-[#667085]">({SITE_URL.replace("https://", "")})</span>
          </div>
        </section>
      </div>
    </PublicSeoShell>
  );
}
