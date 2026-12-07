"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Calendar } from "lucide-react";
import { trackSeoEvent } from "@/lib/analytics-events";
import { PricingSection } from "./PricingSection";
import { TestimonialsSection } from "./TestimonialsSection";

const BookDemoModal = dynamic(
  () => import("@/components/landing/book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false },
);

export function TrackedTrialLink({
  location,
  label = "Start 30-Day Free Trial",
  className,
}: {
  location: string;
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href="/login"
      onClick={() => {
        trackSeoEvent("signup_click", {
          page: "/billing-software-for-small-business",
          location,
        });
        trackSeoEvent("free_trial_started", {
          page: "/billing-software-for-small-business",
          location,
        });
      }}
      className={
        className ||
        "h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
      }
    >
      <span>{label}</span>
      <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Link>
  );
}

export function HeroCroActions() {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <TrackedTrialLink location="hero" />
        <button
          type="button"
          onClick={() => {
            trackSeoEvent("demo_request_click", {
              page: "/billing-software-for-small-business",
              location: "hero",
            });
            setIsDemoOpen(true);
          }}
          className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#E5EAF1] text-[#172033] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <span>Request Demo</span>
        </button>
        <Link
          href="/invoice-generator"
          className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#E5EAF1] text-[#172033] text-sm font-medium inline-flex items-center transition-colors"
        >
          Free Invoice Generator
        </Link>
      </div>
      {isDemoOpen && (
        <BookDemoModal
          isOpen={isDemoOpen}
          onClose={() => setIsDemoOpen(false)}
          lang="en"
        />
      )}
    </>
  );
}

export function SmallBusinessPricingAndTestimonials() {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <>
      <div id="pricing">
        <PricingSection
          lang="en"
          onOpenDemo={() => {
            trackSeoEvent("demo_request_click", {
              page: "/billing-software-for-small-business",
              location: "pricing",
            });
            setIsDemoOpen(true);
          }}
        />
      </div>
      <TestimonialsSection lang="en" />
      {isDemoOpen && (
        <BookDemoModal
          isOpen={isDemoOpen}
          onClose={() => setIsDemoOpen(false)}
          lang="en"
        />
      )}
    </>
  );
}

export function MobileStickyTrialCta() {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5EAF1] px-4 py-2.5 flex items-center gap-2.5 shadow-lg">
        <TrackedTrialLink
          location="mobile_sticky"
          label="Start Free Trial"
          className="flex-1 h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
        />
        <button
          type="button"
          onClick={() => {
            trackSeoEvent("demo_request_click", {
              page: "/billing-software-for-small-business",
              location: "mobile_sticky",
            });
            setIsDemoOpen(true);
          }}
          className="h-10 px-3.5 rounded-xl border border-[#E5EAF1] bg-white text-[#172033] text-xs font-medium cursor-pointer"
        >
          Request Demo
        </button>
      </div>
      {isDemoOpen && (
        <BookDemoModal
          isOpen={isDemoOpen}
          onClose={() => setIsDemoOpen(false)}
          lang="en"
        />
      )}
    </>
  );
}
