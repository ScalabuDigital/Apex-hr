import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/config/site";
import { hreflangFor } from "@/lib/seo/hreflang";

interface BuildMetadataOptions {
  /**
   * The page title, or several wordings in order of preference — see
   * `fitTitle`. The site name is appended by the layout's title template
   * only when the result still fits in search results.
   */
  title: string | readonly string[];
  description?: string;
  path: string;
  /** Set false for placeholder/development pages so they are not indexed. */
  index?: boolean;
  ogImagePath?: string;
}

// Default, site-wide Open Graph/Twitter image — see src/app/api/og/route.tsx
// (SEO audit Batch 2 item 2). A caller passing its own `ogImagePath` (a
// genuine, more specific real image) overrides this per-page.
// Trailing slash matches next.config.ts's site-wide `trailingSlash: true` —
// without it, every page's og:image/twitter:image URL would 308-redirect
// once before actually serving the image.
const DEFAULT_OG_IMAGE_PATH = "/api/og/";
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/** Roughly what Google shows before cutting a title off with "…". */
export const MAX_TITLE_LENGTH = 60;
/** Roughly what Google shows of a meta description on desktop. */
export const MAX_DESCRIPTION_LENGTH = 160;

const TITLE_SUFFIX = siteConfig.titleTemplate.replace("%s", "");

/**
 * Picks the first wording that fits in search results. For each candidate,
 * in order: with the " | Apex HR" suffix if that fits, otherwise without it.
 * If none fits either way, the shortest candidate is used without the suffix.
 * Returns the visible text and the value for Next.js's `title` field.
 */
export function fitTitle(title: string | readonly string[]): { text: string; value: Metadata["title"] } {
  const candidates = (typeof title === "string" ? [title] : title).map((entry) => entry.trim()).filter(Boolean);
  for (const candidate of candidates) {
    if (candidate.endsWith(TITLE_SUFFIX.trim())) return { text: candidate, value: { absolute: candidate } };
    if (candidate.length + TITLE_SUFFIX.length <= MAX_TITLE_LENGTH) return { text: candidate, value: candidate };
    if (candidate.length <= MAX_TITLE_LENGTH) return { text: candidate, value: { absolute: candidate } };
  }
  const shortest = [...candidates].sort((a, b) => a.length - b.length)[0] ?? siteConfig.name;
  return { text: shortest, value: { absolute: shortest } };
}

/**
 * Title wordings for a title with a qualifier after " | " or ": " (for
 * example "PMP Exam Preparation in Nigeria | Foundation & Practitioner"):
 * the full title, then the main part alone if the full one would be cut off.
 * The main part is only offered when it can stand on its own.
 */
export function titleWithShortForm(title: string): string[] {
  const options = [title];
  for (const separator of [" | ", ": "]) {
    const index = title.indexOf(separator);
    if (index >= 25) options.push(title.slice(0, index));
  }
  return options;
}

/**
 * Shortens a meta description to fit search results: at the last full
 * sentence when that keeps most of it, otherwise at a word boundary with "…".
 */
export function fitDescription(description: string): string {
  const text = description.replace(/\s+/g, " ").trim();
  if (text.length <= MAX_DESCRIPTION_LENGTH) return text;

  const head = text.slice(0, MAX_DESCRIPTION_LENGTH);
  const sentenceEnd = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "));
  if (sentenceEnd >= 100) return head.slice(0, sentenceEnd + 1);
  if (/[.!?]$/.test(head)) return head;

  const cut = text.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  const wordEnd = cut.lastIndexOf(" ");
  return `${cut.slice(0, wordEnd > 0 ? wordEnd : cut.length).replace(/[\s,;:–—-]+$/, "")}…`;
}

/**
 * Builds page metadata from the shared site config so title formatting,
 * canonical URLs, Open Graph and robots directives stay consistent.
 * Only pass `index: true` once a page has real, approved content.
 */
export function buildMetadata({
  title,
  description = siteConfig.defaultDescription,
  path,
  index = false,
  ogImagePath = DEFAULT_OG_IMAGE_PATH,
}: BuildMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  const languages = hreflangFor(path);
  const { text: titleText, value: titleValue } = fitTitle(title);
  const fittedDescription = description ? fitDescription(description) : description;
  const ogImage = {
    url: absoluteUrl(ogImagePath),
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    alt: siteConfig.defaultTitle,
  };

  return {
    title: titleValue,
    description: fittedDescription,
    alternates: {
      canonical,
      // UK/global page pairs only — see src/lib/seo/hreflang.ts.
      ...(languages ? { languages } : {}),
    },
    robots: {
      index,
      follow: true,
    },
    openGraph: {
      title: titleText,
      description: fittedDescription,
      url: canonical,
      siteName: siteConfig.name,
      locale: siteConfig.defaultLocale.replace("-", "_"),
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: titleText,
      description: fittedDescription,
      images: [ogImage.url],
    },
  };
}
