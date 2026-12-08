import type { Metadata } from "next";
import { IntroductionPage } from "../../components/landing/introduction-page";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

export const metadata: Metadata = withDefaultSocialImages({
  title: "Features & Tour",
  description:
    "Explore GST billing, multi-godown inventory, POS counter, e-invoicing and accounting features built for Indian SMEs.",
  alternates: {
    canonical: "https://www.myownbillbook.com/intro",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Features & Tour | MyOwn BillBook",
    description:
      "Explore GST billing, multi-godown inventory, POS counter, e-invoicing and accounting features built for Indian SMEs.",
    url: "https://www.myownbillbook.com",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
});

export default function IntroRoute() {
  return <IntroductionPage />;
}
