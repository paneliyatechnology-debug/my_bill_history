import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["billing-software-for-small-business"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Billing Software for Small Business in India | MyOwnBillBook" },
  description:
    "Simple GST billing, inventory, expense, and accounting software built for Indian small businesses in English & Gujarati. Start your 30-day free trial.",
  alternates: {
    canonical: "https://www.myownbillbook.com/billing-software-for-small-business",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Billing Software for Small Business in India | MyOwnBillBook",
    description:
      "All-in-one GST billing, inventory, and accounting software for Indian SMEs.",
    url: "https://www.myownbillbook.com/billing-software-for-small-business",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function BillingSoftwareSmallBusinessPage() {
  return <SeoLandingPageTemplate config={config} />;
}
