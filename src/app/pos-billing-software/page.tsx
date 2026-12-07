import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["pos-billing-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "POS Billing Software – Barcode & Thermal Print | MyOwnBillBook" },
  description:
    "Fast retail POS billing software with barcode scanning, 58mm/80mm thermal receipt printing, split Cash/UPI payments, and live stock sync.",
  alternates: { canonical: "https://www.myownbillbook.com/pos-billing-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "POS Billing Software – Barcode & Thermal Print | MyOwnBillBook",
    description:
      "Barcode POS counter billing with thermal receipts and split Cash/UPI checkout.",
    url: "https://www.myownbillbook.com/pos-billing-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function PosBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
