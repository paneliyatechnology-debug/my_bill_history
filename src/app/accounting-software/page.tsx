import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["accounting-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Accounting Software for Indian Businesses – Rojmel & P&L | MyOwnBillBook" },
  description:
    "Double-entry accounting software for Indian businesses with automated Party Khatas, Rojmel daybook, bank reconciliation, Trial Balance, P&L, and Balance Sheet.",
  alternates: { canonical: "https://www.myownbillbook.com/accounting-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Accounting Software for Indian Businesses | MyOwnBillBook",
    description:
      "Automated double-entry accounting, Rojmel, Party Ledgers, P&L, and Balance Sheet.",
    url: "https://www.myownbillbook.com/accounting-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function AccountingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
