import { MetadataRoute } from "next";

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
        allow: ["/", "/features", "/manifest.json"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/features"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Bingbot",
        allow: ["/", "/features"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/features", "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: ["/", "/features", "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/features", "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/features", "/llms.txt"],
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: "https://myownbillbook.com/sitemap.xml",
    host: "https://myownbillbook.com",
  };
}
