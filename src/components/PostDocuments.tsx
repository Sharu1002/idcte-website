import { ArrowUpRight, FileText } from "lucide-react";
import type { PostDocument } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";

// PDF attachments at the end of a blog post. Each opens in a new tab, where
// the browser's own viewer lets the reader read, print or download it.
export default function PostDocuments({
  documents,
  locale,
}: {
  documents: PostDocument[];
  locale: Locale;
}) {
  if (documents.length === 0) return null;

  return (
    <section aria-labelledby="post-documents">
      <h2
        id="post-documents"
        className="text-xs font-semibold uppercase tracking-wider text-slate-500"
      >
        {t(locale, "documents")}
      </h2>
      <ul className="mt-4 grid gap-3">
        {documents.map((doc) => (
          <li key={doc.file}>
            <a
              href={doc.file}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 bg-neutral-100 px-5 py-4 transition-colors hover:bg-neutral-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span className="flex size-11 shrink-0 items-center justify-center bg-white text-brand-900">
                <FileText className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-brand-900">{doc.title}</span>
                <span className="mt-0.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  PDF
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-900 group-hover:text-brand-600">
                <span className="hidden sm:inline">{t(locale, "open_pdf")}</span>
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
                <span className="sr-only">({t(locale, "opens_in_new_tab")})</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
