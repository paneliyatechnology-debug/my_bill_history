import type { Metadata } from "next";
import { DesktopPage } from "../../components/landing/desktop/desktop-page";

export const metadata: Metadata = {
  title: "Billing Software for PC | MyOwnBillBook Desktop App",
  description:
    "Download MyOwnBillBook desktop billing software for PC. Create GST invoices in seconds, work offline, manage inventory, e-invoicing, e-way bills, and reports.",
  alternates: {
    canonical: "/desktop",
  },
  openGraph: {
    title: "Billing Software for PC | MyOwnBillBook Desktop App",
    description:
      "Fast, reliable GST billing software for Windows & PC with offline billing, multi-user access, OCR scanner, and real-time reports.",
    type: "website",
    url: "/desktop",
  },
};

export default function DesktopRoutePage() {
  return <DesktopPage />;
}
