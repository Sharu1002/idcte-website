import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Locale } from "./i18n";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson(baseName: string, locale: Locale = "en"): { items: unknown[] } {
  const taFile = path.join(CONTENT_DIR, `${baseName}.ta.json`);
  const enFile = path.join(CONTENT_DIR, `${baseName}.json`);
  const file = locale === "ta" && fs.existsSync(taFile) ? taFile : enFile;
  const raw = fs.readFileSync(file, "utf8");
  return JSON.parse(raw);
}

export type SiteConfig = {
  orgName: string;
  shortName: string;
  tagline: string;
  email: string;
  address: string;
  cvr: string;
  founded: string;
  social: { twitter: string; instagram: string; facebook: string };
  nav: { label: string; href: string }[];
};

export function getSiteConfig(locale: Locale = "en"): SiteConfig {
  const taFile = path.join(CONTENT_DIR, "site.ta.json");
  const enFile = path.join(CONTENT_DIR, "site.json");
  const file = locale === "ta" && fs.existsSync(taFile) ? taFile : enFile;
  const raw = fs.readFileSync(file, "utf8");
  return JSON.parse(raw);
}

export type Pillar = {
  id: string;
  icon?: string;
  title: string;
  summary: string;
  body: string;
};

export function getPillars(locale: Locale = "en"): Pillar[] {
  return readJson("pillars", locale).items as Pillar[];
}

export type Achievement = {
  icon?: string;
  title: string;
  description: string;
};

export function getAchievements(locale: Locale = "en"): Achievement[] {
  return readJson("achievements", locale).items as Achievement[];
}

export type Milestone = {
  year: string;
  title: string;
  description: string;
};

export function getMilestones(locale: Locale = "en"): Milestone[] {
  return readJson("milestones", locale).items as Milestone[];
}

export type AboutPhoto = {
  src: string;
  alt: string;
  altTa: string;
  /** CSS object-position, so faces stay in frame when cropped. */
  focus?: string;
};

/** One list for both languages: the photos are shown without captions. */
export function getAboutPhotos(): AboutPhoto[] {
  return readJson("about-photos", "en").items as AboutPhoto[];
}

export type WaysToHelp = {
  title: string;
  description: string;
  href?: string;
};

export function getWaysToHelp(locale: Locale = "en"): WaysToHelp[] {
  return readJson("ways-to-help", locale).items as WaysToHelp[];
}

export type GalleryPhoto = {
  src: string;
  caption: string;
  /** CSS object-position for the crop, e.g. "center 55%". */
  focus?: string;
};

export function getGalleryPhotos(locale: Locale = "en"): GalleryPhoto[] {
  return readJson("gallery", locale).items as GalleryPhoto[];
}

export type ThuyilumIllamSite = {
  id: string;
  name: string;
  before: string;
  after: string;
};

export function getThuyilumIllamSites(
  locale: Locale = "en"
): ThuyilumIllamSite[] {
  return readJson("thuyilum-illam", locale).items as ThuyilumIllamSite[];
}

export type PageContent = {
  slug: string;
  data: Record<string, string>;
  content: string;
};

export function getPage(slug: string, locale: Locale = "en"): PageContent {
  const taFile = path.join(CONTENT_DIR, "pages", `${slug}.ta.md`);
  const enFile = path.join(CONTENT_DIR, "pages", `${slug}.md`);
  const file = locale === "ta" && fs.existsSync(taFile) ? taFile : enFile;
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  return { slug, data: data as Record<string, string>, content };
}

function readCollection(dirName: string, locale: Locale = "en") {
  const dir = path.join(CONTENT_DIR, dirName);
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.endsWith(".ta.md"))
    : [];
  return files.map((filename) => {
    const slug = filename.replace(/\.md$/, "");
    const taPath = path.join(dir, `${slug}.ta.md`);
    const useFile =
      locale === "ta" && fs.existsSync(taPath) ? taPath : path.join(dir, filename);
    const raw = fs.readFileSync(useFile, "utf8");
    const { data, content } = matter(raw);
    return { slug, data, content };
  });
}

