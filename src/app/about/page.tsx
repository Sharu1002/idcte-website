import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import AboutSections, { AboutRow } from "@/components/AboutSections";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PhotoMarquee from "@/components/PhotoMarquee";
import { getPage, getAboutPhotos } from "@/lib/content";
import { getLocale } from "@/lib/locale-server";

export const metadata: Metadata = {
  title: "About",
  description:
    "IDCTE is a human rights organization founded by Eelam Tamil youth in Copenhagen, advocating for justice, accountability, and self-determination.",
};

const copy = {
  en: {
    whyEyebrow: "Why We Exist",
    photosLabel: "Photos from our meetings",
  },
  ta: {
    whyEyebrow: "நாங்கள் ஏன் இருக்கிறோம்",
    photosLabel: "எங்கள் சந்திப்புகளின் புகைப்படங்கள்",
  },
} as const;

// The history teaser belongs directly before this section, which otherwise
// jumps from 1948 to 2009. If the heading is renamed in the CMS the teaser
// moves to the end of the body instead of disappearing.
const FIGHTING_FOR = "## What We Are Fighting For";

export default async function AboutPage() {
  const locale = await getLocale();
  const page = getPage("about", locale);
  const c = copy[locale];
  const splitAt = page.content.indexOf(FIGHTING_FOR);
  const before = splitAt === -1 ? page.content : page.content.slice(0, splitAt);
  const after = splitAt === -1 ? "" : page.content.slice(splitAt);

  return (
    <>
      <PageHero
        title={page.data.heroTitle}
        subtitle={page.data.heroSubtitle}
        image={page.data.heroImage}
      />

      <AboutSections content={before} locale={locale} centerFirst />

      {page.data.historyTitle && (
        <div className="mx-auto max-w-6xl sm:px-6 lg:px-8">
          <Link
            href="/learn-more/brief-history"
            className="group grid gap-x-12 gap-y-4 bg-brand-900 px-4 py-10 transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 sm:p-10 lg:grid-cols-12 lg:py-12"
          >
            <h2 className="text-3xl uppercase leading-tight text-white text-balance sm:text-4xl lg:col-span-4">{page.data.historyTitle}</h2>
            <div className="lg:col-span-8">
              <p className="max-w-[38rem] text-lg leading-relaxed text-white/85">{page.data.historyTeaser}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-300">
                {page.data.historyLink}
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {after && <AboutSections content={after} locale={locale} />}

      <div className="pb-16 lg:pb-20">
        <AboutRow>
          <dl className="max-w-[42rem] border-t border-brand-900/15 pt-6 leading-relaxed">
            <dt className="font-semibold text-brand-900">{page.data.regTitle}</dt>
            <dd className="mt-1 text-slate-600">{page.data.regBody}</dd>
          </dl>
        </AboutRow>
      </div>

      <section className="border-t border-brand-900/15 bg-brand-900 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">
            {c.whyEyebrow}
          </p>
          <p className="mt-4 text-2xl font-medium leading-snug text-white sm:text-3xl">
            {page.data.whyWeExist}
          </p>
        </div>
      </section>

      <section aria-label={c.photosLabel} className="py-12 lg:py-16">
        <PhotoMarquee photos={getAboutPhotos()} locale={locale} />
      </section>
    </>
  );
}
