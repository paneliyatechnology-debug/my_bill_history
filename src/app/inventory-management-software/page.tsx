import type { Metadata } from "next";
import { InventoryManagementSolutionPage } from "@/components/landing/solution/inventory-management-solution-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["inventory-management-software"];

export const metadata: Metadata = withDefaultSocialImages({
  title: { absolute: "Inventory Management Software India | MyOwnBillBook" },
  description:
    "Indian inventory management software with multi-godown stock tracking, batch & expiry alerts, FIFO valuation, and barcode SKU management.",
  alternates: { canonical: "https://www.myownbillbook.com/inventory-management-software" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Inventory Management Software – Multi-Godown & Batch | MyOwnBillBook",
    description:
      "Track live stock across godowns with batch/expiry alerts and stock transfers.",
    url: "https://www.myownbillbook.com/inventory-management-software",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function InventoryManagementSoftwarePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(config.jsonLd) }}
      />
      <InventoryManagementSolutionPage />
    </>
  );
}
