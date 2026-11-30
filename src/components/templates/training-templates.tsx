import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Info, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SectionKicker } from "@/components/ui/section-kicker";
import { LinkButton } from "@/components/ui/link-button";
import { FaqAccordion } from "@/components/content/faq-accordion";
import { TrainingEnquiryForm } from "@/components/content/training-enquiry-form";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { FadeUp } from "@/components/motion/fade-up";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";
import { getService } from "@/config/services";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import {
  programmesFor,
  trainingHubs,
  trainingProgrammePath,
  type TrainingAudience,
  type TrainingProgramme,
} from "@/config/training";
import {
  examIndependenceNotice,
  type TrainingHubContent,
  type TrainingProgrammeContent,
} from "@/content/training-data";
import type { RouteRecord } from "@/types/route";

const audienceLabel: Record<TrainingAudience, string> = {
  corporate: "Corporate training · UK",
  professional: "Exam preparation · UK",
};

function Hero({
  trail,
  kicker,
  h1,
  summary,
  primaryLabel,
  secondary,
}: {
  trail: RouteRecord[];
  kicker: string;
  h1: string;
  summary: string;
  primaryLabel?: string;
  secondary?: { href: string; label: string };
}) {
  return (
    <header className="bg-navy p-8 sm:p-10 lg:p-16">
      <div className="flex max-w-4xl flex-col gap-6">
        <Breadcrumbs trail={trail} tone="dark" />
        <RevealHeading>
          <SectionKicker tone="dark">{kicker}</SectionKicker>
          <h1 className="mt-4 font-display text-display font-bold text-white">{h1}</h1>
        </RevealHeading>
        <FadeUp delay={0.15} className="flex flex-col gap-6">
          <p className="max-w-2xl text-lead text-white/75">{summary}</p>
          {(primaryLabel || secondary) && (
            <div className="flex flex-wrap items-center gap-4">
              {primaryLabel && (
                <LinkButton href="#enquire" variant="primary" surface="dark">
                  {primaryLabel}
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
              )}
              {secondary && (
                <LinkButton href={secondary.href} variant="secondary" surface="dark">
                  {secondary.label}
                </LinkButton>
              )}
            </div>
          )}
        </FadeUp>
      </div>
    </header>
  );
}

