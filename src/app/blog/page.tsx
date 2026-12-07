import type { Metadata } from "next";
import Link from "next/link";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { BLOG_AUTHORS, BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/blog-data";
import { buildSeoMetadata } from "@/lib/seo-metadata";
import { buildBreadcrumbSchema } from "@/lib/seo-schema";

export const metadata: Metadata = buildSeoMetadata({
  title: "GST Billing, Inventory & Accounting Blog | MyOwnBillBook",
  description:
    "Practical guides on Indian GST invoicing, CGST/SGST/IGST calculation, multi-godown inventory, double-entry accounting, and cash flow management.",
  path: "/blog",
});

const blogIndexJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ]),
  ],
};

export default function BlogIndexPage() {
  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogIndexJsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#2563EB]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">
              Blog
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]">
            Guides &amp; Resources
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#172033] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            MyOwnBillBook Blog: GST, Inventory &amp; Accounting Guides
          </h1>
          <p className="text-sm sm:text-base text-[#667085] leading-relaxed">
            Actionable guides for Indian retailers, wholesalers, and small businesses on statutory GST billing, stock control, and double-entry bookkeeping.
          </p>
        </header>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {Object.values(BLOG_CATEGORIES).map((cat) => (
            <Link
              key={cat.slug}
              href={`/blog/category/${cat.slug}`}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E5EAF1] hover:border-[#2563EB] text-xs font-semibold text-[#172033] hover:text-[#2563EB] transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => {
            const cat = BLOG_CATEGORIES[post.category];
            const author = BLOG_AUTHORS[post.authorSlug];
            return (
              <article
                key={post.slug}
                className="bg-white rounded-2xl border border-[#E5EAF1] p-6 flex flex-col justify-between space-y-4 shadow-2xs hover:border-[#BFDBFE] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#667085]">
                    <Link
                      href={`/blog/category/${post.category}`}
                      className="font-semibold text-[#2563EB] hover:underline"
                    >
                      {cat?.name}
                    </Link>
                    <span>{post.readingMinutes} min read</span>
                  </div>
                  <h2
                    className="text-lg font-bold text-[#172033] leading-snug"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    <Link href={`/blog/${post.slug}`} className="hover:text-[#2563EB]">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                    {post.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5EAF1] flex items-center justify-between text-xs text-[#667085]">
                  <Link
                    href={`/blog/author/${post.authorSlug}`}
                    className="hover:text-[#172033] font-medium"
                  >
                    {author?.name}
                  </Link>
                  <time dateTime={post.updatedAt}>{post.updatedAt}</time>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </PublicSeoShell>
  );
}
