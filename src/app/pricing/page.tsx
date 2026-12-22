import type { Metadata } from "next";
import { PricingPage } from "../../components/landing/pricing/pricing-page";

export const metadata: Metadata = {
  title:
    "MyOwnBillBook Pricing Plans | Affordable GST Billing & Inventory Software",
  description:
    "Compare MyOwnBillBook desktop and mobile pricing plans for Indian small businesses. Start a trial with GST invoicing, e-Way bills, online store, and Tally export.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "MyOwnBillBook Pricing Plans | GST Billing & Inventory Software",
    description:
      "Flexible Desktop and Mobile plans for Indian businesses — GST invoicing, e-Invoicing, e-Way bills, and multi-device sync.",
    type: "website",
    url: "/pricing",
  },
};

export default function PricingRoutePage() {
  return <PricingPage />;
}
