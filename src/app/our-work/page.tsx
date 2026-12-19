import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import MarkdownBody from "@/components/MarkdownBody";
import AchievementGrid from "@/components/AchievementGrid";
import Button from "@/components/Button";
import { getPage, getPillars, getAchievements } from "@/lib/content";
import { getLocale } from "@/lib/locale-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "IDCTE presses governments and international bodies to act, and teaches people about the history and rights of Eelam Tamils.",
};

export default async function OurWorkPage() {
  const locale = await getLocale();
  const page = getPage("our-work", locale);
  const pillars = getPillars(locale);
  const achievements = getAchievements(locale);

  return (
    <>
      <PageHero
        title={page.data.heroTitle}
        subtitle={page.data.heroSubtitle}
        image={page.data.heroImage}
      />

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <MarkdownBody content={page.content} />
      </section>

      <section className="bg-brand-900 py-20">
        <div className="mx-auto max-w-4xl space-y-14 px-4 sm:px-6 lg:px-8">
          {pillars.map((pillar, i) => (
            <div key={pillar.id} className="grid gap-4 border-t border-white/15 pt-10 first:border-t-0 first:pt-0 sm:grid-cols-[auto_1fr]">
              <span className="font-display text-4xl font-semibold text-brand-400">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-2xl font-semibold text-white">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-white/75">
                  {pillar.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {page.data.gspTitle && (
        <section className="bg-brand-50/60 py-20">
          <div className="mx-auto max-w-[42rem] px-4 sm:px-6 lg:px-0">
            <SectionHeading title={page.data.gspTitle} />
            <div className="mt-10 text-lg">
              <MarkdownBody content={page.data.gspBody ?? ""} />
            </div>
            {page.data.gspLinkUrl && page.data.gspLinkText && (
              <div className="mt-9 text-center">
                <Button href={page.data.gspLinkUrl} variant="outline">
                  {page.data.gspLinkText}
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={t(locale, "impact")} title={page.data.achievementsTitle} align="center" />
        <div className="mt-12">
          <AchievementGrid items={achievements} />
        </div>
      </section>

      <section className="bg-brand-900 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-white sm:text-3xl">
            {t(locale, "want_part_of_work")}
          </h2>
          <div className="mt-8">
            <Button href="/get-involved" variant="primary">
              {t(locale, "get_involved")}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
