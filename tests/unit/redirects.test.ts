import { describe, expect, it } from "vitest";
import { redirectRules } from "@/config/redirects";
import { serviceCategories, services } from "@/config/services";

describe("redirect registry", () => {
  it("contains the full 72-rule master-workbook registry plus the 44 Batch 3 category-location redirects, 1 article redirect and 6 old service addresses", () => {
    expect(redirectRules.length).toBe(123);
  });

  it("sends the retired small-business HR article address to the live article (D-024)", () => {
    const rule = redirectRules.find((entry) => entry.source === "/15-small-business-hr-support-companies-uk/");
    expect(rule?.destination).toBe("/15-small-business-hr-support-companies-in-the-uk/");
  });

  it("sends the old service addresses linked from articles to live service pages (D-025)", () => {
    const expected: Record<string, string> = {
      "/services/outsourced-hr-services/": "/services/outsourced-hr-services-firm-in-the-uk/",
      "/services/retained-hr-services/": "/services/retained-hr-services-firm-in-the-uk/",
      "/services/payroll-advisory/": "/services/payroll-advisory-firm-in-the-uk/",
      "/services/employee-handbooks-hr-policies/": "/services/employee-handbooks-and-hr-policies-firm-in-the-uk/",
      "/services/fractional-hr-director-chief-people-officer/": "/services/fractional-hr-director-chief-people-officer-firm-in-the-uk/",
      "/services/hr-compliance-audit/": "/services/hr-compliance-audit-firm-in-the-uk/",
    };
    const livePaths = new Set([...services, ...serviceCategories].map((entry) => `/services/${entry.slug}/`));
    for (const [source, destination] of Object.entries(expected)) {
      expect(redirectRules.find((rule) => rule.source === source)?.destination).toBe(destination);
      expect(livePaths.has(destination), `${destination} is not a service page`).toBe(true);
    }
  });

  it("has no duplicate source URLs", () => {
    const sources = redirectRules.map((rule) => rule.source);
    const seen = new Map<string, number>();
    for (const source of sources) seen.set(source, (seen.get(source) ?? 0) + 1);
    const duplicates = [...seen.entries()].filter(([, count]) => count > 1).map(([source]) => source);
    expect(duplicates, `Duplicate redirect sources: ${duplicates.join(", ")}`).toEqual([]);
  });

  it("never redirects a source to itself", () => {
    const selfRedirects = redirectRules.filter((rule) => rule.source === rule.destination);
    expect(selfRedirects).toEqual([]);
  });

  it("has no redirect chains (a destination that is itself another rule's source)", () => {
    const sources = new Set(redirectRules.map((rule) => rule.source));
    const chains = redirectRules.filter((rule) => sources.has(rule.destination));
    expect(
      chains,
      `Redirect chains found (destination is also a source): ${chains
        .map((r) => `${r.source} -> ${r.destination}`)
        .join(", ")}`,
    ).toEqual([]);
  });

  it("has every source and destination in lowercase, trailing-slash form", () => {
    const invalid = redirectRules.filter((rule) => {
      const check = (path: string) => path === path.toLowerCase() && path.endsWith("/") && path.startsWith("/");
      return !check(rule.source) || !check(rule.destination);
    });
    expect(invalid, `Malformed redirect rule paths: ${JSON.stringify(invalid)}`).toEqual([]);
  });

  it("has a non-empty reason for every rule", () => {
    const missing = redirectRules.filter((rule) => !rule.reason.trim());
    expect(missing).toEqual([]);
  });
});
