import type { Metadata } from "next";
import { MyownbillbookLanding } from "../../components/landing/myownbillbook-landing";

export const metadata: Metadata = {
  title: "Rojmel & GST Billing",
  description:
    "Fast GST billing, POS counter, inventory management and double-entry accounting for retailers, wholesalers, and distributors.",
  alternates: {
    canonical: "https://www.myownbillbook.com/rojmek",
  },
  robots: {
    index: false,
    follow: true,
  },
  icons: { icon: "/favicon.ico" },
};

export default function MyownbillbookPage() {
  return <MyownbillbookLanding />;
}
