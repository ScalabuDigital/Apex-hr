import { routes } from "@/config/routes";
import type { FaqItem } from "@/content/home";

/**
 * Find Talent page copy. First draft under CLAUDE.md section 31: no
 * response-time promises, fees, placement figures or client claims.
 */
export interface FindTalentFormCopy {
  locationLabel: string;
  locationPlaceholder: string;
  salaryPlaceholder: string;
  contextPlaceholder: string;
}

export interface FindTalentContent {
  heading: string;
  headingAccent: string;
  lead: string;
  points: string[];
  form: FindTalentFormCopy;
  services: { heading: string; items: { title: string; detail: string; href: string }[] };
  steps: { heading: string; items: { title: string; detail: string }[] };
  places?: { heading: string; body: string; links: { label: string; href: string }[] };
  faqs: FaqItem[];
}

export const findTalentCandidateLink = { label: "See open roles on the Job Board", href: routes.jobs.path };

export const findTalentPageContent: FindTalentContent = {
  heading: "Tell us who you need to hire.",
  headingAccent: "We'll help you find them.",
  lead: "Share the role in four short steps. An Apex HR adviser will read your brief and reply to talk through the best way to fill it.",
  points: [
    "One vacancy or a whole team",
    "Permanent, contract and executive roles",
    "Sending a brief doesn't commit you to anything",
  ],
  form: {
    locationLabel: "Where is the role based?",
    locationPlaceholder: "e.g. Manchester, hybrid",
    salaryPlaceholder: "e.g. £40,000–£50,000",
    contextPlaceholder: "e.g. why the role is open, or what hasn't worked so far",
  },
  services: {
    heading: "The right way to hire depends on the role",
    items: [
      {
        title: "Permanent recruitment",
        detail: "For a lasting hire, from a single role to several across your business.",
        href: "/services/permanent-recruitment-firm-in-the-uk/",
      },
      {
        title: "Executive search",
        detail: "For senior or confidential appointments where the best people may not be applying.",
        href: "/services/executive-search-firm-in-the-uk/",
      },
      {
        title: "Contract staffing",
        detail: "For projects, cover and short-term gaps that can't wait for a permanent hire.",
        href: "/services/contract-staffing-firm-in-the-uk/",
      },
      {
        title: "Recruitment process outsourcing",
        detail: "For ongoing hiring, when you want a partner to run some or all of the process.",
        href: "/services/recruitment-process-outsourcing-rpo-firm-in-the-uk/",
      },
      {
        title: "Graduate and early careers",
        detail: "For building a structured route into your business for new talent.",
        href: "/services/graduate-schemes-and-early-careers-design-firm-in-the-uk/",
      },
    ],
  },
  steps: {
    heading: "What happens after you send your brief",
    items: [
      { title: "We read your brief", detail: "An adviser looks at the role, the location and your timeline." },
      {
        title: "We talk it through",
        detail: "We reply by email to arrange a conversation and fill in anything that's missing.",
      },
      { title: "We agree the approach", detail: "You see the recommended route and scope before any search begins." },
    ],
  },
  faqs: [
    {
      id: "single-hire",
      question: "Can you help if we only have one vacancy?",
      answer: "Yes. Apex HR supports single hires as well as ongoing recruitment programmes.",
    },
    {
      id: "not-finalised",
      question: "What if the job description isn't ready?",
      answer: "Send what you know. A job title and a location are enough to start, and we can help you shape the rest of the brief.",
    },
    {
      id: "salary",
      question: "Do I have to give a salary range?",
      answer: "No, it's optional. If you do have a range, it helps us tell you early on whether it suits the role.",
    },
    {
      id: "confidential",
      question: "Can we hire confidentially?",
      answer: "Yes. Tell us in the last step that the search is confidential and keep the details brief. We can discuss the rest privately.",
    },
    {
      id: "timeline",
      question: "How quickly will someone respond?",
      answer: "An adviser follows up as soon as practical after reading your brief. If it's urgent, message us on WhatsApp as well.",
    },
  ],
};
