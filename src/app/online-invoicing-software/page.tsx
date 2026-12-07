import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["online-invoicing-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Online Invoicing Software – Create & Share Invoices | MyOwnBillBook",
  description:
    "Send professional GST and non-GST invoices online with WhatsApp sharing, UPI QR codes, and payment tracking.",
  path: "/online-invoicing-software",
});

export default function OnlineInvoicingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
