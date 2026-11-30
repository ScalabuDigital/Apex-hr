import { TrainingHubPage, trainingHubMetadata } from "@/lib/training-route";

// UK training hub — see src/config/training.ts and docs/TRAINING-UK.md.
export const metadata = trainingHubMetadata("all");

export default function Page() {
  return <TrainingHubPage id="all" />;
}
