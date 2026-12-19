import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import MarkdownBody from "@/components/MarkdownBody";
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

export default async function AboutPage() {
  const locale = await getLocale();
  const page = getPage("about", locale);
  const c = copy[locale];

  return (
    <>
      <PageHero
        title={page.data.heroTitle}
        subtitle={page.data.heroSubtitle}
        image={page.data.heroImage}
      />

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <MarkdownBody content={page.content} />

        <div className="mt-12 border-l-2 border-brand-500 py-1 pl-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            {page.data.regTitle}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {page.data.regBody}
          </p>
        </div>
      </section>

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
