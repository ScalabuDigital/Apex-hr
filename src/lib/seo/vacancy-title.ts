import { parseVacancyLocations } from "@/lib/wordpress/locations";

/**
 * Search-result title wordings for a vacancy without its own SEO title:
 * the role plus "Job" and where it is based, so the title matches how
 * candidates search ("registered nurse job uk"). Several countries read as
 * "UK & International" when the UK is one of them, otherwise "International".
 */
export function vacancyTitleOptions(title: string, location: string): string[] {
  const places = parseVacancyLocations(location);
  const options: string[] = [];
  if (places.length === 1) {
    const place = places[0];
    const where = place.countryCode === "GB" && !place.locality ? "the UK" : place.label;
    options.push(`${title} Job in ${where}`);
    if (place.locality) options.push(`${title} Job in ${place.locality}`);
  } else if (places.length > 1) {
    const inUk = places.some((place) => place.countryCode === "GB");
    options.push(`${title} Job: ${inUk ? "UK & International" : "International"}`);
  }
  options.push(`${title} Job`, title);
  return options;
}
