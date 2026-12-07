"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 sm:p-6 bg-[#F7F9FC]">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-[#E5EAF1] p-6 sm:p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] mb-5">
          <svg
            className="w-8 h-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 mb-3">
          404 · Page Not Found
        </span>

        <h1
          className="text-2xl font-bold text-[#172033] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          We couldn&apos;t find that page
        </h1>

        <p className="mt-3 text-sm text-[#667085] leading-relaxed">
          The page or record you requested may have moved, been deleted, or the URL may contain a typo. Explore our popular tools and pages below.
        </p>

        <div className="mt-6 pt-5 border-t border-[#E5EAF1] space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/"
              className="flex items-center justify-center py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors"
            >
              Go to Home
            </Link>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex items-center justify-center py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium text-[#172033] bg-[#F7F9FC] hover:bg-slate-100 border border-[#E5EAF1] transition-colors cursor-pointer"
            >
              Go Back
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
            <Link
              href="/features"
              className="py-2 px-2.5 rounded-lg bg-[#F7F9FC] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#2563EB] border border-[#E5EAF1] transition-colors"
            >
              Features
            </Link>
            <Link
              href="/gst-calculator"
              className="py-2 px-2.5 rounded-lg bg-[#F7F9FC] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#2563EB] border border-[#E5EAF1] transition-colors"
            >
              GST Calculator
            </Link>
            <Link
              href="/invoice-generator"
              className="py-2 px-2.5 rounded-lg bg-[#F7F9FC] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#2563EB] border border-[#E5EAF1] transition-colors"
            >
              Invoice Tool
            </Link>
            <Link
              href="/blog"
              className="py-2 px-2.5 rounded-lg bg-[#F7F9FC] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#2563EB] border border-[#E5EAF1] transition-colors"
            >
              Blog & Guides
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
