import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "../context/auth-context";
import { AppShell } from "../components/layout/app-shell";
import { PwaRegister } from "../components/pwa-register";
import { GoogleAnalytics } from "../components/analytics/google-analytics";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGES } from "../lib/seo-metadata";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const notoSansGujarati = localFont({
  src: [
    {
      path: "../fonts/noto-sans-gujarati-gujarati-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../fonts/noto-sans-gujarati-latin-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-noto-gujarati",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.myownbillbook.com"),
  title: {
    default: "MyOwn BillBook — GST Billing & Accounting Software",
    template: "%s | MyOwn BillBook",
  },
  description:
    "Fast, statutory Indian GST billing, inventory, POS counter, e-invoicing & accounting software in English & Gujarati. Start free trial today.",
  applicationName: "MyOwn BillBook",
  authors: [{ name: "Paneliya Technology", url: "https://www.myownbillbook.com" }],
  generator: "Next.js",
  keywords: [
    "GST Billing Software",
    "GST Invoicing Software India",
    "Accounting Software for Small Business",
    "Inventory Management Software",
    "E-Invoicing Software GST",
    "E-Way Bill Generation",
    "Gujarati Billing Software",
    "Online Billing App India",
    "POS Billing Software",
    "Barcode Billing Software",
    "Double Entry Accounting",
    "Daybook Rojmel App",
    "Paneliya Technology",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "MyOwn BillBook — GST Billing & Accounting Software",
    description:
      "Fast GST billing, POS counter, instant bill scanning, inventory and double-entry accounting in English and Gujarati.",
    type: "website",
    locale: "en_IN",
    siteName: "MyOwn BillBook",
    url: "https://www.myownbillbook.com",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "MyOwn BillBook — GST Billing & Accounting Software",
    description:
      "Fast GST billing, POS counter, instant bill scanning, inventory and double-entry accounting in English and Gujarati.",
    images: DEFAULT_TWITTER_IMAGES,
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
  category: "finance",
  verification: {
    google: "googlefda1867c59daf15c",
    other: {
      "msvalidate.01": "959503E8804EEBB1B76C2EA294817EBE",
    },
  },
};

const structuredSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.myownbillbook.com/#website",
      url: "https://www.myownbillbook.com",
      name: "MyOwn BillBook",
      description:
        "Indian GST billing, invoicing, inventory management & double-entry accounting software.",
      publisher: {
        "@id": "https://www.myownbillbook.com/#organization",
      },
      inLanguage: ["en-IN", "gu-IN"],
    },
    {
      "@type": "Organization",
      "@id": "https://www.myownbillbook.com/#organization",
      name: "Paneliya Technology",
      url: "https://www.myownbillbook.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.myownbillbook.com/logo-full.png",
        width: 818,
        height: 192,
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-74001-99999",
        email: "support@myownbillbook.com",
        contactType: "customer service",
        availableLanguage: ["English", "Gujarati", "Hindi"],
        areaServed: "IN",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      sameAs: [
        "https://www.facebook.com/myownbillbook",
        "https://twitter.com/myownbillbook",
        "https://www.linkedin.com/company/myownbillbook",
        "https://www.instagram.com/myownbillbook",
        "https://www.youtube.com/@myownbillbook",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${manrope.variable} ${ibmPlexMono.variable} ${notoSansGujarati.variable} scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(window.location.pathname==="/"&&localStorage.getItem("billing_auth_token")){document.documentElement.classList.add("mob-has-session");}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredSchema) }}
        />
      </head>
      <body className="antialiased min-h-screen bg-[#F7F9FC] text-[#172033]">
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
        <PwaRegister />
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