// The CMS writes dates unquoted (`date: 2025-11-03`), which YAML parses into a
// Date object rather than a string — hand-written files quote them and stay
// strings. Normalising to YYYY-MM-DD keeps both shapes working, and reading the
// UTC parts stops the calendar day sliding in negative-offset timezones.
function toDateString(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "");
}

export type PostPhoto = {
  src: string;
  caption?: string;
};

export type PostDocument = {
  file: string;
  title: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  image?: string;
  pressRelease: boolean;
  photos: PostPhoto[];
  documents: PostDocument[];
  content: string;
};

// Drops entries with no file (a half-filled CMS row) and falls back to the
// file name when a title was left blank.
function readDocuments(raw: unknown): PostDocument[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((d): d is { file: string; title?: string } => typeof d?.file === "string" && d.file !== "")
    .map((d) => ({
      file: d.file,
      title: d.title?.trim() || decodeURIComponent(d.file.split("/").pop() ?? d.file),
    }));
}

export function getAllBlogPosts(locale: Locale = "en"): BlogPost[] {
  // Photos are the same pictures in either language — only the captions differ.
  // So a translated post that hasn't listed its own photos borrows the English
  // ones, and adding photos once is enough to have them show on both versions.
  // PDF documents work the same way.
  const english = locale === "ta" ? readCollection("blog", "en") : [];
  const fallbackPhotos =
    locale === "ta"
      ? new Map(
          english.map((item) => [
            item.slug,
            (item.data.photos as PostPhoto[] | undefined) ?? [],
          ])
        )
      : undefined;
  const fallbackDocuments =
    locale === "ta"
      ? new Map(english.map((item) => [item.slug, readDocuments(item.data.documents)]))
      : undefined;

  return readCollection("blog", locale)
    .map((item) => {
      const own = (item.data.photos as PostPhoto[] | undefined) ?? [];
      const ownDocuments = readDocuments(item.data.documents);
      return {
        slug: item.slug,
        title: item.data.title as string,
        date: toDateString(item.data.date),
        summary: item.data.summary as string,
        image: item.data.image as string | undefined,
        pressRelease: item.data.pressRelease === true,
        photos: own.length > 0 ? own : fallbackPhotos?.get(item.slug) ?? [],
        documents:
          ownDocuments.length > 0
            ? ownDocuments
            : fallbackDocuments?.get(item.slug) ?? [],
        content: item.content,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBlogPostBySlug(
  slug: string,
  locale: Locale = "en"
): BlogPost | undefined {
  const target = normalizeSlug(slug);
  return getAllBlogPosts(locale).find((p) => normalizeSlug(p.slug) === target);
}

// The CMS names post files after their titles, so a slug can hold curly
// quotes, dashes, emoji or Tamil letters. The URL may reach us percent-encoded,
// and the same letters can be stored composed or decomposed (Tamil vowel signs
// such as ொ have both forms), so compare decoded NFC text on both sides.
function normalizeSlug(slug: string): string {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    // A stray "%" that isn't an escape: use the slug as it is.
  }
  return decoded.normalize("NFC");
}

export type LearnMoreTopic = {
  slug: string;
  title: string;
  teaser: string;
  order: number;
  content: string;
};

export function getAllLearnMore(locale: Locale = "en"): LearnMoreTopic[] {
  return readCollection("learn-more", locale)
    .map((item) => ({
      slug: item.slug,
      title: item.data.title as string,
      teaser: item.data.teaser as string,
      order: Number(item.data.order ?? 999),
      content: item.content,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getLearnMoreBySlug(
  slug: string,
  locale: Locale = "en"
): LearnMoreTopic | undefined {
  return getAllLearnMore(locale).find((t) => t.slug === slug);
}
