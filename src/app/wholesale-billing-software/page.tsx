import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["wholesale-billing-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Wholesale Billing Software – Party Rates & e-Way Bill | MyOwnBillBook" },
  description:
    "Wholesale & B2B billing software in India with party-wise pricing, credit limits & due dates, delivery challans, e-Way Bills, and multi-godown stock.",
  alternates: { canonical: "https://www.myownbillbook.com/wholesale-billing-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Wholesale Billing Software – Party Rates & e-Way Bill | MyOwnBillBook",
    description:
      "Manage B2B bulk invoicing, credit limits, delivery challans, and e-Way Bills.",
    url: "https://www.myownbillbook.com/wholesale-billing-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function WholesaleBillingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
