import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";

it("links to the sitemap from the footer", () => {
  render(<SiteFooter />);
  expect(screen.getByRole("link", { name: "Sitemap" })).toHaveAttribute("href", "/sitemap");
});
