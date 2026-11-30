import type { RouteRecord } from "@/types/route";

/**
 * UK training pages (Wave 1), approved on 30 November 2026 — see
 * docs/URL-DECISION-REGISTER.md D-021 and docs/TRAINING-UK.md. Two
 * audiences share one hub at `/training/`:
 *
 * - corporate programmes for organisations: `/training/corporate/{slug}/`
 * - exam preparation for individuals: `/training/professional/{slug}/`
 *
 * Apex HR offers exam *preparation* only. It is not an approved centre,
 * learning partner or awarding body for any qualification named here, so
 * copy must never claim accreditation, approval or official status.
 *
 * Published on 30 November 2026 on the instruction of Scalabu Digital for
 * Apex HR. Set `TRAINING_READY_TO_INDEX` to false to make every route
 * Provisional again, add `noindex`, drop them from the sitemap and hide the
 * links on the service pages.
 */
export const TRAINING_READY_TO_INDEX = true;

const routeStatus: RouteRecord["status"] = TRAINING_READY_TO_INDEX ? "confirmed" : "provisional";

export type TrainingAudience = "corporate" | "professional";

export interface TrainingProgramme {
  slug: string;
  audience: TrainingAudience;
  /** Short name used in links, cards and breadcrumbs. */
  title: string;
}

export const trainingHubs: Record<"all" | TrainingAudience, RouteRecord> = {
  all: { id: "training", label: "Training", path: "/training/", status: routeStatus, readyToIndex: TRAINING_READY_TO_INDEX },
  corporate: {
    id: "training-corporate",
    label: "Corporate Training",
    path: "/training/corporate/",
    status: routeStatus,
    readyToIndex: TRAINING_READY_TO_INDEX,
  },
  professional: {
    id: "training-professional",
    label: "Exam Preparation",
    path: "/training/professional/",
    status: routeStatus,
    readyToIndex: TRAINING_READY_TO_INDEX,
  },
};

export const trainingProgrammes: TrainingProgramme[] = [
  { slug: "leadership-and-management-training-in-the-uk", audience: "corporate", title: "Leadership & Management Training" },
  { slug: "hr-management-training-in-the-uk", audience: "corporate", title: "HR Management Training for Managers" },
  { slug: "project-management-training-in-the-uk", audience: "corporate", title: "Project Management Training for Teams" },
  { slug: "excel-and-power-bi-training-in-the-uk", audience: "corporate", title: "Excel & Power BI Training for Teams" },
  { slug: "shrm-exam-preparation-in-the-uk", audience: "professional", title: "SHRM Certification Exam Preparation" },
  { slug: "acca-exam-preparation-in-the-uk", audience: "professional", title: "ACCA Exam Preparation" },
  { slug: "cima-exam-preparation-in-the-uk", audience: "professional", title: "CIMA Exam Preparation" },
  { slug: "pmp-exam-preparation-in-the-uk", audience: "professional", title: "PMP Exam Preparation" },
  { slug: "prince2-exam-preparation-in-the-uk", audience: "professional", title: "PRINCE2 Exam Preparation" },
];

/**
 * Existing service pages that link to the training section once published
 * (see src/components/sections/training-band.tsx).
 */
export const TRAINING_BAND_SERVICE_SLUGS = [
  "learning-and-leadership-development-firm-in-the-uk",
  "leadership-and-management-training-firm-in-the-uk",
  "learning-strategy-and-capability-development-firm-in-the-uk",
];

export function trainingProgrammePath(programme: Pick<TrainingProgramme, "audience" | "slug">): string {
  return `${trainingHubs[programme.audience].path}${programme.slug}/`;
}

export function trainingProgrammeRoute(programme: TrainingProgramme): RouteRecord {
  return {
    id: `training-${programme.slug}`,
    label: programme.title,
    path: trainingProgrammePath(programme),
    status: routeStatus,
    readyToIndex: TRAINING_READY_TO_INDEX,
  };
}

export function programmesFor(audience: TrainingAudience): TrainingProgramme[] {
  return trainingProgrammes.filter((programme) => programme.audience === audience);
}

export function getTrainingProgramme(audience: TrainingAudience, slug: string): TrainingProgramme | undefined {
  return trainingProgrammes.find((programme) => programme.audience === audience && programme.slug === slug);
}
