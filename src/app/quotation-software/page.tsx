import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["quotation-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Quotation & Estimate Software – Convert to GST Invoice | MyOwnBillBook" },
  description:
    "Create itemized business quotations, estimates, and proforma invoices with GST calculations and convert them to tax invoices in one click.",
  alternates: { canonical: "https://www.myownbillbook.com/quotation-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Quotation & Estimate Software | MyOwnBillBook",
    description:
      "Send professional GST quotations and convert them into invoices in one click.",
    url: "https://www.myownbillbook.com/quotation-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function QuotationSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
