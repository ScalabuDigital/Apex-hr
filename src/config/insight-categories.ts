/**
 * Canonical insight category taxonomy. Source of truth:
 * docs/MASTER-SITEMAP.md section 12, cross-checked against the "Insight
 * category" rows (8 Confirmed/Corrected) in the Master Routes sheet of
 * docs/Apex_HR_Master_Sitemap_and_URL_Register.xlsx.
 *
 * `wordpressCategorySlugs` maps each approved topic onto the WordPress
 * (blog.apexhrllc.co.uk) categories whose posts belong under it. A topic is
 * only shown on /insights/, served at /insights/[slug]/ and listed in the
 * sitemap while at least one mapped WordPress category has published posts
 * (see src/lib/insights/active-categories.ts). An empty list means "no
 * WordPress posts belong here yet", so the topic stays hidden. The mapping
 * is editorial: review it whenever WordPress categories are added or renamed.
 * Related WordPress categories are grouped under a topic here rather than
 * re-categorising posts in WordPress, which would change their SEO signals.
 * Compliance, employment-law, policy and generic "HR services" categories
 * fit none of the 8 approved topics and are deliberately left unmapped;
 * those posts still appear in the main /insights/ article list.
 */

export interface InsightCategoryItem {
  slug: string;
  title: string;
  summary: string;
  /** Search-result description; longer than the on-page summary. */
  metaDescription: string;
  wordpressCategorySlugs: readonly string[];
}

export const insightCategories: InsightCategoryItem[] = [
  {
    slug: "organisation-development",
    title: "Organisation Development",
    summary: "Structuring, restructuring and developing organisations through change.",
    metaDescription:
      "Guides for UK employers on organisation design, restructuring, redundancy and managing change well, from the Apex HR team.",
    wordpressCategorySlugs: ["redundancy-restructuring-support-in-uk"],
  },
  {
    slug: "learning-development",
    title: "Learning & Development",
    summary: "Building leadership and workforce capability.",
    metaDescription:
      "Articles for UK employers on leadership development, management capability and building skills across the workforce.",
    wordpressCategorySlugs: ["hr-leadership-in-uk"],
  },
  {
    slug: "performance-talent",
    title: "Performance & Talent",
    summary: "Performance management, succession and talent decisions.",
    metaDescription:
      "Guides for UK employers on recruitment, performance management, succession planning and making better talent decisions.",
    wordpressCategorySlugs: [
      "talent-management-in-uk",
      "recruitment-talent-management-in-uk",
      "recruitment-talent-acquisition-in-uk",
      "recruitment-in-uk",
      "permanent-recruitment-in-uk",
      "executive-search-in-uk",
      "recruitment-process-outsourcing-in-uk",
    ],
  },
  {
    slug: "reward",
    title: "Reward",
    summary: "Pay, benefits and reward strategy.",
    metaDescription:
      "Articles for UK employers on pay, payroll, benefits and reward strategy, including how to stay compliant and competitive.",
    wordpressCategorySlugs: [
      "payroll-advisory-in-uk",
      "payroll-services-in-uk",
      "payroll-compliance-in-uk",
    ],
  },
  {
    slug: "employee-experience",
    title: "Employee Experience",
    summary: "Engagement, wellbeing and the employee journey.",
    metaDescription:
      "Articles for UK employers on engagement, wellbeing and the employee journey, from onboarding to exit.",
    wordpressCategorySlugs: [],
  },
  {
    slug: "hr-technology",
    title: "HR Technology",
    summary: "HR systems, analytics and digital transformation.",
    metaDescription:
      "Guides for UK employers on HR systems, people analytics and digital HR transformation.",
    wordpressCategorySlugs: [],
  },
  {
    slug: "workforce-strategy",
    title: "Workforce Strategy",
    summary: "Strategic workforce planning and organisational design.",
    metaDescription:
      "Guides for UK employers on workforce planning, contract and permanent staffing, and organising teams for growth.",
    wordpressCategorySlugs: [
      "workforce-management-in-uk",
      "contract-staffing-in-uk",
      "recruitment-and-staffing-in-uk",
    ],
  },
  {
    slug: "people-strategy",
    title: "People Strategy",
    summary: "Connecting HR priorities to business strategy.",
    metaDescription:
      "Articles for UK employers on people strategy, HR consulting and fractional HR leadership that supports business growth.",
    wordpressCategorySlugs: [
      "people-strategy-in-uk",
      "business-growth-in-uk",
      "hr-consulting-in-uk",
      "hr-consultancy-in-uk",
      "hr-consultancy-2-in-uk",
      "fractional-hr-in-uk",
      "fractional-hr-director-services-in-uk",
      "fractional-hr-director-services-in-manchester-in-uk",
    ],
  },
];

export function getInsightCategory(slug: string) {
  return insightCategories.find((category) => category.slug === slug);
}
