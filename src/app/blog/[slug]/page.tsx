import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import MarkdownBody from "@/components/MarkdownBody";
import PostGallery from "@/components/PostGallery";
import PostDocuments from "@/components/PostDocuments";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/content";
import { getLocale } from "@/lib/locale-server";
import { formatPostDate } from "@/lib/format";
import { t } from "@/lib/i18n";

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = getBlogPostBySlug(slug, locale);
  return { title: post?.title ?? "Blog" };
}


export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  const post = getBlogPostBySlug(slug, locale);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/blog" className="text-sm font-semibold text-brand-600 hover:underline">
        &larr; {t(locale, "back_to_blog")}
      </Link>

      <h1 className="mt-6 text-3xl font-semibold text-brand-900 sm:text-4xl">
        {post.title}
      </h1>

      {formatPostDate(post.date, locale) && (
        <div className="mt-4 text-sm text-slate-500">
          <span>{formatPostDate(post.date, locale)}</span>
        </div>
      )}

      {post.image && (
        // Shown whole at its own shape, not cropped to a fixed frame: main
        // images are often event posters with text right up to the edges.
        // width/height only reserve space until the file loads; with height
        // auto in CSS the image's real proportions take over. A tall portrait
        // poster is capped at 80vh and scaled down whole (object-contain).
        <Image
          src={post.image}
          alt=""
          width={1600}
          height={900}
          sizes="(min-width: 640px) 768px, 100vw"
          loading="eager"
          style={{ width: "100%", height: "auto" }}
          className="photo-mono mt-8 block max-h-[80vh] object-contain"
        />
      )}

      {post.photos.length > 0 && (
        <div className="mt-8">
          <PostGallery photos={post.photos} />
        </div>
      )}

      <div className="mt-8">
        <MarkdownBody content={post.content} />
      </div>

      {post.documents.length > 0 && (
        <div className="mt-12 border-t border-brand-900/10 pt-8">
          <PostDocuments documents={post.documents} locale={locale} />
        </div>
      )}
    </article>
  );
}
