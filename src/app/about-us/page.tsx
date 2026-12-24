import type { Metadata } from "next";
import { AboutUsPage } from "../../components/landing/about/about-us-page";

export const metadata: Metadata = {
  title: "About Us | MyOwnBillBook — Built for Business. Built for Bharat.",
  description:
    "Learn how MyOwnBillBook empowers millions of Indian MSMEs with simple, reliable GST billing, inventory management, and accounting software.",
  alternates: {
    canonical: "/about-us",
  },
  openGraph: {
    title: "About Us | MyOwnBillBook — Built for Business. Built for Bharat.",
    description:
      "MyOwnBillBook simplifies GST billing, accounting, inventory, and payments for millions of Indian MSMEs.",
    type: "website",
    url: "/about-us",
  },
};

export default function AboutUsRoutePage() {
  return <AboutUsPage />;
}
