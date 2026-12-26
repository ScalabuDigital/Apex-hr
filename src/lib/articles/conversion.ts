import { getService, getServiceCategory } from "@/config/services";
import { serviceCategoryContent, serviceContent } from "@/content/services-data";

/** The Apex HR service an article's calls to action should lead to. */
export interface ArticleService {
  slug: string;
  title: string;
  path: string;
  summary: string;
  isHiring: boolean;
}

const SUFFIX = "-firm-in-the-uk";
const RECRUITMENT_FAMILY = `recruitment-and-talent-acquisition${SUFFIX}`;

/**
 * Subjects recognised in an article's slug, checked in order, for topics
 * where the most-linked service is not always the article's own subject.
 * Everything else uses the article's own service links.
 */
const SUBJECT_RULES: [RegExp, string][] = [
  [/(^|-)rpo(-|$)|recruitment-process-outsourcing/, "recruitment-process-outsourcing-rpo"],
  [/payroll/, "payroll-advisory"],
  [/handbook|hr-policies/, "employee-handbooks-and-hr-policies"],
  [/compliance-audit/, "hr-compliance-audit"],
  [/contract-staffing/, "contract-staffing"],
  [/permanent-recruitment/, "permanent-recruitment"],
  [/executive-search/, "executive-search"],
  [/redundancy/, "redundancy-and-restructuring-support"],
  [/performance-(review|management)/, "performance-management"],
  [/due-diligence/, "ma-people-due-diligence-and-post-merger-integration"],
  [/small-business/, "hr-support-for-small-businesses-and-startups"],
  [/recruitment-metrics/, "recruitment-and-talent-acquisition"],
];

function toArticleService(baseSlug: string): ArticleService | null {
  const slug = baseSlug.endsWith(SUFFIX) ? baseSlug : `${baseSlug}${SUFFIX}`;
  const path = `/services/${slug}/`;
  const service = getService(slug);
  if (service) {
    const summary = serviceContent.find((entry) => entry.slug === slug)?.heroSummary ?? "";
    return { slug, title: service.title, path, summary, isHiring: service.categorySlug === RECRUITMENT_FAMILY };
  }
  const category = getServiceCategory(slug);
  if (category) {
    const summary = serviceCategoryContent.find((entry) => entry.slug === slug)?.summary ?? "";
    return { slug, title: category.title, path, summary, isHiring: slug === RECRUITMENT_FAMILY };
  }
  return null;
}

/** Subject first, then the service the article links to most (earliest link wins a tie). */
export function getArticleService(articleSlug: string, contentHtml: string): ArticleService | null {
  for (const [pattern, baseSlug] of SUBJECT_RULES) {
    const match = pattern.test(articleSlug) ? toArticleService(baseSlug) : null;
    if (match) return match;
  }
  const counts = new Map<string, { service: ArticleService; count: number }>();
  for (const [, linked] of contentHtml.matchAll(/href="[^"]*\/services\/([a-z0-9-]+)\/?["#?]/g)) {
    const service = toArticleService(linked);
    if (!service) continue;
    const entry = counts.get(service.slug);
    if (entry) entry.count += 1;
    else counts.set(service.slug, { service, count: 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count)[0]?.service ?? null;
}

const CONTAINERS = ["div", "section", "figure", "ul", "ol", "blockquote", "table", "details"];

function isTopLevel(before: string): boolean {
  return CONTAINERS.every(
    (tag) =>
      (before.match(new RegExp(`<${tag}[\\s>]`, "gi")) ?? []).length ===
      (before.match(new RegExp(`</${tag}>`, "gi")) ?? []).length,
  );
}

/**
 * Splits an article at a main heading roughly a quarter to two thirds of
 * the way in, so a prompt can sit between two sections and never inside a
 * list, table or paragraph. Short articles are not split.
 */
export function splitArticleHtml(html: string): [string, string | null] {
  for (const match of html.matchAll(/<h2[\s>]/gi)) {
    const position = match.index / html.length;
    if (position < 0.22) continue;
    if (position > 0.67) break;
    const before = html.slice(0, match.index);
    if (isTopLevel(before)) return [before, html.slice(match.index)];
  }
  return [html, null];
}

const toPlainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&nbsp;/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();

/** True when the summary is only WordPress's cut-off copy of the opening paragraph. */
export function repeatsOpening(excerpt: string, contentHtml: string): boolean {
  const start = toPlainText(excerpt).slice(0, 80);
  return start.length > 0 && toPlainText(contentHtml.slice(0, 5_000)).startsWith(start);
}

/** The shared WordPress login is not a person, so articles under it are credited to the business. */
export function isSharedLogin(authorName: string | undefined): boolean {
  return authorName?.trim().toLowerCase() === "admin";
}
