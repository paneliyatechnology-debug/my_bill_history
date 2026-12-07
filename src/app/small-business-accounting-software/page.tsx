import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["small-business-accounting-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Small Business Accounting Software India | MyOwnBillBook",
  description:
    "Automated double-entry accounting software for small businesses with ledgers, Rojmel, P&L, Balance Sheet, and GST reports.",
  path: "/small-business-accounting-software",
});

export default function SmallBusinessAccountingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
