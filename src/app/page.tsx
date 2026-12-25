import type { Metadata } from "next";
import { HomePageClient } from "./home-client";
import { withDefaultSocialImages } from "@/lib/seo-metadata";

export const metadata: Metadata = withDefaultSocialImages({
  title: {
    absolute: "MyOwnBillBook — GST Billing, Inventory & Accounting Software",
  },
  description:
    "MyOwnBillBook is India's smart GST billing, AI purchase bill scanning, POS counter, multi-godown inventory, and double-entry accounting software. Try free today.",
  keywords: [
    "MyOwnBillBook",
    "GST Billing Software",
    "GST Invoicing Software India",
    "Inventory Management Software",
    "POS Billing Software",
    "AI Purchase Bill Scanning",
    "Accounting Software for Small Business",
    "WhatsApp Payment Reminders",
    "Free Billing Software India",
    "E-Invoicing Software",
  ],
  alternates: {
    canonical: "https://www.myownbillbook.com/",
    languages: {
      "en-IN": "https://www.myownbillbook.com/",
      "en-US": "https://www.myownbillbook.com/us",
      "en-GB": "https://www.myownbillbook.com/uk",
      "en-AE": "https://www.myownbillbook.com/ae",
      "x-default": "https://www.myownbillbook.com/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "MyOwnBillBook — GST Billing, Inventory & Accounting Software",
    description:
      "Generate GST & non-GST invoices, scan purchase bills with AI, run barcode POS billing, manage multi-godown stock, and track payments automatically.",
    url: "https://www.myownbillbook.com/",
    siteName: "MyOwnBillBook",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MyOwnBillBook — GST Billing, Inventory & Accounting Software",
    description:
      "Generate GST & non-GST invoices, scan purchase bills with AI, run barcode POS billing, manage multi-godown stock, and track payments automatically.",
  },
});

const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.myownbillbook.com/",
        },
      ],
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.myownbillbook.com/#software",
      name: "MyOwnBillBook",
      alternateName: "MyOwn BillBook",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "GST Billing, Accounting & Inventory Software",
      operatingSystem: "Web, Windows, Android, iOS, Cloud",
      url: "https://www.myownbillbook.com/",
      screenshot:
        "https://www.myownbillbook.com/images/home/hero/hero-dashboard-3d.webp",
      description:
        "Indian GST billing, AI purchase bill scanning, multi-godown inventory management, barcode POS counter, and double-entry accounting software.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.myownbillbook.com/#download-app",
      },
      featureList: [
        "Quick Invoice Creation (GST & Non-GST)",
        "Custom Invoice Templates",
        "AI-Powered Purchase Bill Scanning",
        "Fast Barcode POS Billing Counter",
        "Multi-Godown Inventory & Stock Tracking",
        "Smart Automated WhatsApp, Email & SMS Reminders",
        "Real-Time Profit & Loss and Balance Sheet Reports",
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
          name: "What is MyOwnBillBook ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "MyOwnBillBook is a modern billing and inventory management solution designed for retailers, wholesalers and distributors. It helps you create bills, manage inventory, track sales and grow your business effortlessly.",
          },
        },
        {
          "@type": "Question",
          name: "How can I get started?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sign up in seconds with your mobile number, add your business GST details, upload your products or parties in bulk, and start creating professional GST invoices right away.",
          },
        },
        {
          "@type": "Question",
          name: "What are the key features?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "MyOwnBillBook includes GST & non-GST invoicing, AI-powered purchase bill scanning, fast barcode POS billing, multi-godown inventory tracking, automated WhatsApp payment reminders, and real-time P&L and Balance Sheet reports.",
          },
        },
        {
          "@type": "Question",
          name: "Is my data secure?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Your business data is protected with SSL encryption, automatic cloud backups, and strict role-based access controls so only authorized team members can view or edit records.",
          },
        },
        {
          "@type": "Question",
          name: "Can I contact support?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Our dedicated 7-day support team helps you with 100% free complete account setup, invoice customisation, data upload, and staff training via phone, WhatsApp, and live product demos.",
          },
        },
        {
          "@type": "Question",
          name: "Do you offer a free trial?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. You can start with a free trial to explore GST billing, AI purchase scanning, POS counter checkout, and smart payment collections before choosing a plan.",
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
