import { describe, expect, it } from "vitest";
import { globalEquivalentPath, hreflangFor } from "@/lib/seo/hreflang";
import { buildMetadata } from "@/lib/seo/metadata";
import { services, serviceCategories } from "@/config/services";
import { sectors } from "@/config/sectors";

describe("UK ↔ global hreflang (D-022)", () => {
  it("pairs every service, service family and sector with its global page", () => {
    for (const entry of [...services, ...serviceCategories]) {
      expect(globalEquivalentPath(`/services/${entry.slug}/`), entry.slug).toBe(
        `/services/${entry.slug.replace(/-in-the-uk$/, "")}/`,
      );
    }
    for (const sector of sectors) {
      expect(globalEquivalentPath(`/sector/${sector.slug}/`), sector.slug).toBe(`/sector/${sector.slug.replace(/-in-the-uk$/, "")}/`);
    }
  });

  it("pairs the shared hub pages at the same path", () => {
    for (const path of ["/", "/services/", "/sector/", "/about/", "/contact/", "/for-employers/", "/for-candidates/", "/find-talent/"]) {
      expect(globalEquivalentPath(path)).toBe(path);
    }
  });

  it("does not pair pages with no global equivalent", () => {
    for (const path of [
      "/locations/leeds/",
      "/locations/",
      "/jobs/",
      "/insights/",
      "/privacy-policy/",
      "/services/retained-hr-services-firm-in-the-uk-leeds/",
      "/services/not-a-real-service-firm-in-the-uk/",
      "/training/",
      "/some-blog-post/",
    ]) {
      expect(globalEquivalentPath(path), path).toBeNull();
      expect(hreflangFor(path), path).toBeUndefined();
    }
  });

  it("marks the UK page en-GB and the global page en and x-default", () => {
    expect(hreflangFor("/services/executive-search-firm-in-the-uk/")).toEqual({
      "en-GB": "https://www.apexhrllc.co.uk/services/executive-search-firm-in-the-uk/",
      en: "https://www.apexhrllc.com/services/executive-search-firm/",
      "x-default": "https://www.apexhrllc.com/services/executive-search-firm/",
    });
  });

  it("adds the links to page metadata without changing the canonical", () => {
    const metadata = buildMetadata({ title: "About", path: "/about/", index: true });
    expect(metadata.alternates?.canonical).toBe("https://www.apexhrllc.co.uk/about/");
    expect(metadata.alternates?.languages).toEqual(hreflangFor("/about/"));
    expect(buildMetadata({ title: "Leeds", path: "/locations/leeds/" }).alternates?.languages).toBeUndefined();
  });
});
