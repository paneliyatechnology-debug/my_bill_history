import type { Metadata } from "next";
import { HomePageClient } from "./home-client";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

export const metadata: Metadata = withDefaultSocialImages({
  title: {
    absolute: "MyOwn BillBook — GST Billing, Inventory & Accounting Software",
  },
  description:
    "Generate statutory Indian GST invoices, manage multi-godown inventory, run barcode POS billing, and automate double-entry accounting in English & Gujarati.",
  alternates: {
    canonical: "https://www.myownbillbook.com/",
  },
  openGraph: {
    title: "MyOwn BillBook — GST Billing, Inventory & Accounting Software",
    description:
      "Generate statutory Indian GST invoices, manage multi-godown inventory, run barcode POS billing, and automate double-entry accounting in English & Gujarati.",
    url: "https://www.myownbillbook.com/",
    siteName: "MyOwn BillBook",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MyOwn BillBook — GST Billing, Inventory & Accounting Software",
    description:
      "Generate statutory Indian GST invoices, manage multi-godown inventory, run barcode POS billing, and automate double-entry accounting in English & Gujarati.",
  },
});

const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.myownbillbook.com/#software",
      name: "MyOwn BillBook",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Windows, Android, iOS, Cloud",
      url: "https://www.myownbillbook.com",
      description:
        "Indian GST billing, multi-godown inventory management, barcode POS counter, and double-entry accounting software.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.myownbillbook.com/#pricing",
      },
      featureList: [
        "Statutory Indian GST Invoicing (B2B, B2C, SEZ)",
        "Automated E-Invoicing & E-Way Bill Generation",
        "Multi-Godown Inventory & Stock Transfers",
        "Barcode POS Billing Counter",
        "Double-Entry Accounting & Rojmel (Daybook)",
        "Automated WhatsApp Payment Reminders",
        "Bilingual English & Gujarati Interface",
      ],
      author: {
        "@id": "https://www.myownbillbook.com/#organization",
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.myownbillbook.com/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is MyOwnBillBook?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "MyOwnBillBook is a comprehensive cloud-enabled accounting, GST billing, inventory, and POS platform engineered specifically for Indian SMEs, retailers, wholesalers, and manufacturers.",
          },
        },
        {
          "@type": "Question",
          name: "Can I create GST and non-GST invoices?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can generate statutory GST tax invoices (B2B, B2C, SEZ, reverse charge) with automated CGST/SGST/IGST tax splits, as well as non-GST estimate slips, bill of supply, and cash memos.",
          },
        },
        {
          "@type": "Question",
          name: "Can I manage multiple godowns?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can configure multiple warehouses or godowns, track item-level real-time stock per location, and create internal stock transfer vouchers.",
          },
        },
        {
          "@type": "Question",
          name: "Does MyOwnBillBook support purchase management?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Record supplier bills, scan paper invoices via AI camera OCR scanner, manage purchase returns (debit notes), and track supplier payment balances.",
          },
        },
        {
          "@type": "Question",
          name: "Can I manage customer and supplier outstanding balances?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Detailed ledger khatas for every customer and supplier let you track ageing balances, set credit limits, and send WhatsApp payment reminders.",
          },
        },
        {
          "@type": "Question",
          name: "Can I generate Profit & Loss and Balance Sheet reports?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Operating on double-entry bookkeeping rules, MyOwnBillBook compiles Profit & Loss Statements, Balance Sheets, Trial Balances, Cash Flow, and Daybooks in real time.",
          },
        },
        {
          "@type": "Question",
          name: "Does it support POS billing?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. A built-in Point of Sale (POS) counter interface supports barcode scanning, keyboard shortcuts, thermal roll printing (58mm/80mm), and split cash/UPI/card tender collection.",
          },
        },
        {
          "@type": "Question",
          name: "Is there a free trial?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. We offer a full 30-day free trial with no credit card required to explore features, test billing, scan purchases, and evaluate reporting.",
          },
        },
        {
          "@type": "Question",
          name: "Does MyOwnBillBook support Gujarati?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. MyOwnBillBook provides native bilingual support for English and Gujarati across menus, billing terms, and reports.",
          },
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData) }}
      />
      <HomePageClient />
    </>
  );
}
