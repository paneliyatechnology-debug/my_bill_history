import type { Metadata } from "next";
import { FeaturesPageClient } from "./features-client";

export const metadata: Metadata = {
  title: "Features — GST Billing, Inventory, POS & Accounting",
  description:
    "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
  alternates: {
    canonical: "https://www.myownbillbook.com/features",
  },
  openGraph: {
    title: "Features — GST Billing, Inventory, POS & Accounting | MyOwn BillBook",
    description:
      "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
    url: "https://www.myownbillbook.com/features",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.myownbillbook.com/opengraph-image",
        width: 1200,
        height: 630,
        alt: "MyOwn BillBook — GST Billing, Inventory & Accounting Software",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Features — GST Billing, Inventory, POS & Accounting | MyOwn BillBook",
    description:
      "Explore all MyOwn BillBook modules: GST invoicing, e-invoicing, e-way bills, barcode POS counter, multi-godown inventory, AI bill scanner, and double-entry accounting.",
    images: ["https://www.myownbillbook.com/opengraph-image"],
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
      item: "https://www.myownbillbook.com",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Features",
      item: "https://www.myownbillbook.com/features",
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
