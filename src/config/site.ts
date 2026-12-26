/**
 * Global site identity constants. Values here are drawn from CLAUDE.md
 * section 1 and section 15 (`siteSettings`). Do not add unverified claims,
 * statistics, addresses or social profile URLs — leave them empty until
 * confirmed.
 */
const whatsappNumber = "447762272692";

export type SocialPlatform = "LinkedIn" | "Instagram" | "Facebook" | "YouTube";

export const siteConfig = {
  name: "Apex HR",
  legalName: "Apex HR",
  /**
   * Reads `NEXT_PUBLIC_SITE_URL` (already set in .env.local and on Vercel,
   * per the WordPress/Insights integration decision recorded in
   * docs/URL-DECISION-REGISTER.md) so canonical/OG/sitemap URLs across the
   * whole site — not only WordPress article pages — resolve to the current
   * production domain. Falls back to the confirmed production domain
   * (https://www.apexhrllc.co.uk, never the retired apexhrllc.com — see
   * the indexability incident recorded in docs/URL-DECISION-REGISTER.md)
   * when the env var is unset OR set to an empty string (some platforms
   * define a variable with no value rather than omitting it entirely) —
   * `||` deliberately, not `??`, since `undefined ?? fallback` alone would
   * leave an empty string unfallen-back-to and `new URL(path, "")` throws,
   * breaking metadata generation for every page on the site.
   */
  productionUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.apexhrllc.co.uk").replace(/\/+$/, ""),
  defaultLocale: "en-GB",
  titleTemplate: "%s | Apex HR",
  defaultTitle: "Apex HR — HR Company in the UK",
  defaultDescription:
    "Apex HR is a UK HR, recruitment and people-consulting partner for employers, offering outsourced HR, executive search and strategic workforce advisory.",
  /** Official profiles confirmed by the client; used by the footer and Organization `sameAs`. */
  socialProfiles: [
    { platform: "LinkedIn", url: "https://www.linkedin.com/company/apexhrllc/" },
    { platform: "Instagram", url: "https://www.instagram.com/apexhrllc/" },
    { platform: "Facebook", url: "https://www.facebook.com/people/Apex-HR-LLC/61595373056259/" },
    { platform: "YouTube", url: "https://www.youtube.com/@ApexHRllc" },
  ] satisfies { platform: SocialPlatform; url: string }[],
  /** Public contact channels confirmed by the client. */
  contactPhoneDisplay: "+44 7762 272692",
  /**
   * Business address confirmed by the client (26 December 2026). No street
   * line has been supplied, so none is shown or put in structured data. This
   * is not a claim of a walk-in office.
   */
  address: {
    district: "Covent Garden",
    city: "London",
    postcode: "WC2H 9JQ",
    display: "Covent Garden, London, WC2H 9JQ",
  },
  whatsappNumber,
  whatsappUrl: `https://wa.me/${whatsappNumber}`,
  /**
   * General business contact email used by contact surfaces, the general
   * enquiry form, privacy policy and structured data. This is an email
   * address only — the website domain remains www.apexhrllc.co.uk.
   */
  contactEmail: "info@apexhrllc.com",
  /**
   * Job board contact email shown on job board surfaces (vacancy archive
   * fallback, application-form error message). Currently the same brand-guide
   * address as `contactEmail`, but kept as its own setting so the job board
   * can be pointed elsewhere without changing general contact surfaces.
   * Job application notifications are sent by the WordPress plugin
   * (wordpress/apex-hr-vacancies), not by this value.
   */
  jobBoardContactEmail: "info@apexhrllc.com",
};

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.productionUrl).toString();
}
