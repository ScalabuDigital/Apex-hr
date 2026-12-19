import { absoluteUrl } from "@/config/site";
import { getService, getServiceCategory } from "@/config/services";
import { getSector } from "@/config/sectors";

/**
 * hreflang links between this UK site and the global site
 * (www.apexhrllc.com). See docs/URL-DECISION-REGISTER.md D-022.
 *
 * The two sites share most of their service and sector copy. Without
 * hreflang, Google treats each pair as duplicates and may show the global
 * page to UK searchers (or the reverse). Each paired page lists:
 *
 * - `en-GB` → the UK page (this site)
 * - `en` and `x-default` → the global page
 *
 * The global site emits the same pair, so the links are reciprocal. Only
 * genuine equivalents are paired: the same service, service family or
 * sector, and the shared hub pages. UK city pages, jobs, insights, the
 * privacy policy and service-in-location pages have no global equivalent.
 */
export type HreflangMap = Record<string, string>;

/** The global site's production origin. Never a canonical for this site. */
export const GLOBAL_SITE_URL = "https://www.apexhrllc.com";

/** Hub pages that exist with the same intent and path on both sites. */
const SHARED_PATHS = new Set(["/", "/services/", "/sector/", "/about/", "/contact/", "/for-employers/", "/for-candidates/", "/find-talent/"]);

/** The global site's equivalent of a UK path, or null when there is none. */
export function globalEquivalentPath(path: string): string | null {
  if (SHARED_PATHS.has(path)) return path;

  const service = /^\/services\/([a-z0-9-]+)-firm-in-the-uk\/$/.exec(path);
  if (service) {
    const slug = `${service[1]}-firm-in-the-uk`;
    return getService(slug) || getServiceCategory(slug) ? `/services/${service[1]}-firm/` : null;
  }

  const sector = /^\/sector\/hr-company-for-([a-z0-9-]+)-in-the-uk\/$/.exec(path);
  if (sector) {
    return getSector(`hr-company-for-${sector[1]}-in-the-uk`) ? `/sector/hr-company-for-${sector[1]}/` : null;
  }

  return null;
}

/** The hreflang map for a UK path, or undefined when it has no global equivalent. */
export function hreflangFor(path: string): HreflangMap | undefined {
  const globalPath = globalEquivalentPath(path);
  if (!globalPath) return undefined;
  const globalUrl = new URL(globalPath, GLOBAL_SITE_URL).toString();
  return { "en-GB": absoluteUrl(path), en: globalUrl, "x-default": globalUrl };
}
