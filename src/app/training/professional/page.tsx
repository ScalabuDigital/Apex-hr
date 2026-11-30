import { TrainingHubPage, trainingHubMetadata } from "@/lib/training-route";

export const metadata = trainingHubMetadata("professional");

export default function Page() {
  return <TrainingHubPage id="professional" />;
}
