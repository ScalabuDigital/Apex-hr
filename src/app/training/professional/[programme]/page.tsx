import { TrainingProgrammePage, trainingProgrammeMetadata, trainingProgrammeStaticParams } from "@/lib/training-route";

const AUDIENCE = "professional";

interface PageProps {
  params: Promise<{ programme: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return trainingProgrammeStaticParams(AUDIENCE);
}

export async function generateMetadata({ params }: PageProps) {
  const { programme } = await params;
  return trainingProgrammeMetadata(AUDIENCE, programme);
}

export default async function Page({ params }: PageProps) {
  const { programme } = await params;
  return <TrainingProgrammePage audience={AUDIENCE} slug={programme} />;
}
