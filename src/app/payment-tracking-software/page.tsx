import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["payment-tracking-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Payment Tracking Software – Receivables & Dues | MyOwnBillBook",
  description:
    "Track unpaid invoices, partial payments, vendor dues, and send WhatsApp payment reminders with MyOwnBillBook.",
  path: "/payment-tracking-software",
});

export default function PaymentTrackingSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
