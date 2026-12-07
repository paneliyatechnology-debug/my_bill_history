import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { InvoiceGeneratorClient } from "@/components/tools/invoice-generator-client";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["gst-invoice-generator"];

export const metadata: Metadata = buildSeoMetadata({
  title: "GST Invoice Generator Online – Free Tax Invoice Maker | MyOwnBillBook",
  description:
    "Create and print Indian GST tax invoices online with automatic CGST, SGST, IGST calculation and HSN/SAC codes—no signup required.",
  path: "/gst-invoice-generator",
});

export default function GstInvoiceGeneratorPage() {
  return (
    <SeoLandingPageTemplate
      config={config}
      toolSlot={<InvoiceGeneratorClient defaultGstMode={true} />}
    />
  );
}
