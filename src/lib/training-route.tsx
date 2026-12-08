import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  TRAINING_READY_TO_INDEX,
  getTrainingProgramme,
  programmesFor,
  trainingHubs,
  trainingProgrammePath,
  trainingProgrammeRoute,
  type TrainingAudience,
} from "@/config/training";
import { getTrainingHubContent, getTrainingProgrammeContent } from "@/content/training-data";
import { TrainingHubTemplate, TrainingProgrammeTemplate } from "@/components/templates/training-templates";
import { buildMetadata, titleWithShortForm } from "@/lib/seo/metadata";
import { getBreadcrumbJsonLd, getFaqPageJsonLd, getServiceJsonLd, toJsonLdScript } from "@/lib/seo/structured-data";
import { routes } from "@/config/routes";
import type { RouteRecord } from "@/types/route";

/**
 * Shared implementation of the UK training routes (see src/config/training.ts).
 * Pages stay `noindex` and out of the sitemap while `TRAINING_READY_TO_INDEX`
 * is false; FAQPage schema is only emitted once they are indexable, per
 * getFaqPageJsonLd's own rule.
 */
type HubId = "all" | TrainingAudience;

function hubTrail(id: HubId): RouteRecord[] {
  return id === "all" ? [trainingHubs.all] : [trainingHubs.all, trainingHubs[id]];
}

export function trainingHubMetadata(id: HubId): Metadata {
  const hub = getTrainingHubContent(id);
  return buildMetadata({
    title: titleWithShortForm(hub.metaTitle),
    description: hub.metaDescription,
    path: trainingHubs[id].path,
    index: TRAINING_READY_TO_INDEX,
  });
}

export function TrainingHubPage({ id }: { id: HubId }) {
  const hub = getTrainingHubContent(id);
  const trail = hubTrail(id);
  const jsonLd = [
    getServiceJsonLd({ name: hub.h1, description: hub.metaDescription, path: trainingHubs[id].path }),
    getBreadcrumbJsonLd(routes.home.label, trail),
    ...(TRAINING_READY_TO_INDEX ? [getFaqPageJsonLd({ faqs: hub.faqs })] : []),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(jsonLd) }} />
      <TrainingHubTemplate hub={hub} trail={trail} />
    </>
  );
}

export function trainingProgrammeStaticParams(audience: TrainingAudience) {
  return programmesFor(audience).map((programme) => ({ programme: programme.slug }));
}

function resolveProgramme(audience: TrainingAudience, slug: string) {
  const programme = getTrainingProgramme(audience, slug);
  const content = programme ? getTrainingProgrammeContent(slug) : undefined;
  return programme && content?.audience === audience ? { programme, content } : undefined;
}

export function trainingProgrammeMetadata(audience: TrainingAudience, slug: string): Metadata {
  const resolved = resolveProgramme(audience, slug);
  if (!resolved) return buildMetadata({ title: "Not found", path: `${trainingHubs[audience].path}${slug}/`, index: false });
  return buildMetadata({
    title: titleWithShortForm(resolved.content.metaTitle),
    description: resolved.content.metaDescription,
    path: trainingProgrammePath(resolved.programme),
    index: TRAINING_READY_TO_INDEX,
  });
}

export function TrainingProgrammePage({ audience, slug }: { audience: TrainingAudience; slug: string }) {
  const resolved = resolveProgramme(audience, slug);
  if (!resolved) notFound();
  const { programme, content } = resolved;
  const trail = [...hubTrail(audience), trainingProgrammeRoute(programme)];
  const jsonLd = [
    getServiceJsonLd({ name: content.h1, description: content.metaDescription, path: trainingProgrammePath(programme) }),
    getBreadcrumbJsonLd(routes.home.label, trail),
    ...(TRAINING_READY_TO_INDEX ? [getFaqPageJsonLd({ faqs: content.faqs })] : []),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(jsonLd) }} />
      <TrainingProgrammeTemplate programme={programme} content={content} trail={trail} />
    </>
  );
}
