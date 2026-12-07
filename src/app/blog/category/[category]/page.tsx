import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { BLOG_CATEGORIES, getBlogPostsByCategory } from "@/lib/blog-data";
import { buildSeoMetadata } from "@/lib/seo-metadata";

export async function generateStaticParams() {
  return Object.keys(BLOG_CATEGORIES).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = BLOG_CATEGORIES[category];
  if (!cat) {
    return buildSeoMetadata({
      title: "Category Not Found | MyOwnBillBook",
      description: "Blog category not found.",
      path: `/blog/category/${category}`,
      noIndex: true,
    });
  }
  return buildSeoMetadata({
    title: `${cat.name} Articles & Guides | MyOwnBillBook Blog`,
    description: cat.description,
    path: `/blog/category/${cat.slug}`,
  });
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = BLOG_CATEGORIES[category];
  if (!cat) notFound();
  const posts = getBlogPostsByCategory(category);

  return (
    <PublicSeoShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="hover:text-[#2563EB]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog" className="hover:text-[#2563EB]">Blog</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">{cat.name}</li>
          </ol>
        </nav>

        <header className="max-w-3xl space-y-2">
          <h1
            className="text-3xl font-bold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {cat.name}
          </h1>
          <p className="text-sm sm:text-base text-[#667085]">{cat.description}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="bg-white rounded-2xl border border-[#E5EAF1] p-6 space-y-3"
            >
              <div className="text-xs text-[#667085]">{post.readingMinutes} min read</div>
              <h2 className="text-lg font-bold text-[#172033]">
                <Link href={`/blog/${post.slug}`} className="hover:text-[#2563EB]">
                  {post.title}
                </Link>
              </h2>
              <p className="text-xs sm:text-sm text-[#667085]">{post.description}</p>
            </article>
          ))}
        </div>
      </div>
    </PublicSeoShell>
  );
}
