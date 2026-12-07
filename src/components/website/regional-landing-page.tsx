import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Globe } from "lucide-react";
import { PublicSeoShell } from "./public-seo-shell";
import { INTL_REGIONS, type IntlRegionConfig } from "@/lib/intl-regions";
import { buildBreadcrumbSchema } from "@/lib/seo-schema";

export function RegionalLandingPage({ region }: { region: IntlRegionConfig }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: region.countryName, path: `/${region.code}` },
      ]),
    ],
  };

  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="hover:text-[#2563EB]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">
              {region.countryName} ({region.currency})
            </li>
          </ol>
        </nav>

        <header className="space-y-5 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{region.countryName} Edition · {region.currency} ({region.currencySymbol})</span>
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#172033] tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {region.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
            {region.subtitle}
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {region.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-xs sm:text-sm text-[#172033]">
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" aria-hidden="true" />
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/login"
              className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center gap-2"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/invoice-generator"
              className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#E5EAF1] text-[#172033] text-sm font-medium inline-flex items-center"
            >
              Try Free Invoice Generator
            </Link>
          </div>
        </header>

        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-3">
          <h2
            className="text-xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Localized Tax &amp; Currency Support ({region.taxSystem})
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">{region.taxSummary}</p>
        </section>

        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-3">
          <h2 className="text-base font-semibold text-[#172033]">
            Available Regional Editions
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {Object.values(INTL_REGIONS).map((r) => (
              <Link
                key={r.code}
                href={`/${r.code}`}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  r.code === region.code
                    ? "bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]"
                    : "bg-[#F7F9FC] border-[#E5EAF1] text-[#172033] hover:border-[#2563EB]"
                }`}
              >
                {r.countryName} ({r.currency})
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicSeoShell>
  );
}
