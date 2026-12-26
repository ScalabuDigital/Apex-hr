import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionKicker } from "@/components/ui/section-kicker";
import { LinkButton } from "@/components/ui/link-button";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";
import { routes } from "@/config/routes";
import { partnershipPlans } from "@/content/partnership-plans";
import { cn } from "@/lib/utils";

/**
 * Partnership plan prices, shown on every service page (D-026) and on the
 * homepage (D-027). These are the prices of the monthly plans, not of an
 * individual service, so the copy says so and no price is added to the
 * Service structured data. `homepage` uses the homepage's own spacing,
 * surface and wording.
 */
export function PartnershipPricingBand({ className, homepage = false }: { className?: string; homepage?: boolean }) {
  return (
    <section
      aria-labelledby="pricing"
      className={cn(
        homepage ? "bg-surface-card px-(--page-gutter) py-16 md:py-20 lg:py-28" : "bg-surface-warm p-8 sm:p-10 lg:p-14",
        className,
      )}
    >
      <RevealHeading>
        <SectionKicker tone="light">Pricing</SectionKicker>
        <h2 id="pricing" className={cn("mt-4 max-w-2xl scroll-mt-24 font-display font-bold text-navy", homepage ? "text-h1" : "text-h2")}>
          Monthly HR partnership plans
        </h2>
        <p className="mt-4 max-w-3xl text-body-lg text-text-secondary">
          Work with us on a rolling monthly plan.{" "}
          {!homepage && "These are plan prices, not a fixed fee for this service. "}
          If you need support with a single project or role, tell us what you need and we will discuss the scope and
          cost with you.
        </p>
      </RevealHeading>
      <StaggerContainer>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {partnershipPlans.map((plan) => (
            <StaggerItem
              key={plan.id}
              as="li"
              className={cn(
                "flex h-full flex-col rounded-md border border-border-subtle p-6",
                homepage ? "bg-surface-page" : "bg-white",
              )}
            >
              <h3 className="font-display text-h4 font-bold text-navy">{plan.name}</h3>
              <p className="mt-3 font-display text-h3 font-bold text-navy">
                {plan.comparisonPrice}
                {plan.id !== "enterprise" && <span className="font-body text-body font-normal"> / month</span>}
              </p>
              <p className="mt-2 text-small font-semibold text-text-accent-light">
                {plan.id === "enterprise" ? "Tailored support" : `${plan.allocation} per month`}
              </p>
              <p className="mt-4 text-body text-text-secondary">{plan.summary}</p>
            </StaggerItem>
          ))}
        </ul>
      </StaggerContainer>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <LinkButton href={`${routes.contact.path}#contact-form-area`} variant="primary" surface="light">
          Discuss pricing
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </LinkButton>
        <Link
          href={routes.partnership.path}
          className="inline-flex items-center gap-2 text-body font-semibold text-navy underline underline-offset-4"
        >
          Compare partnership plans
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
