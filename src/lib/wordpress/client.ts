import { siteConfig } from "@/config/site";
import { isWordPressConfigured, wordpressConfig } from "./config";
import { vacancyMatchesLocation } from "./locations";
import {
  extractFirstImageFromHtml,
  sanitizeArticleHtml,
  sanitizeVacancyHtml,
  stripHtmlToPlainText,
} from "./sanitize";
import type {
  Article,
  ArticleImage,
  ArticleTerm,
  GetVacanciesResult,
  GetPostsOptions,
  GetPostsResult,
  Vacancy,
  VacancyEmploymentType,
  VacancyQuery,
  VacancyStatus,
  VacancyWorkArrangement,
  WpEmbeddedTerm,
  WpRestCategory,
  WpRestPost,
  WpRestVacancy,
} from "./types";

/**
 * Server-only data layer — every function here uses `fetch` from a
 * server component or route handler. Never import this module from a
 * "use client" component; fetch data in a server component and pass the
 * normalised `Article`/`Article[]` down as props instead.
 */

/** ~5-minute revalidation window, per this integration's data-freshness requirement. */
const REVALIDATE_SECONDS = 300;

/** Fail fast so a stalled CMS connection renders the honest empty state instead of hanging the page. */
const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Only the vacancy fields `normalizeVacancy` reads. Skipping Yoast head
 * markup, `_links` and embeds cuts each response by roughly 40%.
 */
const VACANCY_FIELDS = "id,date,date_gmt,modified,modified_gmt,slug,status,link,title,content,excerpt,featured_media,meta";

/**
 * Low-level fetch wrapper for the WordPress REST API. Never throws to the
 * caller and never leaks a raw upstream error message to a visitor — every
 * failure (network error, non-2xx response, malformed JSON, unconfigured
 * CMS) is logged server-side and surfaces as `null`, which every public
 * function in this module turns into an honest empty state.
 */
