import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const post = (slug: string, title: string) => ({ slug, title, modifiedAt: "2026-12-26T10:00:00Z", featuredImage: null });

vi.mock("@/lib/wordpress", async () => {
  const { insightCategories } = await import("@/config/insight-categories");
  return {
    getAllPublishedPostsForSitemap: vi.fn(async () => [post("rpo-vs-recruitment-agency", "RPO vs Recruitment Agency"), post("contact", "Clashes with a page")]),
    getOpenVacanciesForSitemap: vi.fn(async () => [{ slug: "hr-manager", title: "HR Manager", modifiedAt: "2026-12-26T10:00:00Z" }]),
    getCategoryPostCounts: vi.fn(async () => new Map([[insightCategories[0].wordpressCategorySlugs[0], 1]])),
  };
});

const { default: SitemapPage, metadata } = await import("@/app/sitemap/page");
const { getHtmlSitemapSections } = await import("@/lib/seo/html-sitemap");
const { flattenSitemapGroups, getSitemapGroups } = await import("@/lib/seo/sitemap-data");

describe("/sitemap/ page", () => {
  it("lists every page in the XML sitemaps exactly once, except itself", async () => {
    const paths = (await getHtmlSitemapSections()).flatMap((section) =>
      section.groups.flatMap((group) => [...(group.heading ? [group.heading] : []), ...group.links].map((link) => link.path)),
    );
    const xml = flattenSitemapGroups(await getSitemapGroups()).map((entry) => new URL(entry.loc).pathname);
    expect(xml).toContain("/sitemap/");
    expect([...paths].sort()).toEqual(xml.filter((path) => path !== "/sitemap/").sort());
  });

  it("renders one H1 and links to pages, articles and vacancies by name", async () => {
    render(await SitemapPage());
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "RPO vs Recruitment Agency" })).toHaveAttribute("href", "/rpo-vs-recruitment-agency");
    expect(screen.getByRole("link", { name: "HR Manager" })).toBeInTheDocument();
    expect(metadata.alternates?.canonical).toBe("https://www.apexhrllc.co.uk/sitemap/");
  });
});
