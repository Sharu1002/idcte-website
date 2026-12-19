import type { ReactNode } from "react";
import MarkdownBody from "@/components/MarkdownBody";
import type { Locale } from "@/lib/i18n";

/**
 * Lays out the About page body. The text stays one markdown field in the CMS;
 * each "## " section gets its layout from its shape, never from its wording, so
 * editors can rename, reorder or translate sections freely.
 */

type Demand = { term: string; text: string };
type Section = { title: string; body: string };
type Block =
  | { kind: "text"; section: Section }
  | { kind: "demands"; section: Section; demands: Demand[] }
  | { kind: "statements"; sections: Section[] };

const STATEMENT_MAX_LENGTH = 220;

function parseSections(markdown: string): Section[] {
  return markdown
    .split(/^(?=## )/m)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const match = chunk.match(/^## (.+)\n?([\s\S]*)$/);
      return match
        ? { title: match[1].trim(), body: match[2].trim() }
        : { title: "", body: chunk };
    });
}

/** A section that is only a numbered list of "**Term:** text" items. */
function parseDemands(body: string): Demand[] | null {
  const items = body.split(/\n+(?=\d+\. )/);
  const demands = items.map((item) => {
    const match = item.match(/^\d+\. +\*\*(.+?):?\*\*:?\s*([^\n]+(?:\n[ \t]+[^\n]+)*)$/);
    return match && { term: match[1], text: match[2].replace(/\s+/g, " ") };
  });
  return demands.every((d) => d !== null) ? (demands as Demand[]) : null;
}

function isStatement({ title, body }: Section) {
  return (
    title !== "" &&
    body.length > 0 &&
    body.length <= STATEMENT_MAX_LENGTH &&
    !/\n\s*\n|^([-*+]|\d+\.) /m.test(body)
  );
}

function toBlocks(sections: Section[]): Block[] {
  const blocks: Block[] = [];
  for (const section of sections) {
    const demands = parseDemands(section.body);
    const last = blocks[blocks.length - 1];
    if (demands) blocks.push({ kind: "demands", section, demands });
    else if (!isStatement(section)) blocks.push({ kind: "text", section });
    else if (last?.kind === "statements") last.sections.push(section);
    else blocks.push({ kind: "statements", sections: [section] });
  }
  return blocks;
}

// Anton only has a regular weight, so asking for bold makes browsers smear it.
// Tamil is set in Noto Sans, which does have a semibold.
function headingClass(locale: Locale, size: "section" | "item" = "section") {
  const tamil = locale === "ta";
  const scale = {
    section: tamil ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
    item: tamil ? "text-xl" : "text-2xl",
  }[size];
  return `text-balance leading-tight text-brand-900 ${scale} ${
    tamil ? "font-semibold" : "font-normal uppercase"
  }`;
}

/** Heading in the left column, content in the right; stacked on small screens. */
export function AboutRow({ heading, children }: { heading?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
      <div className="lg:col-span-4">{heading}</div>
      <div className="lg:col-span-8">{children}</div>
    </div>
  );
}

export default function AboutSections({
  content,
  locale,
  centerFirst = false,
}: {
  content: string;
  locale: Locale;
  /** Center the first section's heading above its text, as the page's introduction. */
  centerFirst?: boolean;
}) {
  const heading = headingClass(locale);

  return toBlocks(parseSections(content)).map((block, i) => {
    if (block.kind === "statements") {
      return (
        <section key={i} className="bg-brand-50/60 py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
            {block.sections.map((section) => (
              <div key={section.title}>
                <h2 className={heading}>{section.title}</h2>
                <div className="mt-5 max-w-[32rem] text-xl sm:text-[1.375rem] [&_p]:!leading-normal [&_p]:!opacity-100">
                  <MarkdownBody content={section.body} />
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    const title = block.section.title && <h2 className={heading}>{block.section.title}</h2>;

    if (centerFirst && i === 0 && block.kind === "text") {
      return (
        <section key={i} className="px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-[42rem]">
            <div className="mb-8 text-center">{title}</div>
            <div className="text-lg">
              <MarkdownBody content={block.section.body} />
            </div>
          </div>
        </section>
      );
    }

    return (
      <section key={i} className="py-16 lg:py-20">
        <AboutRow heading={title}>
          {block.kind === "demands" ? (
            <ol className="divide-y divide-brand-900/15 border-y border-brand-900/15">
              {block.demands.map((demand, n) => (
                <li key={demand.term} className="grid grid-cols-[2.5rem_1fr] py-7 sm:grid-cols-[4rem_1fr]">
                  <span aria-hidden className="font-display text-2xl leading-tight text-brand-500">
                    {n + 1}
                  </span>
                  <div>
                    <h3 className={headingClass(locale, "item")}>{demand.term}</h3>
                    <p className="mt-2 max-w-[36rem] text-lg leading-relaxed text-brand-900/85 first-letter:uppercase">
                      {demand.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="max-w-[42rem] text-lg">
              <MarkdownBody content={block.section.body} />
            </div>
          )}
        </AboutRow>
      </section>
    );
  });
}
