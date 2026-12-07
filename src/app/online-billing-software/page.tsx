import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["online-billing-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Online Billing Software India – Cloud GST Billing | MyOwnBillBook",
  description:
    "Cloud-based online billing software for Indian businesses with multi-user access, GST invoicing, and real-time sync.",
  path: "/online-billing-software",
});

export default function OnlineBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
