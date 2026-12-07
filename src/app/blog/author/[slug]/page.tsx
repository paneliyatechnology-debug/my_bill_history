import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicSeoShell } from "@/components/website/public-seo-shell";
import { BLOG_AUTHORS, getBlogPostsByAuthor } from "@/lib/blog-data";
import { buildSeoMetadata } from "@/lib/seo-metadata";

export async function generateStaticParams() {
  return Object.keys(BLOG_AUTHORS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = BLOG_AUTHORS[slug];
  if (!author) {
    return buildSeoMetadata({
      title: "Author Not Found | MyOwnBillBook",
      description: "Author profile not found.",
      path: `/blog/author/${slug}`,
      noIndex: true,
    });
  }
  return buildSeoMetadata({
    title: `${author.name} — Author Profile | MyOwnBillBook`,
    description: author.bio,
    path: `/blog/author/${author.slug}`,
  });
}

export default async function BlogAuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = BLOG_AUTHORS[slug];
  if (!author) notFound();
  const posts = getBlogPostsByAuthor(slug);

  return (
    <PublicSeoShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#667085]">
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="hover:text-[#2563EB]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog" className="hover:text-[#2563EB]">Blog</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-[#172033] font-medium" aria-current="page">{author.name}</li>
          </ol>
        </nav>

        <header className="bg-white rounded-2xl border border-[#E5EAF1] p-6 sm:p-8 space-y-2">
          <div className="text-xs font-semibold text-[#2563EB]">{author.role}</div>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#172033]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {author.name}
          </h1>
          <p className="text-sm text-[#667085] leading-relaxed">{author.bio}</p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-[#172033]">
            Articles by {author.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="bg-white rounded-2xl border border-[#E5EAF1] hover:border-[#2563EB] p-5 space-y-2 transition-colors"
              >
                <div className="text-xs text-[#667085]">{post.updatedAt} · {post.readingMinutes} min read</div>
                <div className="text-base font-bold text-[#172033]">{post.title}</div>
                <p className="text-xs text-[#667085]">{post.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicSeoShell>
  );
}
