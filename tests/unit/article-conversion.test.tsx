import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArticlePageTemplate } from "@/components/templates/article-page-template";
import { getArticleService, isSharedLogin, repeatsOpening, splitArticleHtml } from "@/lib/articles/conversion";
import { routes } from "@/config/routes";
import type { Article } from "@/lib/wordpress";

const link = (slug: string) => `<a href="https://www.apexhrllc.co.uk/services/${slug}/">x</a>`;
const section = (n: number) => `<h2>Section ${n}</h2><p>${"Words about the subject. ".repeat(20)}</p>`;
const body = `<p>Opening paragraph. ${link("tupe-advisory-firm-in-the-uk")}</p>${[1, 2, 3, 4, 5, 6].map(section).join("")}`;

function buildArticle(overrides: Partial<Article> = {}): Article {
  return {
    id: 1,
    slug: "a-guide-for-employers",
    status: "publish",
    publishedAt: "2026-09-10T09:00:00.000Z",
    modifiedAt: "2026-09-10T09:00:00.000Z",
    title: "A guide for employers",
    excerpt: "A separate summary.",
    contentHtml: body,
    featuredImage: null,
    categories: [],
    tags: [],
    author: { name: "admin" },
    seo: {},
    ...overrides,
  };
}

const renderArticle = (overrides?: Partial<Article>) =>
  render(<ArticlePageTemplate article={buildArticle(overrides)} breadcrumbTrail={[routes.insights]} relatedArticles={[]} />);

describe("getArticleService", () => {
  it("resolves every subject rule to a real service", () => {
    const expected: Record<string, string> = {
      "rpo-vs-recruitment-agency": "recruitment-process-outsourcing-rpo",
      "what-does-a-payroll-advisor-do-uk": "payroll-advisory",
      "what-should-employee-handbook-include-uk": "employee-handbooks-and-hr-policies",
      "essential-hr-policies-uk-employers": "employee-handbooks-and-hr-policies",
      "what-is-an-hr-compliance-audit-uk": "hr-compliance-audit",
      "cost-of-contract-staffing-in-leicester": "contract-staffing",
      "permanent-recruitment-agencies-glasgow": "permanent-recruitment",
      "top-executive-search-firms-uk": "executive-search",
      "redundancy-process-in-the-uk": "redundancy-and-restructuring-support",
      "annual-performance-reviews-vs-continuous": "performance-management",
      "hr-due-diligence-checklist": "ma-people-due-diligence-and-post-merger-integration",
      "15-small-business-hr-support-companies": "hr-support-for-small-businesses-and-startups",
      "recruitment-metrics-that-matter-in-uk": "recruitment-and-talent-acquisition",
    };
    for (const [articleSlug, service] of Object.entries(expected)) {
      const result = getArticleService(articleSlug, "");
      expect(result?.slug, articleSlug).toBe(`${service}-firm-in-the-uk`);
      expect(result?.summary, articleSlug).toBeTruthy();
    }
  });

  it("otherwise uses the most-linked service, including old addresses", () => {
    const html = link("tupe-advisory-firm-in-the-uk") + link("retained-hr-services") + link("retained-hr-services-firm-in-the-uk");
    expect(getArticleService("a-guide", html)?.path).toBe("/services/retained-hr-services-firm-in-the-uk/");
  });

  it("returns null when nothing matches", () => {
    expect(getArticleService("a-guide", link("not-a-service"))).toBeNull();
  });
});

describe("splitArticleHtml", () => {
  it("splits at a main heading and loses nothing", () => {
    const [before, after] = splitArticleHtml(body);
    expect(after?.startsWith("<h2")).toBe(true);
    expect(before + after).toBe(body);
  });

  it("never splits inside a container", () => {
    const wrapped = `<div>${body}</div>`;
    expect(splitArticleHtml(wrapped)).toEqual([wrapped, null]);
  });
});

describe("article helpers", () => {
  it("spots a summary that only repeats the opening", () => {
    expect(repeatsOpening("It&#8217;s a start [&hellip;]".slice(0, 18), "<p>It&#8217;s a <b>start</b> here</p>")).toBe(true);
    expect(repeatsOpening("Something else", "<p>Opening</p>")).toBe(false);
  });

  it("recognises the shared login only", () => {
    expect(isSharedLogin("admin")).toBe(true);
    expect(isSharedLogin("Jordan Smith")).toBe(false);
    expect(isSharedLogin(undefined)).toBe(false);
  });
});

describe("ArticlePageTemplate conversion points", () => {
  it("shows one matched prompt and a short enquiry form", () => {
    const { container } = renderArticle();
    const prompt = screen.getByRole("complementary", { name: "Apex HR support: TUPE Advisory" });
    expect(within(prompt).getByRole("link", { name: /Speak to an adviser/ })).toHaveAttribute("href", "#enquiry");
    expect(within(prompt).getByRole("link", { name: /service and pricing/ })).toHaveAttribute("href", expect.stringMatching(/^\/services\/tupe-advisory-firm-in-the-uk\/?$/));
    const enquiry = container.querySelector("#enquiry");
    expect(enquiry?.querySelector("form")).toBeTruthy();
    expect(enquiry?.querySelector("[name=whatsapp], [name=role], select")).toBeNull();
    expect(screen.getByRole("button", { name: "I need HR support" })).toHaveAttribute("aria-pressed", "true");
  });

  it("credits the business, not the shared login", () => {
    renderArticle();
    expect(screen.queryByText("admin")).toBeNull();
    expect(screen.getByText("Apex HR LLC")).toBeInTheDocument();
  });

  it("still offers the form when no service matches", () => {
    const { container } = renderArticle({ contentHtml: "<p>Short.</p>" });
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(container.querySelector("#enquiry form")).toBeTruthy();
  });
});
