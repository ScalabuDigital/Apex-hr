import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionKicker } from "@/components/ui/section-kicker";
import { TRAINING_BAND_SERVICE_SLUGS, TRAINING_READY_TO_INDEX, trainingHubs } from "@/config/training";

/**
 * Links the learning and leadership service pages to the UK training
 * section. Renders nothing until the training pages are published
 * (`TRAINING_READY_TO_INDEX`), so draft pages are never linked from live ones.
 */
export function TrainingBand({ serviceSlug }: { serviceSlug: string }) {
  if (!TRAINING_READY_TO_INDEX || !TRAINING_BAND_SERVICE_SLUGS.includes(serviceSlug)) return null;
  return (
    <section aria-labelledby="training-band" className="bg-surface-card p-8 sm:p-10 lg:p-14">
      <SectionKicker tone="light">Training in the UK</SectionKicker>
      <h2 id="training-band" className="mt-4 max-w-2xl font-display text-h2 font-bold text-navy">
        Corporate training and professional exam preparation
      </h2>
      <p className="mt-4 max-w-2xl text-body-lg text-text-secondary">
        Practical programmes for managers and teams, and tutor-led preparation for SHRM, ACCA, CIMA, PMP and PRINCE2 exams.
      </p>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        {(["corporate", "professional"] as const).map((id) => (
          <Link
            key={id}
            href={trainingHubs[id].path}
            className="inline-flex items-center gap-2 text-body font-semibold text-navy underline-offset-4 hover:underline"
          >
            {id === "corporate" ? "Corporate training" : "Exam preparation"}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-gold-ink" />
          </Link>
        ))}
      </div>
    </section>
  );
}
