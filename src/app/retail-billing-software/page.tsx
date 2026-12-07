import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["retail-billing-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Retail Billing Software for Shops & Supermarkets | MyOwnBillBook" },
  description:
    "Retail billing software for Indian shops and supermarkets with barcode POS checkout, thermal receipts, customer khata, and GST compliance.",
  alternates: { canonical: "https://www.myownbillbook.com/retail-billing-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Retail Billing Software for Shops & Supermarkets | MyOwnBillBook",
    description:
      "Fast barcode POS, thermal receipts, and customer khata for retail shops.",
    url: "https://www.myownbillbook.com/retail-billing-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function RetailBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
