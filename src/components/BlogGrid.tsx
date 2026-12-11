"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

export type BlogGridPost = {
  slug: string;
  title: string;
  published: string;
  /** Optional: a post without a main image gets a text-only card. */
  image?: string;
  summary?: string;
  pressRelease: boolean;
};

type Filter = "all" | "press-release";

export default function BlogGrid({
  posts,
  locale = "en",
}: {
  posts: BlogGridPost[];
  locale?: Locale;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible =
    filter === "press-release" ? posts.filter((p) => p.pressRelease) : posts;

  // No point offering the filter when nothing is tagged as a press release yet.
  const hasPressReleases = posts.some((p) => p.pressRelease);

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: t(locale, "view_all") },
    { id: "press-release", label: t(locale, "press_release") },
  ];

  return (
    <div>
      {hasPressReleases && (
        <div className="flex flex-wrap items-center gap-2 border-b border-brand-900/15 pb-6">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={active}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-600 text-white"
                    : "text-brand-900 hover:bg-brand-50 hover:text-brand-600"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => (
          <article key={post.slug} className="group flex flex-col">
            {post.image && (
              <Link
                href={`/blog/${post.slug}`}
                tabIndex={-1}
                aria-hidden
                className="relative block aspect-[4/3] overflow-hidden bg-neutral-200"
              >
                {/* Images are a mix of photos and event posters, so each is shown
                    whole (object-contain) and a blurred copy of itself fills
                    whatever the frame has left over. */}
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="scale-110 object-cover opacity-80 blur-2xl"
                />
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
            )}

            {/* Neutral grey panel with the site's navy for text, so the
                photographs carry the colour. */}
            <div className="flex flex-1 flex-col bg-neutral-100 px-5 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {post.pressRelease && (
                  <>
                    <span>{t(locale, "press_release")}</span>
                    <span aria-hidden>&bull;</span>
                  </>
                )}
                {post.published && <span>{post.published}</span>}
              </div>

              <h3 className="mt-3 text-xl leading-tight text-brand-900 sm:text-2xl">
                <Link href={`/blog/${post.slug}`} className="hover:text-brand-600">
                  {post.title}
                </Link>
              </h3>

              {post.summary && (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {post.summary}
                </p>
              )}

              <Link
                href={`/blog/${post.slug}`}
                className="mt-auto inline-flex items-center gap-1.5 self-start pt-5 text-xs font-semibold uppercase tracking-wide text-brand-900 hover:text-brand-600"
              >
                {t(locale, "read_more")}
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
                <span className="sr-only">: {post.title}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
