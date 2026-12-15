/**
 * FAQs shown on /faqs (and in its search-engine structured data), from the
 * ITS Company Profile 2026 (docs/ITS - Website Pages and Content). The
 * homepage shows the first question of each group (4 questions).
 */

export type Faq = { question: string; answer: string };
export type FaqGroup = { slug: string; title: string; faqs: Faq[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    slug: "about",
    title: "About ITS",
    faqs: [
      { question: "What does ITS do?", answer: "We build software and apps, protect systems and give IT advice." },
      { question: "Where are you based?", answer: "Mogadishu, Somalia." },
    ],
  },
  {
    slug: "projects",
    title: "Projects & pricing",
    faqs: [
      { question: "How does a project start?", answer: "With a free meeting. Then we send a clear plan and price." },
      { question: "Is the first meeting free?", answer: "Yes." },
      { question: "How much does it cost?", answer: "It depends on the project. We send a clear price after the first meeting." },
    ],
  },
  {
    slug: "security",
    title: "Security & privacy",
    faqs: [
      { question: "Do you test systems without permission?", answer: "Never. We need written permission first." },
      { question: "Do you keep our information private?", answer: "Yes. All your information stays confidential." },
    ],
  },
  {
    slug: "support",
    title: "Support & products",
    faqs: [
      { question: "Do you help after launch?", answer: "Yes. We offer support and updates." },
      { question: "Do you give training?", answer: "Yes. We train your team and give simple documents." },
      { question: "Can I see a product demo?", answer: "Yes. Click “Request a demo” on any product page." },
    ],
  },
];

export const FAQ_COUNT = FAQ_GROUPS.reduce((n, g) => n + g.faqs.length, 0);
