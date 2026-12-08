import type { Metadata } from "next";
import Link from "next/link";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { GstCalculatorClient } from "@/components/gst-calculator/gst-calculator-client";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

export const metadata: Metadata = withDefaultSocialImages({
  title: {
    absolute: "Free GST Calculator India (CGST, SGST) | MyOwnBillBook",
  },
  description:
    "Calculate GST instantly with our free GST calculator. Calculate inclusive and exclusive GST, CGST, SGST, IGST and total invoice value using Indian GST rates.",
  keywords: [
    "GST Calculator",
    "GST calculator India",
    "GST calculator online",
    "GST inclusive calculator",
    "GST exclusive calculator",
    "CGST SGST calculator",
    "IGST calculator",
    "GST calculation formula",
    "GST calculator 5 percent",
    "GST calculator 12 percent",
    "GST calculator 18 percent",
    "GST calculator 28 percent",
  ],
  alternates: {
    canonical: "https://www.myownbillbook.com/gst-calculator",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title:
      "GST Calculator – Calculate GST, CGST, SGST & IGST Online | MyOwnBillBook",
    description:
      "Calculate GST instantly with our free GST calculator. Calculate inclusive and exclusive GST, CGST, SGST, IGST and total invoice value using Indian GST rates.",
    url: "https://www.myownbillbook.com/gst-calculator",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "GST Calculator – Calculate GST, CGST, SGST & IGST Online | MyOwnBillBook",
    description:
      "Calculate GST instantly with our free GST calculator for Indian CGST, SGST & IGST.",
  },
});

const gstCalculatorSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.myownbillbook.com/gst-calculator#webpage",
      url: "https://www.myownbillbook.com/gst-calculator",
      name: "GST Calculator – Calculate GST, CGST, SGST & IGST Online | MyOwnBillBook",
      description:
        "Free online Indian GST calculator for inclusive and exclusive GST, CGST, SGST, and IGST calculations.",
      isPartOf: { "@id": "https://www.myownbillbook.com/#website" },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.myownbillbook.com/gst-calculator#breadcrumb",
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
          name: "GST Calculator",
          item: "https://www.myownbillbook.com/gst-calculator",
        },
      ],
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.myownbillbook.com/gst-calculator#app",
      name: "MyOwnBillBook Free GST Calculator",
      url: "https://www.myownbillbook.com/gst-calculator",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript for live interactive mode",
      description:
        "Online Indian GST calculator supporting 0%, 5%, 12%, 18%, and 28% GST rates in exclusive and inclusive modes with CGST, SGST, and IGST breakdown.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.myownbillbook.com/gst-calculator",
      },
      publisher: { "@id": "https://www.myownbillbook.com/#organization" },
    },
  ],
};

const RATE_EXAMPLES = [
  { rate: 5, taxable: "₹1,000.00", gst: "₹50.00", half: "₹25.00", total: "₹1,050.00" },
  { rate: 12, taxable: "₹1,000.00", gst: "₹120.00", half: "₹60.00", total: "₹1,120.00" },
  { rate: 18, taxable: "₹1,000.00", gst: "₹180.00", half: "₹90.00", total: "₹1,180.00" },
  { rate: 28, taxable: "₹1,000.00", gst: "₹280.00", half: "₹140.00", total: "₹1,280.00" },
];

