import type { Metadata } from "next";
import { GstBillingSolutionPage } from "@/components/landing/solution/gst-billing-solution-page";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "GST Billing & Invoicing Solution | MyOwnBillBook" },
  description:
    "Create GST and non-GST invoices, customise bill details and designs, automate calculations, record payments and print or share invoices - all in one place.",
  alternates: { canonical: "https://www.myownbillbook.com/gst-billing-software" },
});

export default function SolutionsPage() {
  return <GstBillingSolutionPage />;
}
