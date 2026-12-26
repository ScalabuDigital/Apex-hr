import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { partnershipPlans } from "@/content/partnership-plans";

// Async server component that fetches WordPress; not under test here.
vi.mock("@/components/sections/insights-section", () => ({ InsightsSection: () => null }));

const { default: HomePage } = await import("@/app/page");

describe("homepage pricing", () => {
  it("shows the partnership plans in place of the experts section", () => {
    const { container } = render(<HomePage />);
    const pricing = screen.getByRole("region", { name: "Monthly HR partnership plans" });
    for (const plan of partnershipPlans) {
      expect(within(pricing).getByRole("heading", { level: 3, name: plan.name }).closest("li")).toHaveTextContent(plan.price);
    }
    expect(pricing).not.toHaveTextContent("this service");
    expect(screen.queryByText("The people behind Apex HR")).toBeNull();

    const order = [...container.querySelectorAll("h2")].map((heading) => heading.textContent);
    expect(order.indexOf("Monthly HR partnership plans")).toBeGreaterThan(order.indexOf("How we approach employer challenges"));
  });
});
