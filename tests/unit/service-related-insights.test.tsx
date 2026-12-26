import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ServicePage from "@/app/services/[slug]/page";
import { serviceContent } from "@/content/services-data";

/** Services with no published article that genuinely covers the subject. */
const WITHOUT_ARTICLES = [
  "skilled-worker-sponsorship-hr-support-firm-in-the-uk",
  "culture-transformation-firm-in-the-uk",
  "executive-compensation-and-share-schemes-firm-in-the-uk",
  "global-mobility-and-expatriate-hr-management-firm-in-the-uk",
];

afterEach(cleanup);

describe("related articles on service pages", () => {
  it("covers every service except those with no fitting article", () => {
    expect(serviceContent.filter((s) => !s.relatedInsights?.length).map((s) => s.slug).sort()).toEqual([...WITHOUT_ARTICLES].sort());
  });

  it.each(serviceContent)("shows article links or no box on $slug", async ({ slug, relatedInsights = [] }) => {
    const paths = relatedInsights.map((insight) => insight.path);
    expect(new Set(paths).size).toBe(paths.length);
    const { container } = render(await ServicePage({ params: Promise.resolve({ slug }) }));
    expect(container).not.toHaveTextContent("A relevant insight article will appear here");
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")?.replace(/\/$/, ""));
    for (const path of paths) {
      expect(path).toMatch(/^\/[a-z0-9-]+\/$/);
      expect(hrefs).toContain(path.replace(/\/$/, ""));
    }
  });
});
