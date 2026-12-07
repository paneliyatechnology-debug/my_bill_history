# MyOwnBillBook — Technical SEO Checklist

- [x] **Unique `<title>` & `<meta name="description">`** on every public page via Next.js Metadata API (`buildSeoMetadata` / `withDefaultSocialImages`).
- [x] **Self-referencing canonical URLs** on every public page.
- [x] **Open Graph & Twitter Cards** (`summary_large_image`) with dynamic 1200x630 `/opengraph-image`.
- [x] **Dynamic `sitemap.xml`** (`src/app/sitemap.ts`) covering all public landing pages, free tools, blog posts, categories, authors, and regional pages.
- [x] **Correct `robots.txt`** (`src/app/robots.ts`) allowing public SEO paths + `/llms.txt` and disallowing all private app paths (`/dashboard`, `/sales/`, `/home/`, `/app/`, `/api/`, etc.).
- [x] **`X-Robots-Tag: noindex, nofollow, noarchive`** in `next.config.mjs` for all private workspace routes.
- [x] **Custom `not-found.tsx`** returning proper 404 UX with links to `/`, `/features`, `/gst-calculator`, `/invoice-generator`, and `/blog`.
- [x] **301 Redirects** in `next.config.mjs` (`/Myownbillbook` -> `/`, `/small-business-accounting` -> `/small-business-accounting-software`).
- [x] **Subpage Navigation Fixed** in `Navbar.tsx` and `Footer.tsx` so all public pages are interlinked with zero orphan pages.
- [x] **Structured Data (JSON-LD)** via `src/lib/seo-schema.ts` (`Organization`, `WebSite`, `SoftwareApplication`, `WebApplication`, `BreadcrumbList`, `FAQPage`, `Article`, `HowTo`).
- [x] **International `hreflang`** (`en-IN`, `en-US`, `en-GB`, `en-AE`, `x-default`) restricted strictly to actual localized equivalents (`/in`, `/us`, `/uk`, `/ae`).
- [x] **Consent-aware Analytics** (`src/components/analytics/google-analytics.tsx`) supporting GA4, GTM, Microsoft Clarity, and Google Consent Mode v2.
