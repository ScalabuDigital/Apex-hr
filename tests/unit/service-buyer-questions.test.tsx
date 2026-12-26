import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { getService, getServiceCategory } from "@/config/services";
import { serviceContent } from "@/content/services-data";
import { extractInlineLinks, stripInlineLinks } from "@/components/content/inline-link-text";
import { ServicePageTemplate } from "@/components/templates/service-page-template";
import { routes } from "@/config/routes";

/** Pages extended to answer buyer questions found in Google Search Console (December 2026). */
const GUIDE_PAGES = ["hr-compliance-audit-firm-in-the-uk", "employee-handbooks-and-hr-policies-firm-in-the-uk", "payroll-advisory-firm-in-the-uk", "retained-hr-services-firm-in-the-uk"];

/** Insight articles verified live (HTTP 200) on 26 December 2026. */
const VERIFIED_INSIGHT_PATHS = new Set([
  "/what-is-an-hr-compliance-audit-uk/",
  "/year-end-hr-health-check-vs-full-compliance-audit-which-does-your-business-need/",
  "/what-should-employee-handbook-include-uk/",
  "/essential-hr-policies-uk-employers/",
  "/updating-your-employee-handbook-process-timeline-and-cost/",
  "/what-does-a-payroll-advisor-do-uk/",
  "/payroll-advisory-vs-payroll-outsourcing/",
  "/top-payroll-advisory-consultants-uk/",
  "/what-are-retained-hr-services-uk/",
  "/retained-hr-services-vs-ad-hoc-hr-consultancy-in-london/",
  "/top-15-retained-hr-service-providers-in-the-uk/",
]);

const OFFICIAL_HOSTS = new Set(["www.gov.uk", "www.acas.org.uk", "www.hse.gov.uk", "www.thepensionsregulator.gov.uk"]);
const PROMISE = /\bguarantee(d|s)?\b|\brisk-free\b|\b100%\b|£\d|\bleading\b|award-winning|accredited by/i;

const contentFor = (slug: string) => serviceContent.find((c) => c.slug === slug)!;

describe("Service pages — buyer questions", () => {
  it.each(GUIDE_PAGES)("%s links only to real services, verified articles and official sources", (slug) => {
    const content = contentFor(slug);
    const strings = [content.guide!.intro ?? "", ...content.guide!.sections.flatMap((s) => s.paragraphs)];
    const failures: string[] = [];
    for (const text of strings) {
      expect(stripInlineLinks(text)).not.toMatch(PROMISE);
      for (const { href } of extractInlineLinks(text)) {
        const service = href.match(/^\/services\/([^/]+)\/$/)?.[1];
        const ok = service
          ? Boolean(getService(service) ?? getServiceCategory(service))
          : href.startsWith("/")
            ? VERIFIED_INSIGHT_PATHS.has(href) || href === "/partnership/"
            : OFFICIAL_HOSTS.has(new URL(href).hostname);
        if (!ok) failures.push(href);
      }
    }
    expect(failures).toEqual([]);
    for (const insight of content.relatedInsights!) expect(VERIFIED_INSIGHT_PATHS.has(insight.path), insight.path).toBe(true);
  });

  it.each(GUIDE_PAGES)("%s renders its guide and FAQs with one H1", (slug) => {
    const content = contentFor(slug);
    const { container, getByText } = render(
      <ServicePageTemplate title={getService(slug)!.title} breadcrumbTrail={[routes.services]} service={content} showForEmployersLink />,
    );
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const h3s = [...container.querySelectorAll("h3")].map((h) => h.textContent);
    for (const section of content.guide!.sections) expect(h3s).toContain(section.heading);
    for (const faq of [...content.faqs, ...content.additionalFaqs!]) expect(getByText(faq.question)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\]\(/);
  });

  it("explains moving a contractor to a permanent role, citing the official transfer fee rules", () => {
    const section = contentFor("contract-staffing-firm-in-the-uk").guide!.sections.find((s) => /permanent role/i.test(s.heading));
    const hrefs = section!.paragraphs.flatMap((p) => extractInlineLinks(p).map((l) => l.href));
    expect(hrefs).toContain("https://www.gov.uk/employment-agencies-and-businesses/fees-to-hiring-companies-transfer-fees");
  });
});
