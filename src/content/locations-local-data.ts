import type { ContentFaqItem } from "@/types/content";

/**
 * Location-specific hiring priorities and FAQs for the 16 UK location pages.
 *
 * Each location page otherwise shares most of its wording with the others
 * (trust points, process, generic FAQs), which made them read as near
 * duplicates. These entries give every page its own employer context.
 *
 * AI first draft (CLAUDE.md section 31): contentStatus "ai-draft",
 * reviewStatus "stakeholder-review-required". Content rules followed:
 * well-known regional economic context only; no statistics, salary figures,
 * named employers or clients, and no claim of a local Apex HR office.
 */

export interface LocationPriority {
  title: string;
  detail: string;
}

export interface LocationLocalContent {
  /** Three hiring and HR priorities typical for employers here. */
  priorities: [LocationPriority, LocationPriority, LocationPriority];
  /** Two questions specific to this location. */
  faqs: [ContentFaqItem, ContentFaqItem];
}

export const locationLocalContent: Record<string, LocationLocalContent> = {
  london: {
    priorities: [
      { title: "Competing for scarce talent", detail: "Employers compete with a very large number of organisations for the same specialists, so a clear offer and a fast, well-run process matter." },
      { title: "Reward that reflects London costs", detail: "Pay, London weighting and benefits need regular checks against the market to attract and keep people facing high living costs." },
      { title: "Managing hybrid teams", detail: "Many London teams split time between office and home, which needs clear policies on attendance, expenses and fair treatment." },
    ],
    faqs: [
      { id: "london-hybrid", question: "Can you help us set a hybrid working policy for a London team?", answer: "Yes. We can help you decide what suits your roles, write a clear policy and handle flexible working requests consistently." },
      { id: "london-benchmarking", question: "Can you benchmark salaries against the London market?", answer: "Yes. Our salary benchmarking compares your roles with relevant London and UK market data so you can set competitive, fair pay." },
    ],
  },
  manchester: {
    priorities: [
      { title: "Hiring digital and tech talent", detail: "Manchester's growing tech, media and digital sector means strong competition for developers, data and product people." },
      { title: "Scaling teams quickly", detail: "Fast-growing businesses here often need to build HR foundations, onboarding and management capability while hiring at pace." },
      { title: "Retaining graduates", detail: "The city's large student population is a strong pipeline, but employers need clear early-career routes to keep graduates." },
    ],
    faqs: [
      { id: "manchester-scaling", question: "Can you support a Manchester business that is scaling fast?", answer: "Yes. We can put the core HR policies, contracts and processes in place and support recruitment as your team grows." },
      { id: "manchester-graduates", question: "Can you help us design a graduate or early-careers scheme in Manchester?", answer: "Yes. We help employers design graduate and early-careers programmes, from attraction and selection to development." },
    ],
  },
  birmingham: {
    priorities: [
      { title: "Shift-based and operational workforces", detail: "Manufacturing and logistics employers need sound rotas, absence management and fair processes for large operational teams." },
      { title: "Skills for advanced manufacturing", detail: "Engineering and technical roles are in demand across the West Midlands, so workforce planning and training are key." },
      { title: "A young, diverse workforce", detail: "Birmingham has a large, young and diverse population, and inclusive hiring helps employers reach it." },
    ],
    faqs: [
      { id: "birmingham-shift", question: "Can you help with HR for shift-based teams in Birmingham?", answer: "Yes. We support rotas, absence, conduct and working time policies for operational and shift-based workforces." },
      { id: "birmingham-engineering", question: "Do you recruit engineering and technical roles in the West Midlands?", answer: "Yes. We recruit for engineering, technical and operational roles, and can help you plan for skills you will need later." },
    ],
  },
  leeds: {
    priorities: [
      { title: "Financial and legal services hiring", detail: "Leeds is one of the UK's main centres for financial and legal services outside London, with steady demand for qualified professionals." },
      { title: "Health and public sector links", detail: "National health bodies have a large presence in Leeds, shaping demand for analysts, digital and administrative skills." },
      { title: "Competing with London salaries", detail: "Remote working lets London employers recruit in Leeds, so local employers need a strong overall offer, not just pay." },
    ],
    faqs: [
      { id: "leeds-professional", question: "Do you recruit finance and professional roles in Leeds?", answer: "Yes. We recruit permanent and contract roles across finance, legal and professional services in Leeds and Yorkshire." },
      { id: "leeds-retention", question: "How can a Leeds employer compete with London employers hiring remotely?", answer: "We can review your pay, benefits, flexibility and employer brand so your overall offer stands out to local candidates." },
    ],
  },
  bristol: {
    priorities: [
      { title: "Aerospace and engineering skills", detail: "The Bristol area is a centre for aerospace and advanced engineering, with strong demand for engineers and technical specialists." },
      { title: "Creative and tech start-ups", detail: "A busy creative and technology scene means many smaller employers who need practical HR without a full in-house team." },
      { title: "Housing costs and retention", detail: "High local living costs put pressure on pay and make flexibility and benefits important for keeping staff." },
    ],
    faqs: [
      { id: "bristol-startups", question: "Can you provide HR support to a Bristol start-up?", answer: "Yes. Our small business and start-up support covers contracts, policies and day-to-day advice without hiring an HR team." },
      { id: "bristol-engineering", question: "Do you recruit aerospace and engineering roles around Bristol?", answer: "Yes. We recruit engineering and technical roles and can support workforce planning for specialist skills." },
    ],
  },
  edinburgh: {
    priorities: [
      { title: "Financial services and asset management", detail: "Edinburgh is a major centre for banking, insurance and investment management, with demand for regulated and specialist roles." },
      { title: "Seasonal peaks", detail: "Tourism and the festival season create busy periods for hospitality and events employers that need flexible staffing." },
      { title: "Scottish employment context", detail: "Some legal and practical HR points differ in Scotland, so policies and processes should reflect the Scottish context." },
    ],
    faqs: [
      { id: "edinburgh-seasonal", question: "Can you help Edinburgh employers with seasonal staffing?", answer: "Yes. We can support contract and temporary hiring, and the policies needed to manage seasonal staff fairly." },
      { id: "edinburgh-financial", question: "Do you recruit financial services roles in Edinburgh?", answer: "Yes. We recruit across banking, insurance and investment roles, including senior and specialist positions." },
    ],
  },
  glasgow: {
    priorities: [
      { title: "Scotland's largest labour market", detail: "Glasgow offers a large talent pool across business services, engineering, retail and the public sector." },
      { title: "Engineering and manufacturing", detail: "Engineering and shipbuilding along the Clyde keep demand high for skilled trades and technical staff." },
      { title: "Shared service and contact centres", detail: "Many organisations run service centres in Glasgow, which need strong onboarding, engagement and absence management." },
    ],
    faqs: [
      { id: "glasgow-service-centres", question: "Can you help with HR for a Glasgow service or contact centre?", answer: "Yes. We support onboarding, engagement, absence and performance processes for large service teams." },
      { id: "glasgow-scotland", question: "Do your policies cover employers based in Scotland?", answer: "We tailor policies to Scotland where needed and recommend qualified Scottish legal advice for specific legal questions." },
    ],
  },
  nottingham: {
    priorities: [
      { title: "Health and life sciences", detail: "Nottingham has a strong health, pharmacy and life sciences base, creating demand for scientific and regulated roles." },
      { title: "Two large universities", detail: "A big student population gives employers a strong graduate pipeline if they offer clear early-career paths." },
      { title: "Retail and public sector employers", detail: "Retail, logistics and public sector employers need practical HR for large, varied workforces." },
    ],
    faqs: [
      { id: "nottingham-life-sciences", question: "Do you recruit life sciences roles in Nottingham?", answer: "Yes. We recruit scientific, technical and regulated roles for life sciences and healthcare employers." },
      { id: "nottingham-graduates", question: "Can you help a Nottingham employer attract graduates?", answer: "Yes. We can help design graduate schemes and an employer brand that appeals to students and recent graduates." },
    ],
  },
  newcastle: {
    priorities: [
      { title: "Growing digital sector", detail: "Newcastle's digital and tech sector is growing, so employers compete for developers and data specialists." },
      { title: "Energy and offshore engineering", detail: "Offshore, energy and engineering work along the Tyne needs skilled technical staff and careful workforce planning." },
      { title: "Public sector and services", detail: "Large public sector and service employers need consistent policies and fair processes for big teams." },
    ],
    faqs: [
      { id: "newcastle-tech", question: "Can you help a Newcastle tech business hire developers?", answer: "Yes. We recruit technology roles and can help with the employer brand and reward needed to attract them." },
      { id: "newcastle-energy", question: "Do you support energy and engineering employers in the North East?", answer: "Yes. We support recruitment and workforce planning for engineering and energy employers." },
    ],
  },
  warwickshire: {
    priorities: [
      { title: "Automotive and engineering", detail: "Warwickshire is home to major automotive and motorsport engineering, with high demand for engineers and designers." },
      { title: "Games development", detail: "The Leamington Spa area has a well-known cluster of games studios that compete for creative and technical talent." },
      { title: "Logistics along the motorways", detail: "Good motorway links bring warehousing and logistics employers that need large, flexible operational teams." },
    ],
    faqs: [
      { id: "warwickshire-games", question: "Do you support games studios in Warwickshire?", answer: "Yes. We help studios with recruitment, contracts, reward and HR policies suited to creative and technical teams." },
      { id: "warwickshire-engineering", question: "Can you recruit automotive engineering roles in Warwickshire?", answer: "Yes. We recruit engineering and technical roles and help plan for the skills your projects will need." },
    ],
  },
  worcester: {
    priorities: [
      { title: "Small and family businesses", detail: "Many Worcester employers are small or family-run firms that need reliable HR advice without an in-house team." },
      { title: "Manufacturing and engineering", detail: "Local manufacturing and engineering firms need skilled staff and sound policies for operational teams." },
      { title: "Health, care and public services", detail: "Health, care and public sector employers need careful workforce planning and support for staff wellbeing." },
    ],
    faqs: [
      { id: "worcester-sme", question: "Can you be the HR team for a small Worcester business?", answer: "Yes. Our retained HR services give small businesses ongoing advice, policies and support without a full-time hire." },
      { id: "worcester-care", question: "Do you support care and health employers in Worcestershire?", answer: "Yes. We support recruitment, policies and staff wellbeing for care and health employers." },
    ],
  },
  yorkshire: {
    priorities: [
      { title: "Multi-site employers", detail: "Employers across a large county often run several sites, so HR policies need to work consistently everywhere." },
      { title: "Food production and manufacturing", detail: "Food, drink and manufacturing are major Yorkshire employers, with large operational and seasonal workforces." },
      { title: "Advanced manufacturing skills", detail: "Advanced manufacturing around South Yorkshire needs engineers and technicians, so training and planning matter." },
    ],
    faqs: [
      { id: "yorkshire-multisite", question: "Can you help us keep HR consistent across several Yorkshire sites?", answer: "Yes. We can audit your current practices and set up policies and processes that work the same way at every site." },
      { id: "yorkshire-seasonal", question: "Can you support seasonal hiring for food and manufacturing?", answer: "Yes. We support contract and seasonal hiring and the policies to manage temporary workers fairly." },
    ],
  },
  staffordshire: {
    priorities: [
      { title: "Logistics and distribution", detail: "Staffordshire's central location and motorway links attract large warehouses and distribution centres." },
      { title: "Manufacturing heritage", detail: "Ceramics, engineering and manufacturing remain important, and many firms need to replace retiring skilled staff." },
      { title: "Operational people management", detail: "Large operational teams need clear policies on shifts, absence and conduct, applied consistently." },
    ],
    faqs: [
      { id: "staffordshire-logistics", question: "Can you help a Staffordshire distribution centre with HR?", answer: "Yes. We support recruitment, shift patterns, absence and conduct for logistics and warehouse teams." },
      { id: "staffordshire-succession", question: "How can a manufacturer plan for skilled staff retiring?", answer: "We can map critical skills, plan succession and set up training so knowledge is passed on in time." },
    ],
  },
  liverpool: {
    priorities: [
      { title: "Port and logistics", detail: "Liverpool's port and freight activity support logistics employers that need operational and supervisory staff." },
      { title: "Health and life sciences", detail: "A strong base in health research and life sciences creates demand for scientific and clinical roles." },
      { title: "Visitor economy and customer services", detail: "Tourism, hospitality and customer service centres need flexible staffing and good engagement." },
    ],
    faqs: [
      { id: "liverpool-hospitality", question: "Can you support hospitality employers in Liverpool?", answer: "Yes. We support recruitment, contracts and policies for hospitality teams, including flexible and seasonal staff." },
      { id: "liverpool-life-sciences", question: "Do you recruit life sciences roles in Liverpool?", answer: "Yes. We recruit scientific, research and technical roles for life sciences and health employers." },
    ],
  },
  oxford: {
    priorities: [
      { title: "Research and spin-out companies", detail: "Oxford's university and research base produce many spin-outs that need HR built from scratch as they grow." },
      { title: "Life sciences and specialist skills", detail: "Biotech and life sciences employers compete globally for scarce scientific and technical specialists." },
      { title: "Very high housing costs", detail: "High local living costs make relocation support, flexibility and reward important for attracting staff." },
    ],
    faqs: [
      { id: "oxford-spinout", question: "Can you help an Oxford spin-out set up its HR?", answer: "Yes. We can put contracts, policies, reward and hiring processes in place for growing research companies." },
      { id: "oxford-international", question: "Can you help us recruit specialists from abroad to Oxford?", answer: "We support international recruitment and the HR side of visa sponsorship, working with qualified immigration advisers." },
    ],
  },
  leicester: {
    priorities: [
      { title: "Textiles, food and manufacturing", detail: "Leicester has a long manufacturing history in textiles and food, with many small and medium-sized firms." },
      { title: "Logistics hub", detail: "Leicestershire sits in the UK's logistics heartland, with large distribution sites that need operational teams." },
      { title: "A diverse workforce", detail: "Leicester has a very diverse population, so inclusive policies and practices matter for employers." },
    ],
    faqs: [
      { id: "leicester-sme", question: "Can you support a small Leicester manufacturer with HR?", answer: "Yes. We provide contracts, policies, compliance checks and ongoing advice for small and medium-sized manufacturers." },
      { id: "leicester-inclusion", question: "Can you help us build more inclusive HR practices?", answer: "Yes. Our DEI consulting helps employers review hiring, policies and culture so they work for a diverse workforce." },
    ],
  },
};
