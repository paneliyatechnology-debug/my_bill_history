import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["delivery-challan"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Delivery Challan Software – Dispatch & Convert to Invoice | MyOwnBillBook" },
  description:
    "Generate GST-compliant delivery challans with transport, vehicle, and e-Way Bill details, track warehouse dispatches, and convert to tax invoices.",
  alternates: { canonical: "https://www.myownbillbook.com/delivery-challan" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Delivery Challan Software | MyOwnBillBook",
    description:
      "Track goods dispatches and godown transfers with GST delivery challans.",
    url: "https://www.myownbillbook.com/delivery-challan",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function DeliveryChallanPage() {
  return <SeoLandingPageTemplate config={config} />;
}
