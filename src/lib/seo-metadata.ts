import type { Metadata } from "next";

export const DEFAULT_OG_IMAGE_URL = "https://myownbillbook.com/opengraph-image";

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

