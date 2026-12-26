import fs from "node:fs";
import path from "node:path";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ContactPage from "@/app/contact/page";
import { SiteFooter } from "@/components/layout/site-footer";
import { locationContent } from "@/content/locations-data";
import { getOrganizationJsonLd } from "@/lib/seo/structured-data";

const ADDRESS = "Covent Garden, London, WC2H 9JQ";

describe("business address", () => {
  it("is the same on the contact page, footer and llms.txt", () => {
    expect(renderToString(<ContactPage />)).toContain(ADDRESS);
    expect(renderToString(<SiteFooter />)).toContain(ADDRESS);
    expect(fs.readFileSync(path.join(process.cwd(), "public/llms.txt"), "utf8")).toContain(`Address: ${ADDRESS}`);
  });

  it("is in the Organization schema without an unconfirmed street line", () => {
    const { address } = getOrganizationJsonLd();
    expect(address).toEqual({ "@type": "PostalAddress", addressLocality: "London", postalCode: "WC2H 9JQ", addressCountry: "GB" });
  });

  it("appears on the London location only; other locations still say there is no confirmed office", () => {
    for (const location of locationContent) {
      const answers = location.faqs.map((faq) => faq.answer).join(" ");
      expect(answers.includes(ADDRESS), location.slug).toBe(location.slug === "london");
      expect(answers.includes("does not represent a confirmed local office"), location.slug).toBe(location.slug !== "london");
    }
  });
});
