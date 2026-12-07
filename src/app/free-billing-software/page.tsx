import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["free-billing-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Free Billing Software for Small Business India | MyOwnBillBook",
  description:
    "Create GST and non-GST bills, track party balances, and share PDF invoices on WhatsApp with MyOwnBillBook free billing software.",
  path: "/free-billing-software",
});

export default function FreeBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
