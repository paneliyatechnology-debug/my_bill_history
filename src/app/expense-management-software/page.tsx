import type { Metadata } from "next";
import { SeoLandingPageTemplate } from "@/components/website/seo-landing-page";
import { SEO_LANDING_PAGES } from "@/lib/seo-landing-configs";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const config = SEO_LANDING_PAGES["expense-management-software"];

export const metadata: Metadata = buildSeoMetadata({
  title: "Expense Management Software for Small Business | MyOwnBillBook",
  description:
    "Track business expenses by category, reconcile cash and bank balances, and monitor net profit in real time with MyOwnBillBook.",
  path: "/expense-management-software",
});

export default function ExpenseManagementSoftwarePage() {
  return <SeoLandingPageTemplate config={config} />;
}
