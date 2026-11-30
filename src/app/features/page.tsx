import type { Metadata } from "next";
import { FeaturesPageClient } from "./features-client";

export const metadata: Metadata = {
  title: "Features — GST Billing, Inventory, POS & Accounting",
  description:
    "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
  alternates: {
    canonical: "https://myownbillbook.com/features",
  },
  openGraph: {
    title: "Features — GST Billing, Inventory, POS & Accounting | MyOwn BillBook",
    description:
      "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
    url: "https://myownbillbook.com/features",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Features — GST Billing, Inventory, POS & Accounting | MyOwn BillBook",
    description:
      "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
  },
};

const featuresBreadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://myownbillbook.com",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Features",
      item: "https://myownbillbook.com/features",
    },
  ],
};

export default function FeaturesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(featuresBreadcrumbSchema) }}
      />
      <FeaturesPageClient />
    </>
  );
}
