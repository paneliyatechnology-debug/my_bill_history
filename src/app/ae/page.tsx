import type { Metadata } from "next";
import { RegionalLandingPage } from "@/components/website/regional-landing-page";
import { getIntlHreflangMap, INTL_REGIONS } from "@/lib/intl-regions";
import { buildSeoMetadata } from "@/lib/seo-metadata";

const region = INTL_REGIONS.ae;

export const metadata: Metadata = buildSeoMetadata({
  title: region.title,
  description: region.description,
  path: "/ae",
  locale: region.ogLocale,
  languages: getIntlHreflangMap(),
});

export default function AeRegionPage() {
  return <RegionalLandingPage region={region} />;
}