async function wpFetch<T>(path: string): Promise<{ data: T; headers: Headers } | null> {
  if (!isWordPressConfigured) return null;

  const url = `${wordpressConfig.apiUrl}${path}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`[wordpress] ${response.status} ${response.statusText} fetching ${path}`);
      return null;
    }

    const data = (await response.json()) as T;
    return { data, headers: response.headers };
  } catch (error) {
    console.error(`[wordpress] request failed fetching ${path.split("?")[0]}`, error);
    return null;
  }
}

function normaliseTerms(terms: WpEmbeddedTerm[] | undefined, taxonomy: "category" | "post_tag"): ArticleTerm[] {
  if (!terms) return [];
  return terms
    .filter((term) => term.taxonomy === taxonomy)
    .map((term) => ({ id: term.id, name: term.name, slug: term.slug }));
}

/**
 * Resolves one article's featured image through a fixed priority chain, so
 * every consumer (article hero, Insights archive cards, homepage feed,
 * related-article cards) sees the same image for the same post rather than
 * each re-implementing its own fallback:
 *
 *  1. WordPress featured media (`_embedded["wp:featuredmedia"]`) — the
 *     post's own deliberately-chosen image, own alt text preferred.
 *  2. Yoast's Open Graph image (`yoast_head_json.og_image`) — sourced from
 *     Yoast's own resolution logic (often the same image, but present even
 *     when a plugin/theme quirk leaves `_embedded` featured media empty).
 *  3. The first `<img>` inside the sanitised article body — a genuine image
 *     the author placed in the post, better than no image at all.
 *  4. `null` — every presentation component falls back to the same local
 *     Apex HR placeholder image at this point (never an external service).
 *
 * Returns `null`, never a broken/empty-src image object, when none of the
 * three real sources yield a usable URL.
 */
function resolveFeaturedImage(
  post: WpRestPost,
  contentHtml: string,
  title: string,
): ArticleImage | null {
  const embeddedMedia = post._embedded?.["wp:featuredmedia"]?.[0];
  if (embeddedMedia?.source_url) {
    return {
      url: embeddedMedia.source_url,
      alt: embeddedMedia.alt_text || title,
      width: embeddedMedia.media_details?.width,
      height: embeddedMedia.media_details?.height,
    };
  }

  const ogImage = post.yoast_head_json?.og_image?.[0];
  if (ogImage?.url) {
    return { url: ogImage.url, alt: title, width: ogImage.width, height: ogImage.height };
  }

  const contentImage = extractFirstImageFromHtml(contentHtml);
  if (contentImage) {
    return { url: contentImage.url, alt: contentImage.alt || title };
  }

  return null;
}

/**
 * Normalises one raw `WpRestPost` (as returned by `?_embed`) into the
 * internal `Article` model. Every embedded relationship (author, featured
 * image, categories, tags) is optional here and degrades to a safe default
 * — a post with no embedded author, no featured image or no terms is
 * common (a draft author account, a post published before a featured image
 * was set) and must render correctly, not throw.
 */
export function normalizePost(post: WpRestPost, publicSiteUrl: string = siteConfig.productionUrl): Article {
  const embeddedAuthor = post._embedded?.author?.[0];
  const embeddedTerms = post._embedded?.["wp:term"]?.flat();
  const yoast = post.yoast_head_json;
  const title = stripHtmlToPlainText(post.title?.rendered ?? "");
  const contentHtml = sanitizeArticleHtml(post.content?.rendered ?? "", publicSiteUrl);

  return {
    id: post.id,
    slug: post.slug,
    status: post.status,
    publishedAt: post.date_gmt ? `${post.date_gmt}Z` : post.date,
    modifiedAt: post.modified_gmt ? `${post.modified_gmt}Z` : post.modified,
    title,
    excerpt: stripHtmlToPlainText(post.excerpt?.rendered ?? ""),
    contentHtml,
    featuredImage: resolveFeaturedImage(post, contentHtml, title),
    categories: normaliseTerms(embeddedTerms, "category"),
    tags: normaliseTerms(embeddedTerms, "post_tag"),
    author: embeddedAuthor
      ? { name: embeddedAuthor.name, avatarUrl: embeddedAuthor.avatar_urls?.["96"] }
      : null,
    seo: {
      title: yoast?.title ? stripHtmlToPlainText(yoast.title) : undefined,
      description: yoast?.description ? stripHtmlToPlainText(yoast.description) : undefined,
      // Yoast's own canonical always points at the WordPress origin — it is
      // never used as the public canonical (see sanitize.ts/metadata.ts);
      // captured here only in case a future consumer needs the raw value.
      canonical: yoast?.canonical,
      ogImage: yoast?.og_image?.[0]?.url,
      publishedTime: yoast?.article_published_time,
      modifiedTime: yoast?.article_modified_time,
    },
  };
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  return search.toString();
}

/**
 * Fetches a page of published posts, newest first, with embedded
 * author/media/terms resolved in one request. Supports pagination,
 * category filtering and search only — the current Insights UI needs
 * nothing more. Returns an honest empty result (never throws, never
 * fabricates posts) when WordPress is unconfigured, unreachable or returns
 * a malformed response.
 */
export async function getPosts(options: GetPostsOptions = {}): Promise<GetPostsResult> {
  const page = options.page ?? 1;
  const perPage = options.perPage ?? 12;

  const requestedSlugs = [
    ...(options.categorySlug ? [options.categorySlug] : []),
    ...(options.categorySlugs ?? []),
  ];
  let categoryIds: string | undefined;
  if (requestedSlugs.length > 0) {
    const ids = await resolveCategoryIds(requestedSlugs);
    if (ids === null) {
      return { posts: [], total: 0, totalPages: 0, page, unavailable: true };
    }
    // A category filter that matches no WordPress category must return no
    // posts, never fall through to an unfiltered "all posts" request.
    if (ids.length === 0) {
      return { posts: [], total: 0, totalPages: 0, page, unavailable: false };
    }
    categoryIds = ids.join(",");
  }

  const query = buildQuery({
    status: "publish",
    _embed: 1,
    orderby: "date",
    order: "desc",
    page,
    per_page: perPage,
    categories: categoryIds,
    search: options.search,
  });

  const result = await wpFetch<WpRestPost[]>(`/posts?${query}`);
  if (!result || !Array.isArray(result.data)) {
    return { posts: [], total: 0, totalPages: 0, page, unavailable: true };
  }

  const posts = result.data.filter((post) => post.status === "publish");
  const total = Number(result.headers.get("X-WP-Total") ?? posts.length);
  const totalPages = Number(result.headers.get("X-WP-TotalPages") ?? (posts.length > 0 ? 1 : 0));

  return {
    posts: posts.map((post) => normalizePost(post)),
    total: Number.isFinite(total) ? total : posts.length,
    totalPages: Number.isFinite(totalPages) ? totalPages : posts.length > 0 ? 1 : 0,
    page,
    unavailable: false,
  };
}

/**
 * Fetches one published article by its exact slug, using WordPress's own
 * `?slug=` filter (never by fetching every post and searching client-side).
 * Returns `null` for an unknown slug, a draft/non-published post, or any
 * upstream failure — callers should treat `null` as "call notFound()".
 */
export async function getPostBySlug(slug: string): Promise<Article | null> {
  const query = buildQuery({ slug: encodeURIComponent(slug), status: "publish", _embed: 1 });
  const result = await wpFetch<WpRestPost[]>(`/posts?${query}`);
  if (!result || !Array.isArray(result.data) || result.data.length === 0) return null;

  const post = result.data[0];
  if (post.status !== "publish") return null;

  return normalizePost(post);
}

export async function getCategories(): Promise<ArticleTerm[]> {
  const result = await wpFetch<WpRestCategory[]>("/categories?per_page=100&hide_empty=true");
  if (!result || !Array.isArray(result.data)) return [];
  return result.data.map((category) => ({ id: category.id, name: category.name, slug: category.slug }));
}

/**
 * Resolves WordPress category slugs to their numeric IDs in one request.
 * Returns `null` when WordPress is unavailable, so callers can tell "the
 * CMS is down" apart from "none of these categories exist" (`[]`).
 */
async function resolveCategoryIds(categorySlugs: readonly string[]): Promise<number[] | null> {
  const slugs = categorySlugs.map((slug) => encodeURIComponent(slug)).join(",");
  const result = await wpFetch<WpRestCategory[]>(`/categories?slug=${slugs}&per_page=100&_fields=id,slug`);
  if (!result || !Array.isArray(result.data)) return null;
  return result.data.map((category) => category.id);
}

/** WordPress caps `per_page` at 100; stop after a sane number of pages. */
const MAX_CATEGORY_PAGES = 5;

/**
 * Published-post counts for every non-empty WordPress category, keyed by
 * category slug. Returns `null` (never a guessed or partial map) when
 * WordPress is unconfigured, unreachable or returns a malformed response,
 * so callers can render an honest "unavailable" state.
 */
export async function getCategoryPostCounts(): Promise<Map<string, number> | null> {
  const counts = new Map<string, number>();

  for (let page = 1; page <= MAX_CATEGORY_PAGES; page += 1) {
    const result = await wpFetch<WpRestCategory[]>(
      `/categories?per_page=100&page=${page}&hide_empty=true&_fields=id,slug,count`,
    );
    if (!result || !Array.isArray(result.data)) return null;

    for (const category of result.data) {
      if (typeof category.slug === "string" && Number(category.count) > 0) {
        counts.set(category.slug, Number(category.count));
      }
    }

    const totalPages = Number(result.headers.get("X-WP-TotalPages") ?? 1);
    if (!Number.isFinite(totalPages) || page >= totalPages) break;
  }

  return counts;
}

function getVacancyStatus(value: string | undefined): VacancyStatus {
  const status = value?.trim().toLowerCase();
  return status === "open" || status === "closed" || status === "filled" ? status : "closed";
}

function splitVacancyLines(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n/)
    .map((line) => stripHtmlToPlainText(line))
    .filter(Boolean);
}

function parseSalary(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
  return Number(value);
}

/** Maps the vacancy CPT response into the site-owned, provider-neutral model. */
export function normalizeVacancy(raw: WpRestVacancy): Vacancy {
  const meta = raw.meta ?? {};
  return {
    id: raw.id,
    slug: raw.slug,
    status: getVacancyStatus(meta.apex_hr_vacancy_status),
    title: stripHtmlToPlainText(raw.title?.rendered ?? ""),
    reference: stripHtmlToPlainText(meta.apex_hr_vacancy_reference ?? ""),
    summary: stripHtmlToPlainText(raw.excerpt?.rendered ?? ""),
    descriptionHtml: sanitizeVacancyHtml(raw.content?.rendered ?? ""),
    responsibilities: splitVacancyLines(meta.apex_hr_responsibilities),
    requirements: splitVacancyLines(meta.apex_hr_requirements),
    desirableSkills: splitVacancyLines(meta.apex_hr_desirable_skills),
    benefits: splitVacancyLines(meta.apex_hr_benefits),
    sector: stripHtmlToPlainText(meta.apex_hr_sector ?? ""),
    department: stripHtmlToPlainText(meta.apex_hr_department ?? ""),
    location: stripHtmlToPlainText(meta.apex_hr_location ?? ""),
    employmentType: isEmploymentType(meta.apex_hr_employment_type)
      ? meta.apex_hr_employment_type
      : "",
    workplaceArrangement: isWorkArrangement(meta.apex_hr_workplace_arrangement)
      ? meta.apex_hr_workplace_arrangement
      : "",
    seniority: stripHtmlToPlainText(meta.apex_hr_seniority ?? ""),
    salaryMin: parseSalary(meta.apex_hr_salary_min),
    salaryMax: parseSalary(meta.apex_hr_salary_max),
    salaryCurrency: stripHtmlToPlainText(meta.apex_hr_salary_currency ?? ""),
    salaryDisplay: stripHtmlToPlainText(meta.apex_hr_salary_display ?? ""),
    salaryUnit: stripHtmlToPlainText(meta.apex_hr_salary_unit ?? ""),
    closingDate: meta.apex_hr_closing_date ?? "",
    applicationEmail: stripHtmlToPlainText(meta.apex_hr_application_email ?? ""),
    featured: meta.apex_hr_featured === true,
    seoTitle: stripHtmlToPlainText(meta.apex_hr_seo_title ?? ""),
    metaDescription: stripHtmlToPlainText(meta.apex_hr_meta_description ?? ""),
    publishedAt: raw.date_gmt ? `${raw.date_gmt}Z` : raw.date,
    modifiedAt: raw.modified_gmt ? `${raw.modified_gmt}Z` : raw.modified,
  };
}

function isEmploymentType(value: string | undefined): value is VacancyEmploymentType {
  return [
    "Permanent",
    "Temporary",
    "Contract",
    "Fixed-term",
    "Internship",
    "Part-time",
  ].includes(value ?? "");
}

function isWorkArrangement(value: string | undefined): value is VacancyWorkArrangement {
  return ["On-site", "Hybrid", "Remote"].includes(value ?? "");
}

export function isVacancyExpired(vacancy: Pick<Vacancy, "closingDate">, now = new Date()): boolean {
  if (!vacancy.closingDate) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(vacancy.closingDate)) return true;
  return vacancy.closingDate < now.toISOString().slice(0, 10);
}

export function isVacancyOpen(vacancy: Vacancy, now = new Date()): boolean {
  return vacancy.status === "open" && !isVacancyExpired(vacancy, now);
}

export function filterVacancies(vacancies: Vacancy[], filters: VacancyQuery): Vacancy[] {
  const normalise = (value: string | undefined) => value?.trim().toLocaleLowerCase("en-GB") ?? "";
  const keyword = normalise(filters.keyword);
  const sector = normalise(filters.sector);
  const employmentType = normalise(filters.employmentType);
  const workplaceArrangement = normalise(filters.workplaceArrangement);
  const seniority = normalise(filters.seniority);

  return vacancies.filter((vacancy) => {
    const searchable = [
      vacancy.title,
      vacancy.reference,
      vacancy.summary,
      vacancy.department,
      vacancy.sector,
      vacancy.location,
      ...vacancy.requirements,
    ]
      .join(" ")
      .toLocaleLowerCase("en-GB");

    return (
      (!keyword || searchable.includes(keyword)) &&
      (!filters.location || vacancyMatchesLocation(vacancy.location, filters.location)) &&
      (!sector || normalise(vacancy.sector) === sector) &&
      (!employmentType || normalise(vacancy.employmentType) === employmentType) &&
      (!workplaceArrangement || normalise(vacancy.workplaceArrangement) === workplaceArrangement) &&
      (!seniority || normalise(vacancy.seniority) === seniority)
    );
  });
}

async function fetchPublishedVacancies(params: Record<string, string | number | undefined>) {
  const maxPages = 20;
  const perPage = 100;
  const vacancies: Vacancy[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const query = buildQuery({
      status: "publish",
      _fields: VACANCY_FIELDS,
      orderby: "date",
      order: "desc",
      per_page: perPage,
      page,
      ...params,
    });
    const result = await wpFetch<WpRestVacancy[]>(`/vacancies?${query}`);
    if (!result || !Array.isArray(result.data)) {
      return { vacancies: [], unavailable: true };
    }

    vacancies.push(...result.data.filter((item) => item.status === "publish").map(normalizeVacancy));
    const totalPages = Number(result.headers.get("X-WP-TotalPages") ?? 1);
    if (!Number.isFinite(totalPages) || page >= Math.min(totalPages, maxPages) || result.data.length === 0) {
      break;
    }
  }

  return { vacancies, unavailable: false };
}

/** Gets all currently open, published vacancies for server-rendered archive use. */
export async function getOpenVacancies(): Promise<GetVacanciesResult> {
  const result = await fetchPublishedVacancies({});
  return {
    vacancies: result.vacancies.filter((vacancy) => isVacancyOpen(vacancy)),
    unavailable: result.unavailable,
  };
}

/** Gets the current open vacancies marked as featured in WordPress. */
export async function getFeaturedVacancies(limit = 3): Promise<Vacancy[]> {
  const result = await getOpenVacancies();
  return result.vacancies.filter((vacancy) => vacancy.featured).slice(0, limit);
}

/** Looks up a published vacancy by exact slug; closed vacancies remain available for a clear status page. */
export async function getVacancyBySlug(slug: string): Promise<Vacancy | null> {
  const query = buildQuery({ slug: encodeURIComponent(slug), status: "publish", _fields: VACANCY_FIELDS });
  const result = await wpFetch<WpRestVacancy[]>(`/vacancies?${query}`);
  if (!result || !Array.isArray(result.data)) return null;
  const raw = result.data.find((item) => item.status === "publish" && item.slug === slug);
  return raw ? normalizeVacancy(raw) : null;
}

/** Fetches open vacancies and applies only the finite, approved archive filters. */
export async function getFilteredVacancies(filters: VacancyQuery): Promise<GetVacanciesResult> {
  const result = await getOpenVacancies();
  return { ...result, vacancies: filterVacancies(result.vacancies, filters) };
}

/** Open live vacancy URLs for the vacancy child sitemap only. */
export async function getOpenVacanciesForSitemap(): Promise<Vacancy[]> {
  const result = await getOpenVacancies();
  return result.vacancies;
}

/** Convenience wrapper over `getPosts` for homepage/sidebar "recent posts" feeds. */
export async function getRecentPosts(limit: number): Promise<Article[]> {
  const { posts } = await getPosts({ perPage: limit });
  return posts;
}

/**
 * Finds articles related to `post` by shared category, excluding `post`
 * itself. Falls back to the most recent other published posts when the
 * source post has no categories, so a "related articles" section never
 * silently disappears for an uncategorised post.
 */
export async function getRelatedPosts(post: Article, limit: number): Promise<Article[]> {
  const categoryIds = post.categories.map((category) => category.id);

  if (categoryIds.length > 0) {
    const query = buildQuery({
      status: "publish",
      _embed: 1,
      orderby: "date",
      order: "desc",
      per_page: limit,
      categories: categoryIds.join(","),
      exclude: post.id,
    });
    const result = await wpFetch<WpRestPost[]>(`/posts?${query}`);
    if (result && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.filter((entry) => entry.status === "publish").map((entry) => normalizePost(entry));
    }
  }

  const fallback = await getPosts({ perPage: limit + 1 });
  return fallback.posts.filter((entry) => entry.id !== post.id).slice(0, limit);
}

/**
 * The only post fields the sitemaps need: the slug, title, modified date
 * and the featured image (featured media, then Yoast's Open Graph image).
 * The full `_embed` + content payload is roughly 8–11 MB for ~80 posts,
 * over Next.js's 2 MB data-cache limit, so it was re-downloaded on every
 * five-minute sitemap revalidation; this request is about 300 KB.
 */
const SITEMAP_POST_FIELDS =
  "id,slug,status,title,modified,modified_gmt,featured_media,yoast_head_json.og_image,_links.wp:featuredmedia,_embedded";

/** A published article as the sitemap needs it. */
export type SitemapPost = Pick<Article, "slug" | "title" | "modifiedAt" | "featuredImage">;

/**
 * Fetches every published post across all pages, for sitemap generation
 * only (never for slug lookup — see `getPostBySlug`). Bounded to a
 * generous but finite number of pages so a misbehaving upstream can never
 * cause an unbounded loop. Without the article body, the image chain skips
 * its "first image in the content" fallback, so a post with neither
 * featured media nor a Yoast image is listed without an image entry.
 */
export async function getAllPublishedPostsForSitemap(): Promise<SitemapPost[]> {
  const maxPages = 20;
  const perPage = 100;
  const all: SitemapPost[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const query = buildQuery({
      status: "publish",
      _embed: "wp:featuredmedia",
      _fields: SITEMAP_POST_FIELDS,
      orderby: "date",
      order: "desc",
      page,
      per_page: perPage,
    });
    const result = await wpFetch<WpRestPost[]>(`/posts?${query}`);
    if (!result || !Array.isArray(result.data)) break;

    for (const post of result.data) {
      if (post.status !== "publish") continue;
      const title = stripHtmlToPlainText(post.title?.rendered ?? "");
      all.push({
        slug: post.slug,
        title,
        modifiedAt: post.modified_gmt ? `${post.modified_gmt}Z` : post.modified,
        featuredImage: resolveFeaturedImage(post, "", title),
      });
    }

    const totalPages = Number(result.headers.get("X-WP-TotalPages") ?? 1);
    if (!Number.isFinite(totalPages) || page >= Math.min(totalPages, maxPages) || result.data.length === 0) break;
  }

  return all;
}

/** Only plain lowercase slugs are looked up; anything else is a genuine 404. */
const LOOKUP_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The WordPress origin (CMS host), falling back to the REST API URL's origin. */
function wordpressOrigin(): string | null {
  const candidate = wordpressConfig.siteUrl || wordpressConfig.apiUrl;
  if (!candidate) return null;
  try {
    return new URL(candidate).origin;
  } catch {
    return null;
  }
}

/**
 * Finds the current slug of a WordPress article whose slug was changed.
 *
 * WordPress remembers old slugs and 301-redirects them on its own host
 * (`blog.apexhrllc.co.uk`), but visitors use the root-level Next.js route,
 * so an old link would otherwise 404. This asks WordPress where the old
 * address goes and accepts the answer only when:
 *
 * - WordPress answers with a redirect to a single-segment path on its own host;
 * - the new slug is not merely the old one extended — WordPress also "guesses"
 *   redirects for unknown addresses by prefix match (`/fractional-hr/` →
 *   `/fractional-hr-director-cost-warwickshire/`), and those must stay 404s;
 * - the destination is a published post.
 *
 * Returns the new slug, or `null` for any other outcome (including failures).
 */
export async function findRenamedPostSlug(slug: string): Promise<string | null> {
  const origin = wordpressOrigin();
  if (!origin || !LOOKUP_SLUG_PATTERN.test(slug)) return null;

  let location: string | null;
  try {
    const response = await fetch(`${origin}/${slug}/`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status !== 301 && response.status !== 308) return null;
    location = response.headers.get("location");
  } catch (error) {
    console.error("[wordpress] renamed-slug lookup failed", error);
    return null;
  }
  if (!location) return null;

  let target: URL;
  try {
    target = new URL(location, origin);
  } catch {
    return null;
  }
  if (target.origin !== origin) return null;

  const match = /^\/([^/]+)\/?$/.exec(target.pathname);
  const newSlug = match?.[1];
  if (!newSlug || !LOOKUP_SLUG_PATTERN.test(newSlug)) return null;
  if (newSlug === slug || newSlug.startsWith(`${slug}-`)) return null;

  const post = await getPostBySlug(newSlug);
  return post ? post.slug : null;
}
