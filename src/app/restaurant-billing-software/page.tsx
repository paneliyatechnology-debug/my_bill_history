import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["restaurant-billing-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Restaurant Billing Software India – POS & Thermal Receipt | MyOwnBillBook",
  description:
    "Fast restaurant and cafe POS billing software with 58mm/80mm thermal printing, GST billing, split payments, and daily cash closing.",
  path: "/restaurant-billing-software",
});

export default function RestaurantBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
