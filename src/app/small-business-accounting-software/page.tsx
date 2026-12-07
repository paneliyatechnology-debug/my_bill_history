import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["small-business-accounting-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Small Business Accounting & Bookkeeping Software India | MyOwnBillBook",
  description:
    "Simple bookkeeping for Indian small business owners. Track daily cash & bank flows, party udhaar, expenses, and monthly profit without accounting jargon.",
  path: "/small-business-accounting-software",
});

export default function SmallBusinessAccountingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
