import { TrainingHubPage, trainingHubMetadata } from "@/lib/training-route";

export const metadata = trainingHubMetadata("corporate");

export default function Page() {
  return <TrainingHubPage id="corporate" />;
}
