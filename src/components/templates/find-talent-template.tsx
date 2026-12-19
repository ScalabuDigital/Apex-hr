import Link from "next/link";
import { ArrowUpRight, Check, Mail, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { FaqAccordion } from "@/components/content/faq-accordion";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionKicker } from "@/components/ui/section-kicker";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { findTalentCandidateLink, type FindTalentContent } from "@/content/find-talent";
import { FindTalentForm } from "@/features/find-talent/find-talent-form";

const contactLinkClasses =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-white underline decoration-gold underline-offset-4 hover:text-gold";

/**
 * Find Talent landing page: the four-step form sits in the hero, so the
 * page's one job starts on the first screen. Supporting content follows
 * for employers who want to know more before sending a brief.
 */
export function FindTalentTemplate({ content }: { content: FindTalentContent }) {
  return (
    <>
      <section className="bg-navy text-white">
        <Container size="wide" className="pb-16 pt-12 lg:pb-24">
          <Breadcrumbs trail={[routes.findTalent]} tone="dark" />
          <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-16">
            <div className="lg:pt-4">
              <SectionKicker tone="dark">{routes.findTalent.label}</SectionKicker>
              <h1 className="mt-4 font-display text-h1 font-bold">
                {content.heading} <span className="text-gold">{content.headingAccent}</span>
              </h1>
              <p className="mt-5 max-w-[52ch] text-lead text-white/80">{content.lead}</p>
              <ul className="mt-8 hidden flex-col gap-3 sm:flex">
                {content.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-body-lg text-white/90">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-gold" />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-10 hidden border-t border-white/15 pt-6 lg:block">
                <p className="text-body text-white/70">Prefer to talk first?</p>
                <div className="mt-2 flex flex-wrap gap-x-8 gap-y-1">
                  <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className={contactLinkClasses}>
                    <MessageCircle aria-hidden="true" className="h-4 w-4 text-gold" />
                    {`WhatsApp ${siteConfig.contactPhoneDisplay}`}
                  </a>
                  <a href={`mailto:${siteConfig.contactEmail}`} className={contactLinkClasses}>
                    <Mail aria-hidden="true" className="h-4 w-4 text-gold" />
                    {siteConfig.contactEmail}
                  </a>
                </div>
              </div>
            </div>
            <div className="min-w-0">
              <FindTalentForm copy={content.form} />
              <p className="mt-4 text-small text-white/70">
                Looking for a job instead?{" "}
                <Link href={findTalentCandidateLink.href} className="font-semibold text-white underline underline-offset-4">
                  {findTalentCandidateLink.label}
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section tone="page" contained={false}>
        <Container size="wide">
          <SectionHeading title={content.services.heading} />
          <ul className="mt-10 border-t border-border-subtle">
            {content.services.items.map((item) => (
              <li key={item.href} className="border-b border-border-subtle">
                <Link
                  href={item.href}
                  className="group flex items-center justify-between gap-6 py-6"
                >
                  <span className="grid flex-1 grid-cols-1 gap-1 md:grid-cols-[1fr_1.4fr] md:items-center md:gap-6">
                    <span className="font-display text-h4 font-bold text-navy underline-offset-4 group-hover:underline">
                      {item.title}
                    </span>
                    <span className="text-body text-text-secondary">{item.detail}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0 text-gold-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="warm" contained={false}>
        <Container size="wide">
          <SectionHeading title={content.steps.heading} />
          <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {content.steps.items.map((item, index) => (
              <li key={item.title} className="border-t-2 border-navy pt-5">
                <p aria-hidden="true" className="font-display text-h3 font-bold text-navy">
                  {index + 1}
                </p>
                <h3 className="mt-2 font-display text-h4 font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-body text-text-primary">{item.detail}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {content.places && (
        <Section tone="page" contained={false}>
          <Container size="wide">
            <SectionHeading title={content.places.heading} description={content.places.body} />
            <ul className="mt-8 flex flex-wrap gap-3">
              {content.places.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center rounded-md border border-border-subtle bg-surface-card px-4 text-body font-semibold text-navy transition-colors duration-(--duration-fast) hover:border-navy"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Section tone="card" contained={false}>
        <Container size="wide" className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <SectionHeading title="Questions employers ask" />
            <p className="mt-4 text-body text-text-secondary">
              Anything else? Email{" "}
              <a href={`mailto:${siteConfig.contactEmail}`} className="font-semibold text-navy underline underline-offset-4">
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </div>
          <FaqAccordion items={content.faqs} />
        </Container>
      </Section>
    </>
  );
}
