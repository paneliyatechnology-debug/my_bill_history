import { MetadataRoute } from "next";
import { BLOG_AUTHORS, BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/blog-data";
import { SITE_URL } from "@/lib/seo-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-07T00:00:00.000Z");

  const corePages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about-us`, lastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/desktop`, lastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/solutions`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/features`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/gst-calculator`, lastModified, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/invoice-generator`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/gst-invoice-generator`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/profit-calculator`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/inventory-calculator`, lastModified, changeFrequency: "weekly", priority: 0.85 },
  ];

  const landingPages: MetadataRoute.Sitemap = [
    "gst-billing-software",
    "free-billing-software",
    "online-billing-software",
    "accounting-software",
    "inventory-management-software",
    "pos-billing-software",
    "retail-billing-software",
    "restaurant-billing-software",
    "wholesale-billing-software",
    "billing-software-for-small-business",
    "small-business-accounting-software",
    "online-invoicing-software",
    "expense-management-software",
    "payment-tracking-software",
    "quotation-software",
    "delivery-challan",
  ].map((slug) => ({
    url: `${SITE_URL}/${slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const intlPages: MetadataRoute.Sitemap = ["in", "us", "uk", "ae"].map((code) => ({
    url: `${SITE_URL}/${code}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const blogEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...Object.keys(BLOG_CATEGORIES).map((cat) => ({
      url: `${SITE_URL}/blog/category/${cat}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...Object.keys(BLOG_AUTHORS).map((author) => ({
      url: `${SITE_URL}/blog/author/${author}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...BLOG_POSTS.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  return [...corePages, ...landingPages, ...intlPages, ...blogEntries];
}
