import type { ContentFaqItem } from "@/types/content";
import type { TrainingAudience } from "@/config/training";

/**
 * Copy for the UK training pages (see src/config/training.ts and
 * docs/TRAINING-UK.md). All of it is an AI-authored first draft pending
 * Apex HR's review (contentStatus "ai-draft" in src/content/manifest.ts).
 *
 * Rules this copy follows, guarded by tests/unit/training-pages.test.tsx:
 * - Exam preparation only. No claim of accreditation, approval, official
 *   status, pass rates or guarantees.
 * - Each exam page names its awarding body and states that Apex HR is
 *   independent of it.
 * - No fees, dates, class schedules, instructors or venues: Apex HR has not
 *   confirmed them yet, so pages say these are confirmed on enquiry.
 * - UK employment rules are named without figures or dates that change.
 */

export interface TrainingPoint {
  title: string;
  detail: string;
}

export interface ExamDetails {
  /** Full name of the awarding or certifying body. */
  awardingBody: string;
  /** Qualification structure in general terms, without changeable figures. */
  structure: string;
  /** What candidates handle directly with the awarding body. */
  registration: string;
  /** Where to check current rules. */
  checkCurrentRules: string;
}

export interface TrainingProgrammeContent {
  slug: string;
  audience: TrainingAudience;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  heroSummary: string;
  primaryKeyword: string;
  challengeHeading: string;
  challenge: string[];
  whoFor: string[];
  covers: TrainingPoint[];
  outcomes: string[];
  approach: TrainingPoint[];
  exam?: ExamDetails;
  /** Existing service pages on this site, by slug. */
  relatedServiceSlugs: string[];
  faqs: ContentFaqItem[];
  legalReviewRequired: boolean;
}

export interface TrainingHubContent {
  id: "all" | TrainingAudience;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  heroSummary: string;
  primaryKeyword: string;
  intro: string[];
  points: TrainingPoint[];
  faqs: ContentFaqItem[];
}

