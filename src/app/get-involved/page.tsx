import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import MarkdownBody from "@/components/MarkdownBody";
import Button from "@/components/Button";
import { getPage, getWaysToHelp } from "@/lib/content";
import { getLocale } from "@/lib/locale-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Get Involved",
  description: "Join IDCTE as a volunteer, advocate, or partner organization.",
};

export default async function GetInvolvedPage() {
  const locale = await getLocale();
  const page = getPage("get-involved", locale);
  const ways = getWaysToHelp(locale);

  return (
    <>
      <PageHero
        title={page.data.heroTitle}
        subtitle={page.data.heroSubtitle}
        image={page.data.heroImage}
        // Slightly taller and framed low, so the audience shows as well as the speaker.
        heightClassName="h-[48vh] min-h-[340px] sm:h-[56vh] sm:min-h-[400px]"
        imageClassName="object-[50%_70%]"
        overlayClassName="bg-gradient-to-t from-black/75 via-black/10 to-black/20 sm:bg-gradient-to-tr sm:from-black/80 sm:via-black/15 sm:to-black/10"
      />

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <MarkdownBody content={page.content} />
      </section>

      <section className="bg-brand-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={t(locale, "ways_to_help")}
            title={t(locale, "how_you_can_get_involved")}
            light
          />
          {/* Hairline rules between the columns, as in the reference. They sit
              on the dividers rather than around each item, so the four points
              read as one row rather than four separate boxes. */}
          <div className="mt-14 grid gap-y-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-white/20">
            {ways.map((way) => (
              <div key={way.title} className="px-0 text-center lg:px-8">
                <h3 className="text-xl font-semibold leading-snug text-white">
                  {way.title}
                </h3>
                <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-white/70">
                  {way.description}
                </p>
                {way.href && (
                  <div className="mt-6">
                    <Button href={way.href} variant="ghost-light">
                      {way.href === "/donate"
                        ? t(locale, "donate")
                        : t(locale, "learn_more")}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-brand-900 sm:text-3xl">
            {t(locale, "ready_to_join_us")}
          </h2>
          <p className="mt-4 text-slate-600">
            {t(locale, "reach_out_help")}
          </p>
          <div className="mt-8">
            <Button href="/contact" variant="primary">
              {t(locale, "contact_us")}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
