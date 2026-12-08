import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import {
  BLOG_AUTHORS,
  BLOG_CATEGORIES,
  BLOG_POSTS,
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from "@/lib/blog-data";
import { buildSeoMetadata, SITE_URL } from "@/lib/seo-metadata";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildHowToSchema,
} from "@/lib/seo-schema";

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return buildSeoMetadata({
      title: "Article Not Found | MyOwnBillBook",
      description: "The requested blog article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }
  const author = BLOG_AUTHORS[post.authorSlug];
  return buildSeoMetadata({
    title: `${post.seoTitle ?? post.title} | MyOwnBillBook`,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authors: author ? [author.name] : undefined,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const category = BLOG_CATEGORIES[post.category];
  const author = BLOG_AUTHORS[post.authorSlug];
  const related = getRelatedBlogPosts(post, 3);

  const articleSchema = buildArticleSchema({
    headline: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    authorName: author?.name || "MyOwnBillBook Editorial Team",
    authorUrl: `${SITE_URL}/blog/author/${post.authorSlug}`,
    section: category?.name || "GST & Billing",
    keywords: post.keywords,
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    ...buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      ...(category
        ? [{ name: category.name, path: `/blog/category/${category.slug}` }]
        : []),
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
  };

  const howToSchema = post.howToSteps
    ? {
        "@context": "https://schema.org",
        ...buildHowToSchema({
          name: post.title,
          description: post.description,
          path: `/blog/${post.slug}`,
          steps: post.howToSteps,
        }),
      }
    : null;

  return (
    <PublicSeoShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {howToSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
        />
      )}

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#2563EB]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="hover:text-[#2563EB]">
                Blog
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={`/blog/category/${category.slug}`}
                    className="hover:text-[#2563EB]"
                  >
                    {category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium truncate max-w-xs" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>

        <header className="space-y-4 border-b border-[#E5EAF1] pb-6">
          {category && (
            <Link
              href={`/blog/category/${category.slug}`}
              className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB]"
            >
              {category.name}
            </Link>
          )}
          <h1
            className="text-3xl sm:text-4xl font-bold text-[#172033] tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {post.title}
          </h1>
          <p className="text-base text-[#475569] leading-relaxed">{post.description}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#667085]">
            {author && (
              <span>
                By{" "}
                <Link
                  href={`/blog/author/${author.slug}`}
                  className="font-semibold text-[#172033] hover:text-[#2563EB]"
                >
                  {author.name}
                </Link>
              </span>
            )}
            <span>Published: <time dateTime={post.publishedAt}>{post.publishedAt}</time></span>
            <span>Updated: <time dateTime={post.updatedAt}>{post.updatedAt}</time></span>
            {post.lastReviewed && (
              <span>Last Reviewed: <time dateTime={post.lastReviewed}>{post.lastReviewed}</time></span>
            )}
            <span>{post.readingMinutes} min read</span>
          </div>
        </header>

        {post.screenshot && (
          <div className="rounded-2xl border border-[#E5EAF1] bg-white p-3 shadow-xs">
            <div className="relative rounded-xl border border-[#E5EAF1] overflow-hidden aspect-[1024/592]">
              <Image
                src={post.screenshot.src}
                alt={post.screenshot.alt}
                fill
                sizes="(min-width: 1024px) 840px, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        )}

        <div className="space-y-8">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2
                className="text-xl sm:text-2xl font-semibold text-[#172033]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {section.heading}
              </h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#334155]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {post.sources && post.sources.length > 0 && (
          <section className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF1] p-4 space-y-2 text-xs text-[#475569]">
            <h3 className="font-semibold text-[#172033]">Authoritative Primary Sources</h3>
            <ul className="list-disc pl-5 space-y-1">
              {post.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2563EB] hover:underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {post.relatedTool && (
          <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#172033]">
                Put this guide into practice
              </h3>
              <p className="text-xs sm:text-sm text-[#475569]">
                Use our free browser tool or start a MyOwnBillBook trial.
              </p>
            </div>
            <Link
              href={post.relatedTool.href}
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold shrink-0"
            >
              {post.relatedTool.label}
            </Link>
          </div>
        )}

        {/* Related Articles */}
        <section className="pt-6 border-t border-[#E5EAF1] space-y-4">
          <h2
            className="text-xl font-semibold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Related Articles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="rounded-xl bg-white border border-[#E5EAF1] hover:border-[#2563EB] p-4 space-y-2 transition-colors"
              >
                <div className="text-[11px] font-semibold text-[#2563EB]">
                  {BLOG_CATEGORIES[rel.category]?.name}
                </div>
                <div className="text-sm font-semibold text-[#172033] leading-snug">
                  {rel.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </PublicSeoShell>
  );
}
