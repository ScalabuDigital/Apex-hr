import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ServicePage from "@/app/services/[slug]/page";
import { categoryLocationCombos, serviceLocationCombos } from "@/config/service-locations";
import { serviceCategories, services } from "@/config/services";
import { partnershipPlans } from "@/content/partnership-plans";

const slugs = [...serviceCategories, ...services, ...serviceLocationCombos, ...categoryLocationCombos].map((entry) => entry.slug);

afterEach(cleanup);

describe("partnership pricing on service pages", () => {
  it("keeps the approved prices", () => {
    expect(partnershipPlans.map((plan) => [plan.name, plan.price])).toEqual([
      ["Starter Partner", "From £500 / month"],
      ["Growth Partner", "From £1,000 / month"],
      ["Scale Partner", "From £2,500 / month"],
      ["Enterprise Partner", "Custom pricing"],
    ]);
  });

  it.each(slugs)("shows the plans once on %s", async (slug) => {
    const { container } = render(await ServicePage({ params: Promise.resolve({ slug }) }));
    const band = within(screen.getByRole("region", { name: "Monthly HR partnership plans" }));
    for (const plan of partnershipPlans) {
      const card = band.getByRole("heading", { level: 3, name: plan.name }).closest("li");
      expect(card).toHaveTextContent(plan.price);
    }
    expect(band.getByText(/not a fixed fee for this service/)).toBeInTheDocument();
    expect(band.getByRole("link", { name: "Compare partnership plans" }).getAttribute("href")).toMatch(/^\/partnership\/?$/);
    container.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
      expect(script.innerHTML).not.toMatch(/"price"|"offers"/);
    });
  });
});
