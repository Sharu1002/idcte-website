"use client";

import { useState } from "react";
import BlogCard, { type BlogCardPost } from "@/components/BlogCard";
import { t, type Locale } from "@/lib/i18n";

type Filter = "all" | "press-release";

export default function BlogGrid({
  posts,
  locale = "en",
}: {
  posts: BlogCardPost[];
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
          <BlogCard key={post.slug} post={post} locale={locale} />
        ))}
      </div>
    </div>
  );
}
