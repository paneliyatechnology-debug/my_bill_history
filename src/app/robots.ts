import { MetadataRoute } from "next";

const PUBLIC_SEO_PATHS = [
  "/",
  "/features",
  "/gst-calculator",
  "/gst-billing-software",
  "/invoice-generator",
  "/inventory-management-software",
  "/pos-billing-software",
  "/accounting-software",
  "/retail-billing-software",
  "/wholesale-billing-software",
  "/billing-software-for-small-business",
  "/quotation-software",
  "/delivery-challan",
];

const PRIVATE_DISALLOW = [
  "/api/",
  "/login",
  "/dashboard",
  "/settings/",
  "/super-admin/",
  "/app/",
  "/finance/",
  "/masters/",
  "/accounting/",
  "/sales/",
  "/purchases/",
  "/inventory/",
  "/reports/",
  "/gst/",
  "/payroll/",
  "/pos/",
  "/expenses/",
  "/cash-bank/",
  "/online-orders/",
  "/manufacturing/",
  "/vouchers/",
  "/sms-marketing",
  "/activity-logs",
  "/data-import",
  "/copy-code",
  "/pricing-settings",
  "/portal/",
  "/e-invoices/",
  "/Billing_API_Collection.json",
  "/MyBill_History_Complete_API_Collection.json",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [...PUBLIC_SEO_PATHS, "/manifest.json"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Googlebot",
        allow: PUBLIC_SEO_PATHS,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Bingbot",
        allow: PUBLIC_SEO_PATHS,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Applebot",
        allow: PUBLIC_SEO_PATHS,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: [...PUBLIC_SEO_PATHS, "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "ChatGPT-User",
        allow: [...PUBLIC_SEO_PATHS, "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "PerplexityBot",
        allow: [...PUBLIC_SEO_PATHS, "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "ClaudeBot",
        allow: [...PUBLIC_SEO_PATHS, "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "GPTBot",
        allow: [...PUBLIC_SEO_PATHS, "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: "https://myownbillbook.com/sitemap.xml",
    host: "https://myownbillbook.com",
  };
}
