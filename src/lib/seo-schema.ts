import { SITE_URL } from "./seo-metadata";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildFaqSchema(faqs: Array<{ q: string; a: string }>) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function buildSoftwareApplicationSchema({
  name,
  description,
  path,
  featureList,
  applicationCategory = "BusinessApplication",
}: {
  name: string;
  description: string;
  path: string;
  featureList: string[];
  applicationCategory?: string;
}) {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name,
    applicationCategory,
    operatingSystem: "Web, Windows, Android, iOS, Cloud",
    url,
    description,
    featureList,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/#pricing`,
    },
    author: { "@id": `${SITE_URL}/#organization` },
  };
}

export function buildWebApplicationSchema({
  name,
  description,
  path,
  applicationCategory = "FinanceApplication",
}: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@type": "WebApplication",
    "@id": `${url}#app`,
    name,
    url,
    applicationCategory,
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript for interactive calculation",
    description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function buildArticleSchema({
  headline,
  description,
  path,
  datePublished,
  dateModified,
  authorName,
  authorUrl,
  section,
  keywords,
}: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  authorUrl: string;
  section: string;
  keywords: string[];
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline,
    description,
    image: [`${SITE_URL}/opengraph-image`],
    datePublished,
    dateModified,
    articleSection: section,
    keywords: keywords.join(", "),
    author: {
      "@type": "Person",
      name: authorName,
      url: authorUrl,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: "en-IN",
  };
}

export function buildHowToSchema({
  name,
  description,
  path,
  steps,
}: {
  name: string;
  description: string;
  path: string;
  steps: Array<{ name: string; text: string }>;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@type": "HowTo",
    "@id": `${url}#howto`,
    name,
    description,
    step: steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
