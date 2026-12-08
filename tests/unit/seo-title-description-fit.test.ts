import { describe, expect, it } from "vitest";
import { buildMetadata, fitDescription, fitTitle } from "@/lib/seo/metadata";
import { vacancyTitleOptions } from "@/lib/seo/vacancy-title";
import { buildComboMetaDescription } from "@/config/service-locations";
import { locationContent } from "@/content/locations-data";
import { locationLocalContent } from "@/content/locations-local-data";

describe("fitTitle", () => {
  it("keeps the site name when the title still fits", () => {
    expect(fitTitle("Retained HR Services Firm in the UK")).toEqual({
      text: "Retained HR Services Firm in the UK",
      value: "Retained HR Services Firm in the UK",
    });
  });

  it("drops the site name rather than letting the title be cut off", () => {
    const title = "HR Support for Small Businesses & Startups Firm in the UK";
    expect(fitTitle(title).value).toEqual({ absolute: title });
  });

  it("falls back to the next wording only when the preferred one cannot fit", () => {
    const options = ["A".repeat(70), "Short wording"];
    expect(fitTitle(options).text).toBe("Short wording");
  });

  it("never appends the site name twice", () => {
    expect(fitTitle("Something | Apex HR").value).toEqual({ absolute: "Something | Apex HR" });
  });
});

describe("fitDescription", () => {
  it("leaves descriptions that fit unchanged", () => {
    expect(fitDescription("A short description.")).toBe("A short description.");
  });

  it("cuts at the last full sentence when that keeps most of it", () => {
    const first = "First sentence that is long enough to keep most of the meaning for searchers and readers alike, yes indeed.";
    const result = fitDescription(`${first} Second sentence that pushes it well past the limit of what search results show.`);
    expect(result).toBe(first);
  });

  it("otherwise cuts at a word boundary with an ellipsis, within 160 characters", () => {
    const result = fitDescription("word ".repeat(60));
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith("word…")).toBe(true);
  });

  it("is applied to page, Open Graph and Twitter descriptions", () => {
    const metadata = buildMetadata({ title: "T", path: "/t/", description: "x ".repeat(120) });
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
    expect(metadata.openGraph?.description).toBe(metadata.description);
    expect(metadata.twitter?.description).toBe(metadata.description);
  });
});

describe("service-location descriptions", () => {
  it("name the location inside the sentence and fit search results", () => {
    const description = buildComboMetaDescription(
      "Apex HR is a retained HR services firm giving UK employers ongoing access to policy, compliance and employee-relations advice without an in-house team.",
      "Leeds",
      "Yorkshire and the Humber",
    );
    expect(description).toContain("employers in Leeds");
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

describe("vacancy titles", () => {
  it("adds 'Job' and the country for a single-country vacancy", () => {
    expect(vacancyTitleOptions("Farm Operations Manager", "Nigeria")[0]).toBe("Farm Operations Manager Job in Nigeria");
    expect(vacancyTitleOptions("Nurse", "UK")[0]).toBe("Nurse Job in the UK");
  });

  it("describes multi-country vacancies honestly", () => {
    expect(vacancyTitleOptions("Registered Nurse", "UK, USA, Canada")[0]).toBe("Registered Nurse Job: UK & International");
    expect(vacancyTitleOptions("Fintech Engineer", "Nigeria, Kenya")[0]).toBe("Fintech Engineer Job: International");
  });

  it("always ends with the plain role title as a last resort", () => {
    const options = vacancyTitleOptions("Data Engineer", "");
    expect(options.at(-1)).toBe("Data Engineer");
  });
});

describe("location-specific content", () => {
  it("gives every location page its own priorities and FAQs", () => {
    for (const location of locationContent) {
      const local = locationLocalContent[location.slug];
      expect(local, location.slug).toBeDefined();
      expect(local.priorities).toHaveLength(3);
      expect(local.faqs).toHaveLength(2);
    }
    expect(Object.keys(locationLocalContent).sort()).toEqual(locationContent.map((l) => l.slug).sort());
  });

  it("never repeats a priority or FAQ across locations", () => {
    const priorities = Object.values(locationLocalContent).flatMap((l) => l.priorities.map((p) => p.detail));
    const questions = Object.values(locationLocalContent).flatMap((l) => l.faqs.map((f) => f.question));
    const ids = [...locationContent.flatMap((l) => l.faqs.map((f) => f.id)), ...Object.values(locationLocalContent).flatMap((l) => l.faqs.map((f) => f.id))];
    expect(new Set(priorities).size).toBe(priorities.length);
    expect(new Set(questions).size).toBe(questions.length);
    expect(new Set(ids.filter((id) => id !== "office")).size).toBe(ids.filter((id) => id !== "office").length);
  });

  it("makes no unverified figures, prices or office claims", () => {
    const text = JSON.stringify(locationLocalContent);
    expect(text).not.toMatch(/\d/);
    expect(text).not.toMatch(/£|\$|€/);
    expect(text).not.toMatch(/(our|apex hr's|an apex hr) (local )?(office|branch)|local office/i);
  });
});
