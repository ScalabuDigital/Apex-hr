import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";
import { getOrganizationJsonLd } from "@/lib/seo/structured-data";

const profiles = {
  LinkedIn: "https://www.linkedin.com/company/apexhrllc/",
  Instagram: "https://www.instagram.com/apexhrllc/",
  Facebook: "https://www.facebook.com/people/Apex-HR-LLC/61595373056259/",
  YouTube: "https://www.youtube.com/@ApexHRllc",
};

describe("social profiles", () => {
  it("links every confirmed profile from the footer with a descriptive name", () => {
    render(<SiteFooter />);
    const list = screen.getByRole("list", { name: "Apex HR on social media" });
    expect(within(list).getAllByRole("link")).toHaveLength(4);
    for (const [platform, url] of Object.entries(profiles)) {
      const link = within(list).getByRole("link", { name: `Apex HR on ${platform} (opens in a new tab)` });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("lists the same profiles, without tracking parameters, in Organization sameAs", () => {
    const { sameAs } = getOrganizationJsonLd();
    expect(sameAs).toEqual(Object.values(profiles));
    expect(sameAs.join()).not.toContain("?");
  });
});