const GST_FAQS = [
  {
    q: "How do I calculate 18% GST on ₹1,000?",
    a: "For GST exclusive pricing, multiply ₹1,000 by 18% (0.18) to get ₹180 GST. For an intra-state sale, this splits into ₹90 CGST and ₹90 SGST. For an inter-state sale, it is ₹180 IGST. The final payable total is ₹1,180.",
  },
  {
    q: "How do I remove GST from an inclusive price?",
    a: "Divide the GST-inclusive amount by (1 + GST Rate / 100) to find the base taxable amount, then subtract the base amount from the inclusive amount. For example, at 18% GST on ₹1,180: Base = 1,180 ÷ 1.18 = ₹1,000, and GST = ₹180.",
  },
  {
    q: "When is CGST + SGST applied instead of IGST?",
    a: "CGST and SGST apply equally (50% each of the total GST rate) on intra-state supplies where the supplier and place of supply are in the same Indian state or union territory. IGST applies on inter-state supplies across different states.",
  },
  {
    q: "Do all goods and services use 5%, 12%, 18%, or 28%?",
    a: "No. These are common calculation slabs, alongside 0% (exempt/zero-rated) and special rates for specific items like gold or precious stones. The legally applicable rate always depends on the item HSN or service SAC classification under GST law.",
  },
  {
    q: "Can I generate GST invoices directly after calculating?",
    a: "Yes. MyOwnBillBook automatically calculates CGST, SGST, IGST, HSN summaries, and e-Way/e-Invoice values on every tax invoice so you do not have to calculate taxes manually.",
  },
];

