import type { Metadata } from "next";
import { GstBillingSolutionPage } from "@/components/landing/solution/gst-billing-solution-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["gst-billing-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "GST Billing Software in India | MyOwnBillBook" },
  description:
    "Best GST billing software in India for B2B & B2C invoices, automatic CGST/SGST/IGST calculation, e-Invoicing, e-Way Bills, and GSTR-1 / GSTR-3B reports.",
  alternates: { canonical: "https://www.myownbillbook.com/gst-billing-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "GST Billing Software in India | MyOwnBillBook",
    description:
      "Create compliant B2B & B2C GST invoices with automatic CGST/SGST/IGST splits and GSTR reports.",
    url: "https://www.myownbillbook.com/gst-billing-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function GstBillingSoftwarePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(config.jsonLd) }}
      />
      <GstBillingSolutionPage />
    </>
  );
}
