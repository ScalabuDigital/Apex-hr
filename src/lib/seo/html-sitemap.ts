import { isReservedSlug } from "@/config/reserved-slugs";
import { routes } from "@/config/routes";
import { getServicesByCategory, serviceCategories } from "@/config/services";
import { contentManifest } from "@/content/manifest";
import { getActiveInsightCategories } from "@/lib/insights/active-categories";
import { getAllPublishedPostsForSitemap, getOpenVacanciesForSitemap } from "@/lib/wordpress";
import type { ContentManifestEntry, PageType } from "@/types/content";

export interface HtmlSitemapLink {
  title: string;
  path: string;
}

export interface HtmlSitemapGroup {
  /** Optional linked subheading, e.g. a service family. */
  heading?: HtmlSitemapLink;
  links: HtmlSitemapLink[];
}

export interface HtmlSitemapSection {
  id: string;
  title: string;
  groups: HtmlSitemapGroup[];
}

const toLink = (entry: ContentManifestEntry): HtmlSitemapLink => ({ title: entry.title, path: entry.canonicalPath });

/**
 * Content for the visitor-facing /sitemap/ page (D-028). Built from the
 * same sources as the XML sitemaps (src/lib/seo/sitemap-data.ts): the
 * content manifest plus published WordPress articles and open vacancies.
 * tests/unit/html-sitemap.test.tsx checks that the two list the same URLs.
 */
export async function getHtmlSitemapSections(): Promise<HtmlSitemapSection[]> {
  const [{ categories }, posts, vacancies] = await Promise.all([
    getActiveInsightCategories(),
    getAllPublishedPostsForSitemap(),
    getOpenVacanciesForSitemap(),
  ]);

  const pages = contentManifest.filter((entry) => entry.indexable && entry.canonicalPath !== routes.sitemap.path);
  const ofType = (...types: PageType[]) => pages.filter((entry) => types.includes(entry.pageType)).map(toLink);
  const byPath = new Map(pages.map((entry) => [entry.canonicalPath, toLink(entry)]));
  const servicePage = (slug: string) => byPath.get(`/services/${slug}/`);
  const topicSlugs = new Set(categories.map((category) => category.slug));

  const sections: HtmlSitemapSection[] = [
    {
      id: "main-pages",
      title: "Main pages",
      groups: [
        {
          links: ofType(
            "home",
            "generalInformation",
            "employerLanding",
            "candidateLanding",
            "conversionLanding",
            "serviceHub",
            "sectorHub",
            "locationHub",
            "talentAcquisitionHub",
            "insightsHub",
            "resourcesHub",
            "caseStudiesHub",
            "caseStudy",
            "expertsHub",
          ),
        },
      ],
    },
    {
      id: "services",
      title: "Services",
      groups: serviceCategories.map((category) => ({
        heading: servicePage(category.slug),
        links: getServicesByCategory(category.slug).flatMap((service) => servicePage(service.slug) ?? []),
      })),
    },
    { id: "training", title: "Training", groups: [{ links: ofType("training") }] },
    { id: "sectors", title: "Sectors", groups: [{ links: ofType("sector") }] },
    { id: "locations", title: "Locations", groups: [{ links: ofType("location") }] },
    {
      id: "services-by-location",
      title: "Services by location",
      groups: [{ links: ofType("serviceCategoryLocation", "serviceLocation") }],
    },
    { id: "recruitment-by-role", title: "Recruitment by role", groups: [{ links: ofType("talentAcquisitionRole") }] },
    {
      id: "vacancies",
      title: "Current vacancies",
      groups: [{ links: vacancies.map((vacancy) => ({ title: vacancy.title, path: `/jobs/${vacancy.slug}/` })) }],
    },
    {
      id: "insight-topics",
      title: "Insight topics",
      groups: [
        {
          links: pages
            .filter((entry) => entry.pageType === "insightCategory" && topicSlugs.has(entry.slug))
            .map(toLink),
        },
      ],
    },
    {
      id: "articles",
      title: "Articles",
      groups: [
        {
          links: posts
            .filter((post) => !isReservedSlug(post.slug))
            .map((post) => ({ title: post.title, path: `/${post.slug}/` })),
        },
      ],
    },
  ];

  return sections.filter((section) => section.groups.some((group) => group.heading || group.links.length > 0));
}