/** Shown on every exam page. Keeps Apex HR's role clear. */
export function examIndependenceNotice(awardingBody: string): string {
  const shortName = awardingBody.split(/ \(|,/)[0];
  return `Apex HR is an independent training provider. It is not an approved centre, learning partner or exam provider for ${awardingBody}, and is not affiliated with or endorsed by ${shortName}. Qualification names are trademarks of their owners.`;
}

const corporateApproach: TrainingPoint[] = [
  {
    title: "Assess",
    detail:
      "A short training needs assessment with the managers involved: what people do today, where performance falls short and what the business needs next.",
  },
  {
    title: "Design",
    detail:
      "A programme built around your roles, your policies and real situations your teams face, rather than a generic course pack.",
  },
  {
    title: "Deliver",
    detail:
      "Sessions run in a format agreed with you: at your premises, at a venue you choose, online, or a mix. Group size and timing are set around operations.",
  },
  {
    title: "Review",
    detail:
      "A follow-up on what has changed in practice, with recommendations for the next stage of development where they are useful.",
  },
];

const examApproach: TrainingPoint[] = [
  {
    title: "Check where you are",
    detail:
      "We start with your background, any exemptions or credits you may hold, and the level or papers you are aiming for.",
  },
  {
    title: "Agree a study plan",
    detail:
      "A realistic plan around your work and exam dates, with the class format and pace agreed before you start.",
  },
  {
    title: "Prepare with a tutor",
    detail:
      "Structured preparation on the syllabus areas you need, with time spent on exam technique as well as content.",
  },
  {
    title: "Book and sit your exam",
    detail:
      "You register and book your exam directly with the awarding body. We explain the steps so nothing is missed.",
  },
];

export const trainingHubContent: TrainingHubContent[] = [
  {
    id: "all",
    metaTitle: "Training in the UK: Corporate Training & Exam Preparation",
    metaDescription:
      "Corporate training for organisations and professional exam preparation for individuals in the UK, from Apex HR. Tell us what you need and we'll recommend a programme.",
    h1: "Training in the UK for organisations and professionals",
    heroSummary:
      "Apex HR runs practical training for UK employers and exam preparation for professionals working towards international qualifications. Start with the route that fits you.",
    primaryKeyword: "training in the UK",
    intro: [
      "Organisations come to Apex HR when a team needs new skills: managers who have been promoted without support, HR responsibilities spread across line managers, projects that keep slipping, or reporting that still lives in spreadsheets nobody trusts.",
      "Professionals come to us for structured preparation towards international qualifications such as SHRM, ACCA, CIMA, PMP and PRINCE2. We prepare you for the exam; the qualification itself is awarded by its own professional body.",
    ],
    points: [
      {
        title: "Corporate training",
        detail: "Programmes designed around your teams, delivered in-house, at a venue or online.",
      },
      {
        title: "Exam preparation",
        detail: "Tutor-led preparation for international professional qualifications, planned around your work.",
      },
      {
        title: "Joined up with HR support",
        detail: "Training sits alongside Apex HR's HR, recruitment and advisory services when a wider need comes up.",
      },
    ],
    faqs: [
      {
        id: "uk-training-who",
        question: "Who is Apex HR training for?",
        answer:
          "Two groups: organisations in the UK that want to develop their managers and staff, and individual professionals preparing for international qualification exams.",
      },
      {
        id: "uk-training-awarding",
        question: "Does Apex HR award qualifications?",
        answer:
          "No. Apex HR prepares candidates for exams set by bodies such as SHRM, ACCA, CIMA, PMI and PeopleCert. Those bodies set the rules, run the exams and award the qualifications.",
      },
      {
        id: "uk-training-where",
        question: "Where does training take place?",
        answer:
          "Corporate programmes can run at your premises, at a venue you choose or online. For exam preparation, we confirm the available formats when you enquire.",
      },
      {
        id: "uk-training-fees",
        question: "How much does training cost?",
        answer:
          "Fees depend on the programme, group size and format. Send an enquiry and we'll come back with options and a quote.",
      },
    ],
  },
  {
    id: "corporate",
    metaTitle: "Corporate Training in the UK | Staff & Leadership Training",
    metaDescription:
      "In-house and online corporate training for organisations in the UK: leadership, HR management, project management and Excel & Power BI. Request a training proposal.",
    h1: "Corporate training for organisations in the UK",
    heroSummary:
      "Practical programmes for managers and teams, designed around your organisation and delivered in-house, at a venue or online.",
    primaryKeyword: "corporate training in the UK",
    intro: [
      "Good training starts with the problem, not the course list. Before we propose anything, we look at the roles involved, the gaps managers see every week and what the business needs from those teams over the next year.",
      "Programmes are planned around how your organisation already works: your policies, your systems and the pressures your teams face. That can mean a single workshop, or development that runs across the year.",
    ],
    points: [
      { title: "Built on a needs assessment", detail: "Each programme starts from your teams' real gaps and goals." },
      { title: "Flexible delivery", detail: "In-house, at a venue or online, scheduled around operations." },
      { title: "Measured follow-up", detail: "A review of what has changed, and what to develop next." },
    ],
    faqs: [
      {
        id: "uk-corporate-tailored",
        question: "Can a programme be tailored to our organisation?",
        answer:
          "Yes. Every corporate programme starts with a needs assessment, and examples, exercises and timing are built around your roles and policies.",
      },
      {
        id: "uk-corporate-size",
        question: "What group sizes do you train?",
        answer:
          "Programmes can be run for a single team or across several groups. Tell us how many people are involved and we'll recommend a structure.",
      },
      {
        id: "uk-corporate-sites",
        question: "Can you train teams across several UK sites?",
        answer:
          "Yes. Sessions can run at each site, at a central venue or online, so teams in different locations get the same programme.",
      },
      {
        id: "uk-corporate-proposal",
        question: "What happens after we send an enquiry?",
        answer:
          "We arrange a short consultation, agree the scope, then send a written proposal with the programme outline, delivery plan and fees. There's no commitment until you accept it.",
      },
    ],
  },
  {
    id: "professional",
    metaTitle: "Professional Exam Preparation in the UK | SHRM, ACCA, CIMA, PMP, PRINCE2",
    metaDescription:
      "Tutor-led exam preparation in the UK for SHRM, ACCA, CIMA, PMP and PRINCE2. Apex HR is an independent provider; awarding bodies run the exams.",
    h1: "Professional exam preparation in the UK",
    heroSummary:
      "Structured, tutor-led preparation for international professional exams, planned around your job.",
    primaryKeyword: "professional exam preparation UK",
    intro: [
      "Each qualification below is set and awarded by its own professional body. Apex HR is an independent training provider: we help you prepare, and you register and sit the exam with that body directly.",
      "Not sure which qualification suits your career? Tell us about your role and goals and we'll talk you through the options.",
    ],
    points: [
      { title: "Clear about our role", detail: "Independent preparation, with the exam booked directly with the awarding body." },
      { title: "Planned around work", detail: "A study plan and class format agreed before you start." },
      { title: "Exam technique", detail: "Time spent on how to answer, not only what to know." },
    ],
    faqs: [
      {
        id: "uk-professional-register",
        question: "Do you register me for the exam?",
        answer:
          "No. You register and book your exam with the awarding body yourself, and pay its fees directly. We explain the steps for your qualification.",
      },
      {
        id: "uk-professional-choose",
        question: "Which qualification should I choose?",
        answer:
          "It depends on your field and where you want your career to go: SHRM for HR, ACCA or CIMA for accounting and finance, PMP or PRINCE2 for project management. We're happy to talk it through.",
      },
      {
        id: "uk-professional-format",
        question: "Are classes online or in person?",
        answer:
          "We confirm the formats available for each programme when you enquire, so you can choose what works around your job.",
      },
      {
        id: "uk-professional-cipd",
        question: "Do you offer CIPD qualifications?",
        answer:
          "Not at present. CIPD qualifications are studied through CIPD-approved study centres, and Apex HR is not one. We can recommend SHRM if you want an international HR credential.",
      },
      {
        id: "uk-professional-guarantee",
        question: "Do you guarantee a pass?",
        answer:
          "No provider can. Results depend on your preparation and on the exam itself. We focus on a realistic plan and on exam technique.",
      },
    ],
  },
];

export const trainingProgrammeContent: TrainingProgrammeContent[] = [
  {
    slug: "leadership-and-management-training-in-the-uk",
    audience: "corporate",
    metaTitle: "In-House Leadership & Management Training in the UK",
    metaDescription:
      "Leadership and management training for organisations in the UK, built around your managers. In-house, at a venue or online. Request a training proposal from Apex HR.",
    h1: "In-House Leadership & Management Training in the UK",
    heroSummary:
      "Practical development for new and experienced managers, so they lead teams, handle performance and make decisions with more confidence.",
    primaryKeyword: "in-house leadership training UK",
    challengeHeading: "When good people become managers without support",
    challenge: [
      "Many managers in growing UK organisations were promoted because they were strong at the job, not because they had been prepared to lead. They are expected to set priorities, give feedback, manage conflict and keep people motivated, often while still doing much of their old role.",
      "The cost shows up in turnover, uneven performance between teams and senior leaders pulled into problems that should have been solved lower down.",
    ],
    whoFor: [
      "First-time and newly promoted managers",
      "Experienced managers who have never had formal development",
      "Supervisors and team leads moving into management",
      "Management teams going through growth or restructuring",
    ],
    covers: [
      { title: "Leading a team", detail: "Setting direction, delegating well and building accountability." },
      { title: "Performance conversations", detail: "Setting expectations, giving feedback and handling underperformance fairly." },
      { title: "Communication and influence", detail: "Running effective meetings and managing up, down and across." },
      { title: "Handling conflict", detail: "Spotting issues early and resolving them before they escalate." },
      { title: "Decision-making", detail: "Weighing options, using data and owning the outcome." },
      { title: "Developing people", detail: "Coaching, building capability and planning for succession." },
    ],
    outcomes: [
      "Managers who hold clearer, fairer performance conversations",
      "Fewer issues escalated to senior leaders",
      "More consistent management practice across teams",
      "A shared language for leadership across the organisation",
    ],
    approach: corporateApproach,
    relatedServiceSlugs: [
      "leadership-and-management-training-firm-in-the-uk",
      "performance-management-firm-in-the-uk",
      "succession-planning-and-talent-mapping-firm-in-the-uk",
    ],
    faqs: [
      {
        id: "uk-leadership-levels",
        question: "Is this for new or experienced managers?",
        answer:
          "Both. The needs assessment shows where your managers are, and the programme is pitched to match, from first-line supervisors to senior management teams.",
      },
      {
        id: "uk-leadership-length",
        question: "How long is a leadership programme?",
        answer:
          "It ranges from a focused workshop to a programme spread over several months. We recommend a structure once we understand your goals and availability.",
      },
      {
        id: "uk-leadership-policies",
        question: "Will the training reflect our own policies?",
        answer:
          "Yes. Where you have performance, disciplinary or leave policies, we build exercises around them so managers practise what they will actually use.",
      },
      {
        id: "uk-leadership-coaching",
        question: "Can you add one-to-one coaching for senior leaders?",
        answer:
          "Yes. Group training can be combined with individual coaching for senior leaders as part of the same engagement.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "hr-management-training-in-the-uk",
    audience: "corporate",
    metaTitle: "HR Management Training for Managers in the UK",
    metaDescription:
      "HR management training for line managers and HR teams in the UK: recruitment, performance, discipline, records and UK employment rules. Request a proposal.",
    h1: "HR Management Training for Managers in the UK",
    heroSummary:
      "Practical HR skills for line managers and growing HR teams, grounded in how employment works in the UK.",
    primaryKeyword: "HR training in the UK",
    challengeHeading: "When HR work sits with people who weren't trained for it",
    challenge: [
      "In many organisations, line managers recruit, handle discipline and manage leave and performance with little HR training. Small HR teams cover everything from payroll queries to policy writing.",
      "Without a shared approach, decisions vary from manager to manager, records are incomplete and the organisation is exposed when a dispute reaches an employment tribunal.",
    ],
    whoFor: [
      "Line managers with day-to-day people responsibilities",
      "New or growing HR teams",
      "Business owners handling HR themselves",
      "Supervisors involved in hiring and discipline",
    ],
    covers: [
      { title: "Fair recruitment", detail: "Job descriptions, structured interviews and consistent selection." },
      { title: "Contracts and onboarding", detail: "Written terms, probation and a good first few months." },
      { title: "Performance and discipline", detail: "Clear standards, fair process and proper documentation." },
      { title: "Leave and absence", detail: "Managing leave, sickness and return to work consistently." },
      { title: "Employee records and data", detail: "Keeping records accurately and handling personal data with care." },
      { title: "The UK framework", detail: "Where employment rights, equality law, data protection and the Acas Code affect managers." },
    ],
    outcomes: [
      "More consistent people decisions across managers",
      "Better records to support fair and defensible decisions",
      "Fewer disputes caused by poorly handled processes",
      "Managers who know when to involve HR or a legal adviser",
    ],
    approach: corporateApproach,
    relatedServiceSlugs: [
      "employee-handbooks-and-hr-policies-firm-in-the-uk",
      "hr-compliance-audit-firm-in-the-uk",
      "retained-hr-services-firm-in-the-uk",
    ],
    faqs: [
      {
        id: "uk-hr-legal",
        question: "Does this training cover UK employment law?",
        answer:
          "It covers where the Employment Rights Act 1996, the Equality Act 2010, UK GDPR and the Acas Code of Practice on disciplinary and grievance procedures affect everyday management. Employment law is changing, so each programme is checked against the current position. It is practical guidance, not legal advice; specific cases should go to an employment lawyer.",
      },
      {
        id: "uk-hr-policies",
        question: "Can you train our managers on our own HR policies?",
        answer:
          "Yes. If you have a handbook or policies, we build the training around them. If you don't, we can help you write them as a separate piece of work.",
      },
      {
        id: "uk-hr-team",
        question: "Is this suitable for an HR team as well as managers?",
        answer:
          "Yes. We adjust depth and focus for HR practitioners, who may need more on process design and record-keeping than line managers do.",
      },
      {
        id: "uk-hr-cipd",
        question: "Is this a CIPD qualification?",
        answer:
          "No. This is practical, in-house training and does not lead to a CIPD or other formal qualification.",
      },
    ],
    legalReviewRequired: true,
  },
  {
    slug: "project-management-training-in-the-uk",
    audience: "corporate",
    metaTitle: "Project Management Training for Teams in the UK | In-House",
    metaDescription:
      "In-house project management training for teams in the UK: planning, risk, stakeholders and delivery. Practical, built around your projects. Request a proposal.",
    h1: "Project Management Training for Teams in the UK",
    heroSummary:
      "Practical project skills for teams that deliver projects alongside their day jobs, built around the work they actually do.",
    primaryKeyword: "project management training in the UK",
    challengeHeading: "When projects depend on goodwill instead of method",
    challenge: [
      "Projects in many organisations are run by capable people with no shared method. Scope grows, deadlines move, risks are spotted late and nobody is sure who decides what.",
      "A common, practical approach helps teams plan properly, report honestly and finish what they start, without turning every project into paperwork.",
    ],
    whoFor: [
      "Staff who run projects alongside their main role",
      "New project and programme coordinators",
      "Department heads who sponsor projects",
      "Teams in construction, engineering, technology, finance and operations",
    ],
    covers: [
      { title: "Starting well", detail: "Defining objectives, scope and what success looks like." },
      { title: "Planning", detail: "Breaking work down, estimating and building a realistic schedule." },
      { title: "Risks and issues", detail: "Finding risks early and deciding what to do about them." },
      { title: "Stakeholders", detail: "Keeping sponsors and users informed and involved." },
      { title: "Tracking and reporting", detail: "Simple, honest progress reporting that supports decisions." },
      { title: "Closing and learning", detail: "Handing over, closing properly and capturing lessons." },
    ],
    outcomes: [
      "A shared project method across teams",
      "Earlier warning when projects drift",
      "Clearer roles between sponsors, managers and teams",
      "More projects finished on time and in scope",
    ],
    approach: corporateApproach,
    relatedServiceSlugs: [
      "change-management-firm-in-the-uk",
      "organisation-design-firm-in-the-uk",
      "learning-strategy-and-capability-development-firm-in-the-uk",
    ],
    faqs: [
      {
        id: "uk-pm-cert",
        question: "Does this lead to a PMP or PRINCE2 certificate?",
        answer:
          "No. This is practical in-house training. Individuals who want a formal certificate can look at our separate PMP and PRINCE2 exam preparation.",
      },
      {
        id: "uk-pm-method",
        question: "Which project method do you teach?",
        answer:
          "We teach widely used good practice and adapt it to how your organisation already works, rather than imposing a single branded method.",
      },
      {
        id: "uk-pm-projects",
        question: "Can the training use our real projects?",
        answer:
          "Yes. Working on live or recent projects is usually the most useful part of the programme.",
      },
      {
        id: "uk-pm-tools",
        question: "Do you train on project management software?",
        answer:
          "We can include the tools your teams already use. Tell us what you have when you enquire.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "excel-and-power-bi-training-in-the-uk",
    audience: "corporate",
    metaTitle: "Excel & Power BI Training for Teams in the UK",
    metaDescription:
      "Excel and Power BI training for teams in the UK: cleaner data, reliable reports and dashboards managers trust. In-house or online. Request a training proposal.",
    h1: "Excel & Power BI Training for Teams in the UK",
    heroSummary:
      "Hands-on data skills for teams that report, analyse and plan, from dependable spreadsheets to Power BI dashboards.",
    primaryKeyword: "Power BI training in the UK",
    challengeHeading: "When reporting takes days and nobody trusts the numbers",
    challenge: [
      "Finance, HR, sales and operations teams often rebuild the same reports by hand each month, copying data between spreadsheets that break when one cell changes.",
      "Better Excel habits and well-built Power BI reports free up time and give managers figures they can rely on.",
    ],
    whoFor: [
      "Finance, HR, sales and operations teams",
      "Analysts and officers who prepare management reports",
      "Managers who need to read and question dashboards",
      "Teams moving from spreadsheets to Power BI",
    ],
    covers: [
      { title: "Clean, structured data", detail: "Setting data up so it can be analysed and reused." },
      { title: "Core Excel skills", detail: "Formulas, lookups, tables and PivotTables used properly." },
      { title: "Reliable workbooks", detail: "Checks and structure that stop errors spreading." },
      { title: "Power BI basics", detail: "Connecting data, building a model and your first report." },
      { title: "Dashboards that inform", detail: "Choosing measures and visuals that support decisions." },
      { title: "Sharing and governance", detail: "Publishing reports and keeping access appropriate." },
    ],
    outcomes: [
      "Less time spent rebuilding reports by hand",
      "Fewer spreadsheet errors reaching management",
      "Dashboards managers actually use",
      "Teams able to answer more of their own questions from data",
    ],
    approach: corporateApproach,
    relatedServiceSlugs: [
      "people-analytics-and-hr-dashboards-firm-in-the-uk",
      "digital-hr-transformation-firm-in-the-uk",
      "learning-strategy-and-capability-development-firm-in-the-uk",
    ],
    faqs: [
      {
        id: "uk-data-levels",
        question: "Can you train mixed ability groups?",
        answer:
          "We assess skill levels first and usually split groups so beginners and advanced users both get value.",
      },
      {
        id: "uk-data-own",
        question: "Can we use our own data?",
        answer:
          "Yes, where it's appropriate. Using your own reports makes the training more useful. If data is sensitive, we can work with anonymised or sample versions.",
      },
      {
        id: "uk-data-licence",
        question: "Do staff need Power BI licences?",
        answer:
          "Staff need access to Power BI for hands-on practice. We'll confirm what's needed for your setup before training starts.",
      },
      {
        id: "uk-data-cert",
        question: "Is this a Microsoft certification course?",
        answer:
          "No. This is practical workplace training and is not a Microsoft certification or exam preparation course.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "shrm-exam-preparation-in-the-uk",
    audience: "professional",
    metaTitle: "SHRM Exam Preparation in the UK | SHRM-CP & SHRM-SCP",
    metaDescription:
      "Tutor-led SHRM-CP and SHRM-SCP exam preparation in the UK. Apex HR is an independent provider, not affiliated with SHRM. Enquire about the next intake.",
    h1: "SHRM Certification Exam Preparation in the UK",
    heroSummary:
      "Structured preparation for the SHRM-CP and SHRM-SCP exams, planned around your HR role.",
    primaryKeyword: "SHRM certification UK",
    challengeHeading: "An international HR credential, prepared for properly",
    challenge: [
      "In the UK, the CIPD is the main professional body for HR. SHRM certification suits HR professionals who work for US-headquartered or international organisations and want a credential recognised across borders.",
      "The exams test judgement in realistic HR situations as well as knowledge, so preparation needs to cover both.",
    ],
    whoFor: [
      "HR officers and generalists building their careers",
      "HR managers looking for an international credential",
      "Senior HR professionals considering SHRM-SCP",
      "Professionals moving into HR from other functions",
    ],
    covers: [
      { title: "The SHRM framework", detail: "How SHRM organises HR knowledge and behavioural competencies." },
      { title: "People and organisation", detail: "Talent, employee relations, structure and workforce planning." },
      { title: "Workplace and strategy", detail: "HR strategy, risk and working across different markets." },
      { title: "Situational judgement", detail: "Practising scenario-based questions and how to approach them." },
    ],
    outcomes: [
      "A clear understanding of what the exam tests",
      "A study plan that fits around work",
      "Confidence with scenario-based questions",
    ],
    approach: examApproach,
    exam: {
      awardingBody: "SHRM (the Society for Human Resource Management)",
      structure:
        "SHRM offers two certifications: SHRM-CP for HR professionals in operational roles and SHRM-SCP for senior and strategic roles. Eligibility depends on your HR experience and education.",
      registration:
        "You apply, pay exam fees and book your exam with SHRM directly, including choosing a testing option.",
      checkCurrentRules: "Check SHRM's website for current eligibility, fees, exam windows and testing options.",
    },
    relatedServiceSlugs: [],
    faqs: [
      {
        id: "uk-shrm-which",
        question: "Should I take SHRM-CP or SHRM-SCP?",
        answer:
          "SHRM-CP suits HR professionals in operational roles; SHRM-SCP suits those in senior or strategic roles. SHRM sets eligibility for each, so check its current rules. We can talk through which fits your experience.",
      },
      {
        id: "uk-shrm-register",
        question: "Do you book my SHRM exam?",
        answer: "No. You apply and book with SHRM directly. We explain the process.",
      },
      {
        id: "uk-shrm-affiliation",
        question: "Is Apex HR an approved SHRM provider?",
        answer:
          "No. Apex HR is an independent training provider and is not affiliated with or endorsed by SHRM.",
      },
      {
        id: "uk-shrm-materials",
        question: "Which study materials do I need?",
        answer:
          "We'll confirm the recommended materials for your exam window when you enquire, as they can change from one year to the next.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "acca-exam-preparation-in-the-uk",
    audience: "professional",
    metaTitle: "ACCA Exam Preparation in the UK | ACCA Tuition",
    metaDescription:
      "ACCA exam preparation and tuition in the UK, planned around your job. Apex HR is an independent provider, not affiliated with ACCA. Enquire about the papers you need.",
    h1: "ACCA Exam Preparation in the UK",
    heroSummary:
      "Tutor-led preparation for ACCA exams, with a study plan built around the papers you are taking next.",
    primaryKeyword: "ACCA tuition UK",
    challengeHeading: "A long qualification, taken one paper at a time",
    challenge: [
      "ACCA is a respected global accounting qualification, but it is long, and most students study while working. Momentum is easy to lose between exam sittings.",
      "Good preparation means a realistic plan for each paper and plenty of practice with the style of question the exam uses.",
    ],
    whoFor: [
      "Accounting and finance graduates",
      "Finance staff working towards a professional qualification",
      "Students returning after a break between papers",
      "Professionals moving into finance roles",
    ],
    covers: [
      { title: "Paper-by-paper planning", detail: "A plan for the specific papers you are taking next." },
      { title: "Core technical content", detail: "The syllabus areas for your papers, in a structured order." },
      { title: "Exam technique", detail: "Reading requirements, managing time and presenting answers." },
      { title: "Question practice", detail: "Working through exam-style questions and reviewing your approach." },
    ],
    outcomes: [
      "A clear plan for your next sitting",
      "Better use of limited study time",
      "Stronger exam technique",
    ],
    approach: examApproach,
    exam: {
      awardingBody: "ACCA (the Association of Chartered Certified Accountants)",
      structure:
        "The ACCA Qualification is taken in levels, from Applied Knowledge and Applied Skills to Strategic Professional, alongside an ethics module and a practical experience requirement. Exemptions may apply depending on your earlier studies.",
      registration: "You register as an ACCA student, enter for exams and pay exam fees with ACCA directly.",
      checkCurrentRules: "Check ACCA's website for current syllabuses, exemptions, exam sessions and fees.",
    },
    relatedServiceSlugs: [],
    faqs: [
      {
        id: "uk-acca-papers",
        question: "Which ACCA papers do you prepare for?",
        answer:
          "Tell us which papers you are taking next and we'll confirm what we can offer for them when you enquire.",
      },
      {
        id: "uk-acca-exemptions",
        question: "Will I get exemptions from some papers?",
        answer:
          "Exemptions are decided by ACCA based on your earlier qualifications. Check them with ACCA when you register.",
      },
      {
        id: "uk-acca-affiliation",
        question: "Is Apex HR an ACCA Approved Learning Partner?",
        answer:
          "No. Apex HR is an independent training provider and is not affiliated with or endorsed by ACCA.",
      },
      {
        id: "uk-acca-work",
        question: "Can I study while working full-time?",
        answer: "Yes. Most ACCA students do. We agree a study plan and class format around your job before you start.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "cima-exam-preparation-in-the-uk",
    audience: "professional",
    metaTitle: "CIMA Exam Preparation in the UK | Management Accounting",
    metaDescription:
      "CIMA exam preparation in the UK for objective tests and case study exams. Apex HR is an independent provider, not affiliated with CIMA. Enquire about your level.",
    h1: "CIMA Exam Preparation in the UK",
    heroSummary:
      "Preparation for CIMA's objective tests and case study exams, for finance professionals heading into business-facing roles.",
    primaryKeyword: "CIMA training UK",
    challengeHeading: "Management accounting for people who want to shape decisions",
    challenge: [
      "CIMA focuses on management accounting: using financial information to plan, control and make business decisions. It suits finance professionals who want to work closely with the business, not only report on it.",
      "Its case study exams reward applying knowledge to a realistic business scenario, which needs a different kind of preparation from objective tests.",
    ],
    whoFor: [
      "Finance professionals in business-facing roles",
      "Accountants moving towards management accounting",
      "Graduates starting a finance career in industry",
      "Managers who want stronger financial skills",
    ],
    covers: [
      { title: "Level planning", detail: "A plan for the level and exams you are taking next." },
      { title: "Objective test preparation", detail: "Covering the syllabus and practising the question style." },
      { title: "Case study preparation", detail: "Working with a business scenario and answering under time pressure." },
      { title: "Business application", detail: "Linking technical content to real decisions." },
    ],
    outcomes: [
      "A clear plan for your next exams",
      "Confidence with the case study format",
      "Stronger links between technical content and business decisions",
    ],
    approach: examApproach,
    exam: {
      awardingBody: "CIMA (the Chartered Institute of Management Accountants)",
      structure:
        "The CIMA Professional Qualification is taken in levels, each assessed through objective tests and a case study exam. Entry routes and exemptions depend on your earlier studies.",
      registration: "You register with CIMA, book exams and pay exam fees directly.",
      checkCurrentRules: "Check CIMA's website for the current syllabus, entry routes, exemptions and exam windows.",
    },
    relatedServiceSlugs: [],
    faqs: [
      {
        id: "uk-cima-vs-acca",
        question: "Should I choose CIMA or ACCA?",
        answer:
          "CIMA focuses on management accounting in business; ACCA is broader and includes audit and financial reporting. Your choice depends on the career you want. We can talk it through.",
      },
      {
        id: "uk-cima-case",
        question: "Do you prepare for the case study exams?",
        answer: "Yes. Case study preparation is part of the approach. We confirm what's available for your level when you enquire.",
      },
      {
        id: "uk-cima-affiliation",
        question: "Is Apex HR a CIMA-approved provider?",
        answer:
          "No. Apex HR is an independent training provider and is not affiliated with or endorsed by CIMA.",
      },
      {
        id: "uk-cima-register",
        question: "Who books my CIMA exams?",
        answer: "You book them with CIMA directly. We explain the steps.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "pmp-exam-preparation-in-the-uk",
    audience: "professional",
    metaTitle: "PMP Exam Preparation in the UK | PMP Certification Training",
    metaDescription:
      "PMP exam preparation in the UK for experienced project managers. Apex HR is an independent provider, not affiliated with PMI. Enquire about the next intake.",
    h1: "PMP Exam Preparation in the UK",
    heroSummary:
      "Preparation for the Project Management Professional (PMP) exam, for project managers ready to formalise their experience.",
    primaryKeyword: "PMP training UK",
    challengeHeading: "Turning project experience into a recognised credential",
    challenge: [
      "The PMP is one of the most widely recognised project management certifications, and it is aimed at people who already have real project experience.",
      "The exam covers people skills, process and the business environment, across predictive, agile and hybrid ways of working, so preparation has to go beyond memorising terms.",
    ],
    whoFor: [
      "Project managers with several years of project experience",
      "Programme and portfolio staff",
      "Engineers, IT and operations leads who run projects",
      "Professionals moving into formal project roles",
    ],
    covers: [
      { title: "Eligibility and application", detail: "Understanding PMI's requirements and preparing your application." },
      { title: "People", detail: "Leading teams, managing conflict and working with stakeholders." },
      { title: "Process", detail: "Planning, delivery, risk and quality across different approaches." },
      { title: "Business environment", detail: "Compliance, benefits and organisational change." },
      { title: "Exam practice", detail: "Scenario-based questions and time management." },
    ],
    outcomes: [
      "A clear view of PMI's eligibility requirements",
      "A structured study plan",
      "Confidence with situational questions",
    ],
    approach: examApproach,
    exam: {
      awardingBody: "PMI (the Project Management Institute)",
      structure:
        "PMI requires PMP candidates to have project experience and 35 contact hours of project management education, among other conditions. The exam covers people, process and the business environment.",
      registration: "You apply to PMI, pay exam fees and schedule your exam with PMI directly.",
      checkCurrentRules: "Check PMI's website for current eligibility, the exam content outline and fees.",
    },
    relatedServiceSlugs: [],
    faqs: [
      {
        id: "uk-pmp-hours",
        question: "Does this course count towards PMI's 35 contact hours?",
        answer:
          "We'll confirm how many hours a course provides when you enquire. PMI sets the rules on what counts towards the requirement, so check its current guidance before applying.",
      },
      {
        id: "uk-pmp-eligible",
        question: "Am I eligible for the PMP?",
        answer:
          "PMI sets eligibility based on your education and project experience. Check its current requirements; we can help you understand how they apply to you.",
      },
      {
        id: "uk-pmp-affiliation",
        question: "Is Apex HR a PMI Authorized Training Partner?",
        answer:
          "No. Apex HR is an independent training provider and is not affiliated with or endorsed by PMI.",
      },
      {
        id: "uk-pmp-vs-prince2",
        question: "Should I take PMP or PRINCE2?",
        answer:
          "PMP is aimed at experienced project managers and covers a broad body of practice; PRINCE2 is a specific method with Foundation and Practitioner levels. Your sector and employer may favour one. We can help you choose.",
      },
    ],
    legalReviewRequired: false,
  },
  {
    slug: "prince2-exam-preparation-in-the-uk",
    audience: "professional",
    metaTitle: "PRINCE2 Exam Preparation in the UK | Foundation & Practitioner",
    metaDescription:
      "PRINCE2 Foundation and Practitioner exam preparation in the UK. Apex HR is an independent provider, not affiliated with PeopleCert. Enquire about the next intake.",
    h1: "PRINCE2 Exam Preparation in the UK",
    heroSummary:
      "Preparation for the PRINCE2 Foundation and Practitioner exams, for professionals who manage or support projects.",
    primaryKeyword: "PRINCE2 training UK",
    challengeHeading: "A structured project method, recognised internationally",
    challenge: [
      "PRINCE2 is a process-based project management method used by organisations around the world, and it is often requested by employers and clients working on structured projects.",
      "Foundation tests your understanding of the method; Practitioner tests whether you can apply it to a scenario, so preparation needs both knowledge and practice.",
    ],
    whoFor: [
      "Project managers and coordinators",
      "Team members working on PRINCE2-run projects",
      "Professionals whose employers or clients use PRINCE2",
      "Anyone starting a formal project management career",
    ],
    covers: [
      { title: "Principles, practices and processes", detail: "The building blocks of the PRINCE2 method." },
      { title: "Tailoring", detail: "Adapting PRINCE2 to the size and type of project." },
      { title: "Applying the method", detail: "Working through a project scenario as the Practitioner exam does." },
      { title: "Exam practice", detail: "Question styles and time management for each level." },
    ],
    outcomes: [
      "A working understanding of the PRINCE2 method",
      "Confidence applying it to a scenario",
      "Clear steps to book your exam",
    ],
    approach: examApproach,
    exam: {
      awardingBody: "PeopleCert, which owns and certifies PRINCE2",
      structure:
        "PRINCE2 is certified at Foundation and Practitioner levels. Practitioner usually requires a Foundation pass or an accepted alternative.",
      registration: "You book your exam with PeopleCert directly and pay its exam fees.",
      checkCurrentRules: "Check PeopleCert's website for the current edition, prerequisites, exam format and fees.",
    },
    relatedServiceSlugs: [],
    faqs: [
      {
        id: "uk-prince2-levels",
        question: "Should I start with Foundation or Practitioner?",
        answer:
          "Most people start with Foundation. Practitioner usually requires Foundation or an accepted alternative; check PeopleCert's current prerequisites.",
      },
      {
        id: "uk-prince2-affiliation",
        question: "Is Apex HR an accredited PRINCE2 training organisation?",
        answer:
          "No. Apex HR is an independent training provider and is not affiliated with or endorsed by PeopleCert.",
      },
      {
        id: "uk-prince2-book",
        question: "Who books my PRINCE2 exam?",
        answer: "You book it with PeopleCert directly. We explain the steps.",
      },
      {
        id: "uk-prince2-edition",
        question: "Which edition of PRINCE2 do you prepare for?",
        answer: "We prepare for the edition currently examined by PeopleCert, and confirm this when you enquire.",
      },
    ],
    legalReviewRequired: false,
  },
];

export function getTrainingProgrammeContent(slug: string): TrainingProgrammeContent | undefined {
  return trainingProgrammeContent.find((entry) => entry.slug === slug);
}

export function getTrainingHubContent(id: TrainingHubContent["id"]): TrainingHubContent {
  const hub = trainingHubContent.find((entry) => entry.id === id);
  if (!hub) throw new Error(`Missing training hub content: ${id}`);
  return hub;
}
