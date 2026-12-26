import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactEnquiryForm } from "@/components/content/contact-enquiry-form";
import { SectionKicker } from "@/components/ui/section-kicker";
import { LinkButton } from "@/components/ui/link-button";
import { siteConfig } from "@/config/site";
import type { ArticleService } from "@/lib/articles/conversion";

export const ARTICLE_ENQUIRY_ID = "enquiry";

/** Prompt shown between two sections of an article, matched to its subject. */
export function ArticleInlineCta({ service }: { service: ArticleService }) {
  return (
    <aside
      aria-label={`Apex HR support: ${service.title}`}
      className="my-12 rounded-md border-l-4 border-gold bg-surface-warm p-6 sm:p-8"
    >
      <p className="text-caption font-semibold uppercase tracking-[0.08em] text-text-accent-light">How Apex HR can help</p>
      <p className="mt-2 font-display text-h3 font-bold text-navy">{service.title}</p>
      <p className="mt-3 text-body text-text-secondary">{service.summary}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <LinkButton href={`#${ARTICLE_ENQUIRY_ID}`} variant="primary" surface="light" data-analytics-id="article-inline-enquiry">
          Speak to an adviser
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </LinkButton>
        <Link
          href={service.path}
          className="text-body font-semibold text-navy underline underline-offset-4"
          data-analytics-id="article-inline-service"
        >
          See the service and pricing
        </Link>
      </div>
    </aside>
  );
}

/** Enquiry form placed directly after the article, so readers can act without changing page. */
export function ArticleEnquirySection({ service }: { service: ArticleService | null }) {
  return (
    <section
      id={ARTICLE_ENQUIRY_ID}
      aria-labelledby="article-enquiry-heading"
      className="scroll-mt-20 bg-surface-warm px-5 py-14 sm:px-10 lg:px-14 lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div>
          <SectionKicker tone="light">Talk to Apex HR</SectionKicker>
          <h2 id="article-enquiry-heading" className="mt-4 font-display text-h2 font-bold text-navy">
            {service ? `Need help with this? Ask us about ${service.title}` : "Need help with this in your business?"}
          </h2>
          <p className="mt-4 text-body-lg text-text-secondary">
            Tell us what you are dealing with. An adviser will read your message and reply by email.
          </p>
          <p className="mt-6 text-body text-text-secondary">
            Prefer to message or email?{" "}
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-navy underline underline-offset-4"
              data-analytics-id="article-enquiry-whatsapp"
            >
              WhatsApp us
            </a>{" "}
            or write to{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-semibold text-navy underline underline-offset-4">
              {siteConfig.contactEmail}
            </a>
            .
          </p>
        </div>
        <ContactEnquiryForm short topic={service?.title} purpose={service && !service.isHiring ? "hr-support" : "hiring"} />
      </div>
    </section>
  );
}
