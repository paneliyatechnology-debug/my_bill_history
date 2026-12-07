import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.myownbillbook.com"
).replace(/\/+$/, "");
export const SITE_NAME = "MyOwn BillBook";
export const DEFAULT_OG_IMAGE_URL = `${SITE_URL}/opengraph-image`;

export const DEFAULT_OG_IMAGE = {
  url: DEFAULT_OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: "MyOwn BillBook — GST Billing, Inventory & Accounting Software",
};

export const DEFAULT_TWITTER_IMAGES = [DEFAULT_OG_IMAGE_URL];

function resolveTitleText(title: Metadata["title"]): string | undefined {
  if (!title) return undefined;
  if (typeof title === "string") return title;
  if ("absolute" in title && title.absolute) return title.absolute;
  if ("default" in title && title.default) return title.default;
  return undefined;
}

/**
 * Ensures route metadata includes the shared OpenGraph and Twitter social
 * preview image without overwriting existing title, description, canonical,
 * locale, or robots settings.
 */
export function withDefaultSocialImages(metadata: Metadata): Metadata {
  const ogTitle = metadata.openGraph?.title ?? resolveTitleText(metadata.title);
  const ogDescription = metadata.openGraph?.description ?? metadata.description ?? undefined;

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: metadata.openGraph?.images ?? [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...metadata.twitter,
      images: metadata.twitter?.images ?? DEFAULT_TWITTER_IMAGES,
    },
  };
}

export interface BuildSeoMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  locale?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
  languages?: Record<string, string>;
}

/**
 * Builds standardized Next.js Metadata with canonical URL, Open Graph,
 * Twitter Card, robots directives, and optional hreflang alternates.
 */
export function buildSeoMetadata({
  title,
  description,
  path,
  keywords,
  locale = "en_IN",
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  noIndex = false,
  languages,
}: BuildSeoMetadataOptions): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = normalizedPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;

  return withDefaultSocialImages({
    title: { absolute: title },
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      ...(languages && Object.keys(languages).length > 0 ? { languages } : {}),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale,
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      ...(type === "article" && authors ? { authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  });
}
