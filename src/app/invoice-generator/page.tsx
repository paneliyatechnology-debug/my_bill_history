import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { InvoiceGeneratorClient } from "@/components/tools/invoice-generator-client";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["invoice-generator"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "GST Invoice Generator – Create & Print Tax Invoices | MyOwnBillBook" },
  description:
    "Generate professional A4, A5, and thermal GST invoices with UPI QR codes, HSN summaries, and instant PDF/WhatsApp sharing in English & Gujarati.",
  alternates: { canonical: "https://www.myownbillbook.com/invoice-generator" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "GST Invoice Generator – Create & Print Tax Invoices | MyOwnBillBook",
    description:
      "Create and print GST tax invoices with UPI QR codes and custom themes.",
    url: "https://www.myownbillbook.com/invoice-generator",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function InvoiceGeneratorPage() {
  return (
    <SeoLandingPageTemplate
      config={config}
      toolSlot={<InvoiceGeneratorClient defaultGstMode={false} />}
    />
  );
}
