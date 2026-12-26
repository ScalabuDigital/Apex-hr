import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ServicePage from "@/app/services/[slug]/page";
import { SiteFooter } from "@/components/layout/site-footer";
import { routes } from "@/config/routes";
import { services } from "@/config/services";

afterEach(cleanup);

describe("no expert placeholders while there are no approved profiles", () => {
  it("leaves Experts out of the footer until its route is ready", () => {
    const { container } = render(<SiteFooter />);
    const linked = [...container.querySelectorAll("a")].some((a) => a.getAttribute("href")?.startsWith("/experts"));
    expect(linked).toBe(routes.experts.readyToIndex);
  });

  it.each(services.map((service) => service.slug))("shows none on %s", async (slug) => {
    const { container } = render(await ServicePage({ params: Promise.resolve({ slug }) }));
    expect(container).not.toHaveTextContent("A relevant Apex expert");
  });
});
