/**
 * Approved people partnership plans and prices (URL decision register D-018).
 * The single source for the partnership page and the pricing band on every
 * service page: change a price here and both update.
 */
export type PartnershipPlanId = "starter" | "growth" | "scale" | "enterprise";

export interface PartnershipPlan {
  id: PartnershipPlanId;
  name: string;
  price: string;
  comparisonPrice: string;
  allocation: string;
  /** One-line summary for the compact pricing band on service pages. */
  summary: string;
  description: string;
}

export const partnershipPlans: PartnershipPlan[] = [
  {
    id: "starter",
    name: "Starter Partner",
    price: "From £500 / month",
    comparisonPrice: "From £500",
    allocation: "2 days",
    summary: "Strategic HR advisory, with a monthly strategy call and email support between sessions.",
    description:
      "2 days per month of strategic HR advisory. Ideal for businesses just beginning to formalise their people function. Includes a monthly strategy call and email support between sessions.",
  },
  {
    id: "growth",
    name: "Growth Partner",
    price: "From £1,000 / month",
    comparisonPrice: "From £1,000",
    allocation: "5 days",
    summary: "Consistent senior HR input, project support and quarterly people review sessions.",
    description:
      "5 days per month plus project support. Consistent senior HR input as you scale your team and people practices. Includes quarterly people review sessions and priority access.",
  },
  {
    id: "scale",
    name: "Scale Partner",
    price: "From £2,500 / month",
    comparisonPrice: "From £2,500",
    allocation: "10 days",
    summary: "A dedicated HR Business Partner, full project support and board-level people reporting.",
    description:
      "10 days per month with a dedicated HR Business Partner embedded in your leadership team rhythm. Full project support, board-level people reporting, and strategic people advisory included.",
  },
  {
    id: "enterprise",
    name: "Enterprise Partner",
    price: "Custom pricing",
    comparisonPrice: "Custom pricing",
    allocation: "Discuss requirements",
    summary: "Fractional Chief Human Resources Officer services plus a specialist team.",
    description:
      "Full fractional Chief Human Resources Officer services plus a specialist team across talent, reward, L&D, DEI, and HR technology. Designed for complex, multi-market organisations with significant people challenges.",
  },
];