function ProgrammeList({ audience, excludeSlug }: { audience: TrainingAudience; excludeSlug?: string }) {
  const programmes = programmesFor(audience).filter((programme) => programme.slug !== excludeSlug);
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {programmes.map((programme) => (
        <li key={programme.slug}>
          <Link
            href={trainingProgrammePath(programme)}
            className="flex h-full items-start justify-between gap-3 rounded-md border border-border-subtle bg-surface-card p-5 font-display text-h4 font-bold text-navy transition-colors duration-(--duration-fast) hover:border-navy"
          >
            {programme.title}
            <ArrowUpRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-gold-ink" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PointsGrid({ points }: { points: { title: string; detail: string }[] }) {
  return (
    <StaggerContainer>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {points.map((point) => (
          <StaggerItem key={point.title} as="li" className="rounded-md border border-border-subtle bg-surface-card p-5">
            <span className="block font-display text-h4 font-bold text-navy">{point.title}</span>
            <span className="mt-2 block text-body text-text-secondary">{point.detail}</span>
          </StaggerItem>
        ))}
      </ul>
    </StaggerContainer>
  );
}

function FaqBlock({ faqs, heading }: { faqs: TrainingHubContent["faqs"]; heading: string }) {
  if (faqs.length === 0) return null;
  return (
    <section aria-labelledby="training-faqs" className="bg-surface-card p-8 sm:p-10 lg:p-14">
      <RevealHeading>
        <SectionKicker tone="light">Frequently asked questions</SectionKicker>
        <h2 id="training-faqs" className="mt-4 max-w-2xl font-display text-h2 font-bold text-navy">
          {heading}
        </h2>
      </RevealHeading>
      <FaqAccordion items={faqs} className="mt-8 max-w-3xl" />
    </section>
  );
}

function EnquirySection({
  audience,
  heading,
  intro,
  defaultProgramme,
}: {
  audience: TrainingAudience;
  heading: string;
  intro: string;
  defaultProgramme?: string;
}) {
  return (
    <section id="enquire" aria-labelledby="enquire-heading" className="scroll-mt-24 p-8 sm:p-10 lg:p-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <RevealHeading>
          <SectionKicker tone="light">{audience === "corporate" ? "Request a proposal" : "Enquire"}</SectionKicker>
          <h2 id="enquire-heading" className="mt-4 font-display text-h2 font-bold text-navy">
            {heading}
          </h2>
          <p className="mt-4 max-w-md text-body text-text-secondary">{intro}</p>
          <p className="mt-4 max-w-md text-small text-text-secondary">
            Prefer to talk? Message us on{" "}
            <a href={siteConfig.whatsappUrl} className="font-semibold text-navy underline underline-offset-4">
              WhatsApp
            </a>{" "}
            or email <span className="font-semibold text-navy">{siteConfig.contactEmail}</span>.
          </p>
        </RevealHeading>
        <TrainingEnquiryForm
          audience={audience}
          programmeOptions={programmesFor(audience).map((programme) => programme.title)}
          defaultProgramme={defaultProgramme}
        />
      </div>
    </section>
  );
}

export function TrainingHubTemplate({ hub, trail }: { hub: TrainingHubContent; trail: RouteRecord[] }) {
  const audience = hub.id === "all" ? undefined : hub.id;
  return (
    <div className="bg-surface-page">
      <Hero
        trail={trail}
        kicker={audience ? audienceLabel[audience] : "Training · UK"}
        h1={hub.h1}
        summary={hub.heroSummary}
        primaryLabel={audience === "corporate" ? "Request a training proposal" : audience ? "Enquire now" : undefined}
      />

      <section className="grid grid-cols-1 gap-10 p-8 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-14">
        <FadeUp className="flex flex-col gap-4">
          {hub.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="max-w-2xl text-body-lg text-text-secondary">
              {paragraph}
            </p>
          ))}
        </FadeUp>
        <aside className="rounded-md bg-surface-card p-8">
          <ul className="flex flex-col gap-4">
            {hub.points.map((point) => (
              <li key={point.title} className="flex items-start gap-3">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" />
                <span>
                  <span className="block font-semibold text-navy">{point.title}</span>
                  <span className="block text-body text-text-secondary">{point.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {(audience ? [audience] : (["corporate", "professional"] as const)).map((group) => (
        <section key={group} aria-labelledby={`programmes-${group}`} className="px-8 pb-10 sm:px-10 lg:px-14 lg:pb-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id={`programmes-${group}`} className="font-display text-h2 font-bold text-navy">
              {group === "corporate" ? "Programmes for organisations" : "Exam preparation for professionals"}
            </h2>
            {!audience && (
              <Link
                href={trainingHubs[group].path}
                className="text-caption font-bold uppercase tracking-widest text-gold-ink underline-offset-4 hover:underline"
              >
                {group === "corporate" ? "About corporate training" : "About exam preparation"}
              </Link>
            )}
          </div>
          <div className="mt-6">
            <ProgrammeList audience={group} />
          </div>
        </section>
      ))}

      <FaqBlock faqs={hub.faqs} heading="Questions about training in the UK" />

      {audience && (
        <EnquirySection
          audience={audience}
          heading={audience === "corporate" ? "Tell us what your teams need" : "Tell us which exam you're preparing for"}
          intro={
            audience === "corporate"
              ? "We'll arrange a short consultation, then send a proposal. There's no commitment until you accept it."
              : "We'll confirm formats, timings and what's included for your programme."
          }
        />
      )}

      <div className="flex flex-wrap gap-4 bg-surface-page px-8 pb-10 sm:px-10 lg:px-14">
        <Link
          href="/services/learning-and-leadership-development-firm-in-the-uk/"
          className="text-body font-semibold text-navy underline-offset-4 hover:underline"
        >
          Learning & leadership development services
        </Link>
        <Link href={routes.services.path} className="text-body font-semibold text-navy underline-offset-4 hover:underline">
          View all services
        </Link>
      </div>
    </div>
  );
}

export function TrainingProgrammeTemplate({
  programme,
  content,
  trail,
}: {
  programme: TrainingProgramme;
  content: TrainingProgrammeContent;
  trail: RouteRecord[];
}) {
  const isCorporate = programme.audience === "corporate";
  const relatedServices = content.relatedServiceSlugs
    .map((slug) => getService(slug))
    .filter((service): service is NonNullable<typeof service> => Boolean(service));

  return (
    <div className="bg-surface-page">
      <Hero
        trail={trail}
        kicker={audienceLabel[programme.audience]}
        h1={content.h1}
        summary={content.heroSummary}
        primaryLabel={isCorporate ? "Request a training proposal" : "Enquire about this programme"}
        secondary={
          isCorporate
            ? { href: routes.contact.path, label: "Book a training consultation" }
            : { href: siteConfig.whatsappUrl, label: "Speak to a course adviser" }
        }
      />

      {content.exam && (
        <div className="flex items-start gap-3 border-b border-border-subtle bg-surface-card px-8 py-5 sm:px-10 lg:px-14">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" />
          <p className="max-w-4xl text-small text-text-secondary">{examIndependenceNotice(content.exam.awardingBody)}</p>
        </div>
      )}

      <section className="grid grid-cols-1 gap-10 p-8 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-14">
        <div>
          <RevealHeading>
            <h2 className="max-w-xl font-display text-h1 font-bold text-navy">{content.challengeHeading}</h2>
          </RevealHeading>
          <FadeUp delay={0.1} className="mt-4 flex flex-col gap-4">
            {content.challenge.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="max-w-xl text-body-lg text-text-secondary">
                {paragraph}
              </p>
            ))}
          </FadeUp>
        </div>
        <aside className="rounded-md bg-surface-card p-8">
          <SectionKicker tone="light">Who it&apos;s for</SectionKicker>
          <StaggerContainer>
            <ul className="mt-5 flex flex-col gap-3">
              {content.whoFor.map((item) => (
                <StaggerItem key={item} as="li" className="flex items-start gap-3 text-body text-text-primary">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" />
                  {item}
                </StaggerItem>
              ))}
            </ul>
          </StaggerContainer>
        </aside>
      </section>

      <section aria-labelledby="covers" className="px-8 pb-10 sm:px-10 lg:px-14 lg:pb-14">
        <RevealHeading>
          <SectionKicker tone="light">{isCorporate ? "What the programme covers" : "What preparation covers"}</SectionKicker>
          <h2 id="covers" className="mt-4 font-display text-h2 font-bold text-navy">
            {isCorporate ? "Built around the skills your teams use" : "Content and exam technique together"}
          </h2>
        </RevealHeading>
        <div className="mt-8">
          <PointsGrid points={content.covers} />
        </div>
      </section>

      {content.exam ? (
        <section aria-labelledby="exam-details" className="grid grid-cols-1 gap-8 bg-navy p-8 sm:p-10 lg:grid-cols-2 lg:p-14">
          <RevealHeading>
            <SectionKicker tone="dark">About the exam</SectionKicker>
            <h2 id="exam-details" className="mt-4 font-display text-h2 font-bold text-white">
              Set and awarded by {content.exam.awardingBody}
            </h2>
            <p className="mt-4 max-w-lg text-body-lg text-white/80">{content.exam.structure}</p>
          </RevealHeading>
          <FadeUp delay={0.1} className="flex flex-col gap-4">
            <div className="rounded-md border border-white/15 bg-white/5 p-5">
              <span className="block font-display text-body font-bold text-white">Registration and exam fees</span>
              <span className="mt-1 block text-small text-white/75">{content.exam.registration}</span>
            </div>
            <div className="rounded-md border border-white/15 bg-white/5 p-5">
              <span className="block font-display text-body font-bold text-white">Current rules</span>
              <span className="mt-1 block text-small text-white/75">{content.exam.checkCurrentRules}</span>
            </div>
          </FadeUp>
        </section>
      ) : (
        <section aria-labelledby="outcomes" className="bg-navy p-8 sm:p-10 lg:p-14">
          <RevealHeading>
            <SectionKicker tone="dark">What changes</SectionKicker>
            <h2 id="outcomes" className="mt-4 font-display text-h2 font-bold text-white">
              Outcomes to expect
            </h2>
          </RevealHeading>
          <StaggerContainer>
            <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {content.outcomes.map((item) => (
                <StaggerItem key={item} as="li" className="flex items-start gap-3 rounded-md border border-white/15 bg-white/5 p-5 text-body text-white/85">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  {item}
                </StaggerItem>
              ))}
            </ul>
          </StaggerContainer>
        </section>
      )}

      <section aria-labelledby="approach" className="p-8 sm:p-10 lg:p-14">
        <RevealHeading>
          <SectionKicker tone="light">How it works</SectionKicker>
          <h2 id="approach" className="mt-4 font-display text-h2 font-bold text-navy">
            {isCorporate ? "From needs assessment to follow-up" : "From first conversation to exam day"}
          </h2>
        </RevealHeading>
        <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {content.approach.map((step, index) => (
            <li key={step.title} className="rounded-md border border-border-subtle bg-surface-card p-5">
              <span className="text-caption font-bold uppercase tracking-widest text-gold-ink">Step {index + 1}</span>
              <span className="mt-2 block font-display text-h4 font-bold text-navy">{step.title}</span>
              <span className="mt-2 block text-body text-text-secondary">{step.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <FaqBlock faqs={content.faqs} heading={`Questions about ${programme.title.toLowerCase()}`} />

      <EnquirySection
        audience={programme.audience}
        defaultProgramme={programme.title}
        heading={isCorporate ? "Request a training proposal" : "Enquire about this programme"}
        intro={
          isCorporate
            ? "Tell us about your teams. We'll arrange a short consultation, then send a proposal with the outline, delivery plan and fees."
            : "We'll confirm formats, timings, what's included and fees for this programme."
        }
      />

      <section aria-labelledby="related" className="border-t border-border-subtle p-8 sm:p-10 lg:p-14">
        <h2 id="related" className="font-display text-h3 font-bold text-navy">
          {isCorporate ? "Other programmes for organisations" : "Other exam preparation"}
        </h2>
        <div className="mt-6">
          <ProgrammeList audience={programme.audience} excludeSlug={programme.slug} />
        </div>
        {relatedServices.length > 0 && (
          <>
            <h3 className="mt-10 font-display text-h4 font-bold text-navy">Related Apex HR services</h3>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {relatedServices.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}/`}
                    className="text-body font-semibold text-navy underline-offset-4 hover:underline"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {!isCorporate && (
          <p className="mt-8 flex items-center gap-2 text-small text-text-secondary">
            <MessageCircle aria-hidden="true" className="h-4 w-4 text-gold-ink" />
            Looking for HR or finance roles? Browse the{" "}
            <Link href={routes.jobs.path} className="font-semibold text-navy underline underline-offset-4">
              Apex HR job board
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}