export default function GstCalculatorPage() {
  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gstCalculatorSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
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
              GST Calculator
            </li>
          </ol>
        </nav>

        {/* Hero Heading */}
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            Free Indian GST Tool
          </span>
          <h1
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#172033] tracking-tight leading-[1.15]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            GST Calculator – Calculate GST, CGST, SGST &amp; IGST Online
          </h1>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
            Instantly compute Indian Goods and Services Tax (GST) for both GST-exclusive and
            GST-inclusive prices. View exact taxable value, CGST + SGST split for intra-state
            billing, or IGST for inter-state supplies.
          </p>
        </header>

        {/* Interactive Calculator */}
        <GstCalculatorClient />

        <p className="text-xs text-[#667085] leading-relaxed">
          Disclaimer: This GST calculator is provided for estimation and calculation assistance.
          Applicable GST rates and CGST/SGST vs. IGST treatment depend on the item or service
          HSN/SAC classification, place of supply, and current GST rules; verify applicable tax
          rates before final invoicing or tax filing.
        </p>

        {/* Server-Rendered SEO & GEO Educational Content */}
        <article className="space-y-10 bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-10 shadow-2xs">
          <section className="space-y-3">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              1. What is GST?
            </h2>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Goods and Services Tax (GST) is India&apos;s unified indirect tax levied on the supply
              of goods and services. It replaced multiple cascading taxes such as VAT, Service Tax,
              and Central Excise. Under GST, tax is collected at each stage of value addition with
              Input Tax Credit (ITC) available to registered businesses.
            </p>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              2. How to Calculate GST (Exclusive vs. Inclusive)
            </h2>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Depending on whether your quoted price already includes tax or not, GST is calculated
              in two ways:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-5 space-y-2">
                <h3 className="text-base font-semibold text-[#172033]">
                  GST Exclusive Formula (Adding GST)
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Use this when you have a base taxable price and want to add GST on top:
                </p>
                <ul className="text-xs sm:text-sm text-[#172033] space-y-1 font-mono bg-white p-3 rounded-lg border border-[#E5EAF1]">
                  <li>GST Amount = (Original Amount × GST Rate) ÷ 100</li>
                  <li>Total Amount = Original Amount + GST Amount</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-5 space-y-2">
                <h3 className="text-base font-semibold text-[#172033]">
                  GST Inclusive Formula (Removing GST)
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Use this when your final MRP or billed price already includes GST and you need the
                  taxable base value:
                </p>
                <ul className="text-xs sm:text-sm text-[#172033] space-y-1 font-mono bg-white p-3 rounded-lg border border-[#E5EAF1]">
                  <li>Base Amount = Inclusive Amount ÷ (1 + GST Rate ÷ 100)</li>
                  <li>GST Amount = Inclusive Amount − Base Amount</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h2
                className="text-xl font-semibold text-[#172033]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                3. How CGST &amp; SGST Are Calculated (Intra-State)
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                When the supplier and buyer are in the same state, the total GST is split equally
                into Central GST (CGST) and State GST (SGST):{" "}
                <strong>CGST = GST Amount ÷ 2</strong> and <strong>SGST = GST Amount ÷ 2</strong>.
              </p>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 text-xs sm:text-sm text-[#172033] space-y-1">
                <p className="font-semibold">Verified Intra-State Example (18% GST):</p>
                <p>Taxable Amount: ₹1,000.00</p>
                <p>GST (18%): ₹180.00 → CGST (9%): ₹90.00 + SGST (9%): ₹90.00</p>
                <p className="font-semibold text-[#2563EB]">Total Invoice Amount: ₹1,180.00</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2
                className="text-xl font-semibold text-[#172033]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                4. How IGST Is Calculated (Inter-State)
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                When goods or services are supplied across state borders (place of supply is in a
                different state), Integrated GST (IGST) applies at the full rate:{" "}
                <strong>IGST = GST Amount</strong> (CGST and SGST are ₹0.00).
              </p>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 text-xs sm:text-sm text-[#172033] space-y-1">
                <p className="font-semibold">Verified Inter-State Example (18% GST):</p>
                <p>Taxable Amount: ₹1,000.00</p>
                <p>IGST (18%): ₹180.00 (CGST: ₹0.00, SGST: ₹0.00)</p>
                <p className="font-semibold text-[#2563EB]">Total Invoice Amount: ₹1,180.00</p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              5. GST Calculation Examples for 5%, 12%, 18% &amp; 28%
            </h2>
            <p className="text-xs sm:text-sm text-[#667085]">
              Below are verified calculations on a ₹1,000.00 taxable base amount. Applicable GST
              rates depend on the product HSN or service SAC code under statutory GST schedules.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[#E5EAF1]">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#F7F9FC] border-b border-[#E5EAF1] text-[#172033]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">GST Rate</th>
                    <th className="py-3 px-4 font-semibold">Taxable Amount</th>
                    <th className="py-3 px-4 font-semibold">Total GST / IGST</th>
                    <th className="py-3 px-4 font-semibold">CGST + SGST (Each)</th>
                    <th className="py-3 px-4 font-semibold">Final Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1] text-[#475569] tabular-nums">
                  {RATE_EXAMPLES.map((row) => (
                    <tr key={row.rate}>
                      <td className="py-3 px-4 font-semibold text-[#172033]">{row.rate}%</td>
                      <td className="py-3 px-4">{row.taxable}</td>
                      <td className="py-3 px-4 font-medium text-[#2563EB]">{row.gst}</td>
                      <td className="py-3 px-4">
                        {row.half} + {row.half}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#172033]">{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4">
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#172033]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              6. Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {GST_FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-4 space-y-1.5"
                >
                  <h3 className="text-sm sm:text-base font-semibold text-[#172033]">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Contextual Internal Links & Product CTA */}
          <section className="rounded-2xl bg-[#172033] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2
                className="text-xl sm:text-2xl font-semibold"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                Automate GST Calculation on Every Invoice with MyOwnBillBook
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Stop calculating CGST, SGST, and IGST manually. Create statutory B2B &amp; B2C GST
                invoices, track godown inventory, and export GSTR-1 &amp; GSTR-3B summaries in
                seconds.
              </p>
              <div className="flex flex-wrap gap-3 pt-2 text-xs">
                <Link href="/gst-billing-software" className="text-blue-300 hover:underline">
                  GST Billing Software
                </Link>
                <Link href="/invoice-generator" className="text-blue-300 hover:underline">
                  GST Invoice Generator
                </Link>
                <Link href="/accounting-software" className="text-blue-300 hover:underline">
                  Accounting Software
                </Link>
                <Link href="/features" className="text-blue-300 hover:underline">
                  All Features
                </Link>
                <Link href="/#pricing" className="text-blue-300 hover:underline">
                  Pricing Plans
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/login"
                className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center justify-center transition-colors"
              >
                Start Free Trial
              </Link>
              <Link
                href="/#pricing"
                className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium inline-flex items-center justify-center border border-white/20 transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </section>
        </article>
      </div>
    </PublicSeoShell>
  );
}
