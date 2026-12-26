import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section } from "@/components/layout/section";
import { FadeUp } from "@/components/motion/fade-up";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { SectionKicker } from "@/components/ui/section-kicker";
import { routes } from "@/config/routes";
import { sitemapPageLead } from "@/content/sitemap-page";
import { getHtmlSitemapSections, type HtmlSitemapLink } from "@/lib/seo/html-sitemap";
import { buildMetadata } from "@/lib/seo/metadata";
import { getBreadcrumbJsonLd, getWebPageJsonLd, toJsonLdScript } from "@/lib/seo/structured-data";

const DESCRIPTION =
  "Browse every page on the Apex HR website: HR and recruitment services, training, sectors, UK locations, current vacancies and our latest articles.";

export const metadata = buildMetadata({
  title: "Sitemap",
  description: DESCRIPTION,
  path: routes.sitemap.path,
  index: routes.sitemap.readyToIndex,
});

/** Prefetching is off: the page holds several hundred links. */
function LinkList({ links }: { links: HtmlSitemapLink[] }) {
  return (
    <ul className="gap-x-10 sm:columns-2 lg:columns-3">
      {links.map((link) => (
        <li key={link.path} className="break-inside-avoid py-1.5">
          <Link href={link.path} prefetch={false} className="text-body text-navy underline-offset-4 hover:text-gold-ink hover:underline">
            {link.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Visitor-facing sitemap (docs/URL-DECISION-REGISTER.md D-028). The XML
 * sitemaps stay the version for search engines: current browsers no longer
 * apply their stylesheet, so visitors would only see raw XML there.
 */
export default async function SitemapPage() {
  const sections = await getHtmlSitemapSections();
  const jsonLd = [
    getWebPageJsonLd({ path: routes.sitemap.path, name: "Sitemap | Apex HR", description: DESCRIPTION }),
    getBreadcrumbJsonLd(routes.home.label, [routes.sitemap]),
  ];

  return (
    <div className="bg-surface-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(jsonLd) }} />
      <Section tone="page">
        <Breadcrumbs trail={[routes.sitemap]} />
        <RevealHeading className="mt-6 max-w-(--container-reading)">
          <SectionKicker>Find a page</SectionKicker>
          <h1 className="mt-3 font-display text-h1 font-bold text-navy">Sitemap</h1>
        </RevealHeading>
        <FadeUp delay={0.15} className="mt-4 max-w-(--container-reading)">
          <p className="text-lead text-text-secondary">{sitemapPageLead}</p>
        </FadeUp>
        <nav aria-label="Sitemap sections" className="mt-8">
          <ul className="flex flex-wrap gap-3">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-flex min-h-11 items-center border border-border-strong bg-white px-4 text-small font-semibold text-navy hover:border-navy"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section tone="card">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="scroll-mt-28 border-t border-border-subtle py-10 first:border-t-0 first:pt-0 last:pb-0"
          >
            <h2 id={`${section.id}-heading`} className="font-display text-h3 font-bold text-navy">
              {section.title}
            </h2>
            <div className="mt-5 flex flex-col gap-8">
              {section.groups.map((group, index) => (
                <div key={group.heading?.path ?? index}>
                  {group.heading && (
                    <h3 className="mb-2 text-body font-bold">
                      <Link
                        href={group.heading.path}
                        prefetch={false}
                        className="text-gold-ink underline-offset-4 hover:text-navy hover:underline"
                      >
                        {group.heading.title}
                      </Link>
                    </h3>
                  )}
                  <LinkList links={group.links} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </Section>
    </div>
  );
}
