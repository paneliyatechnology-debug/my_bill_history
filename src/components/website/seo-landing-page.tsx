import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { PublicSeoShell } from "./public-seo-shell";

export interface SeoLandingConfig {
  slug: string;
  breadcrumbLabel: string;
  badge: string;
  h1: string;
  subtitle: string;
  directAnswerTitle: string;
  directAnswer: string;
  screenshot?: {
    src: string;
    alt: string;
    aspectClass: string;
  };
  capabilitiesHeading: string;
  capabilities: Array<{
    title: string;
    description: string;
  }>;
  highlights: string[];
  faqs: Array<{
    q: string;
    a: string;
  }>;
  relatedLinks: Array<{
    href: string;
    label: string;
  }>;
  jsonLd: Record<string, unknown>;
}

export function SeoLandingPageTemplate({
  config,
  toolSlot,
}: {
  config: SeoLandingConfig;
  toolSlot?: React.ReactNode;
}) {
  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(config.jsonLd) }}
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
              {config.breadcrumbLabel}
            </li>
          </ol>
        </nav>

        {/* Hero Section */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className={config.screenshot ? "lg:col-span-6 space-y-5" : "lg:col-span-10 space-y-5"}>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
              {config.badge}
            </span>
            <h1
              className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#172033] tracking-tight leading-[1.15]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {config.h1}
            </h1>
            <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
              {config.subtitle}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {config.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-[#172033]">
                  <span className="w-5 h-5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/gst-calculator"
                className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#E5EAF1] text-[#172033] text-sm font-medium inline-flex items-center transition-colors"
              >
                Free GST Calculator
              </Link>
            </div>
          </div>

          {config.screenshot && (
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#E5EAF1] bg-white p-3 shadow-lg">
                <div className={`relative rounded-xl border border-[#E5EAF1] overflow-hidden ${config.screenshot.aspectClass}`}>
                  <Image
                    src={config.screenshot.src}
                    alt={config.screenshot.alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          )}
        </header>

        {toolSlot}

        {/* Concise Direct Answer for AI Search & Quick Readers */}
        <section className="rounded-2xl bg-white border border-[#E5EAF1] p-6 sm:p-8 shadow-2xs space-y-2">
          <h2
            className="text-lg sm:text-xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {config.directAnswerTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
            {config.directAnswer}
          </p>
        </section>

        {/* Capabilities Grid */}
        <section className="space-y-5">
          <h2
            className="text-2xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {config.capabilitiesHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {config.capabilities.map((cap) => (
              <div
                key={cap.title}
                className="rounded-2xl bg-white border border-[#E5EAF1] p-5 space-y-2 shadow-2xs"
              >
                <h3 className="text-base font-semibold text-[#172033]">{cap.title}</h3>
                <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-4">
          <h2
            className="text-xl sm:text-2xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {config.faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-4 space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-semibold text-[#172033]">
                  {faq.q}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Links & CTA */}
        <section className="rounded-2xl bg-[#172033] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2
              className="text-xl sm:text-2xl font-semibold"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Ready to streamline your business with MyOwnBillBook?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Built by Paneliya Technology (Ahmedabad, Gujarat) for Indian businesses in English
              and Gujarati.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs">
              {config.relatedLinks.map((lnk) => (
                <Link key={lnk.href} href={lnk.href} className="text-blue-300 hover:underline">
                  {lnk.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login"
              className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center justify-center transition-colors"
            >
              Start 30-Day Free Trial
            </Link>
            <Link
              href="/#pricing"
              className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium inline-flex items-center justify-center border border-white/20 transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </section>
      </div>
    </PublicSeoShell>
  );
}
