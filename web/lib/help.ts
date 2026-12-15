import { Boxes, Database, FolderKanban, LifeBuoy, Rocket, ShieldCheck, type LucideIcon } from "lucide-react";

import type { Block } from "@/lib/blog";

/**
 * Help Center content: 6 topics with simple guides, from the ITS Company
 * Profile 2026 (docs/ITS - Website Pages and Content). The /help-center home
 * page, its search and every /help-center/[slug] article read from here.
 * Anything only ITS knows (support hours, phone numbers, portal links) is
 * referred to the contact page; add the exact details before launch.
 */

export type HelpArticle = {
  slug: string;
  title: string;
  /** One line shown in lists and search results. */
  summary: string;
  body: Block[];
};

export type HelpCollection = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  articles: HelpArticle[];
};

export const HELP_COLLECTIONS: HelpCollection[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    description: "Booking your free consultation and getting ready for the first meeting.",
    icon: Rocket,
    articles: [
      {
        slug: "book-a-free-consultation",
        title: "How to book a free consultation",
        summary: "Three quick steps to arrange your first, free meeting with ITS.",
        body: [
          { type: "p", text: "The first meeting with ITS is free. It's a chance to tell us what you need and ask any questions." },
          {
            type: "ol",
            items: [
              "Open the contact page and choose “Free consultation”.",
              "Tell us your name, organization and a short note about what you need.",
              "Send the message. We'll reply soon to agree a time that suits you.",
            ],
          },
          { type: "p", text: "After the meeting we send you a clear plan and price, with no obligation." },
        ],
      },
      {
        slug: "prepare-for-first-meeting",
        title: "What to prepare for the first meeting",
        summary: "A few notes that help us understand your needs quickly.",
        body: [
          { type: "p", text: "You don't need technical knowledge. A few simple notes help us give you useful advice from the start:" },
          {
            type: "ul",
            items: [
              "What problem you want to solve, or what you want to improve",
              "Who will use the system or service",
              "How the work is done today (paper, spreadsheets, another system)",
              "Any deadline or budget you have in mind",
            ],
          },
          { type: "p", text: "If you have examples, such as forms, reports or screenshots, bring them along." },
        ],
      },
    ],
  },
  {
    slug: "your-project",
    title: "Your project",
    description: "Describing what you need, and how we test and hand over your project.",
    icon: FolderKanban,
    articles: [
      {
        slug: "describe-what-you-need",
        title: "How to describe what you need",
        summary: "Simple tips for explaining your project clearly.",
        body: [
          { type: "p", text: "A clear description helps us plan the right solution and give you an accurate price." },
          {
            type: "ul",
            items: [
              "Start with the goal: what should be easier, faster or safer?",
              "List the main tasks people need to do",
              "Mention any systems the new solution must work with",
              "Say what “done” looks like for you",
            ],
          },
          { type: "p", text: "Don't worry about technical words. Describe it in your own way and we'll ask questions." },
        ],
      },
      {
        slug: "testing-and-handover",
        title: "How we test and hand over",
        summary: "What happens before your project goes live, and what you receive.",
        body: [
          { type: "p", text: "Before anything goes live, we check that it works, that it is secure and that your team is ready to use it." },
          {
            type: "ol",
            items: [
              "We test every feature and fix any problems we find.",
              "You test it too and tell us what to change.",
              "We train your team in practical sessions.",
              "We go live together and hand over simple documents.",
            ],
          },
          { type: "p", text: "After launch we stay available for support and updates." },
        ],
      },
    ],
  },
  {
    slug: "security-work",
    title: "Security work",
    description: "Why we ask for written permission, and how to read a security report.",
    icon: ShieldCheck,
    articles: [
      {
        slug: "why-written-permission",
        title: "Why we need written permission",
        summary: "We never test systems without written permission. Here's why.",
        body: [
          { type: "p", text: "Security testing, such as penetration testing, looks for weak points the way an attacker would. Doing this without permission is not allowed, so we never test any system without written permission from its owner." },
          { type: "p", text: "Written permission also protects you. It records:" },
          { type: "ul", items: ["Which systems we may test", "When the testing will happen", "Who to contact if something urgent is found"] },
          { type: "p", text: "All findings stay confidential and are shared only with the people you name." },
        ],
      },
      {
        slug: "read-a-security-report",
        title: "How to read a security report",
        summary: "What the parts of our security report mean and what to do next.",
        body: [
          { type: "p", text: "Our security reports are written to be clear for managers as well as technical staff." },
          {
            type: "ul",
            items: [
              "Summary: the most important findings in plain language",
              "Risk level: how serious each problem is (high, medium or low)",
              "Details: where the problem is and how we found it",
              "What to do: clear steps to fix each problem",
            ],
          },
          { type: "p", text: "Fix the high-risk problems first. We can help you fix them and test again." },
        ],
      },
    ],
  },
  {
    slug: "our-products",
    title: "Our products",
    description: "Requesting a demo and adding users to our ready-made systems.",
    icon: Boxes,
    articles: [
      {
        slug: "request-a-demo",
        title: "How to request a demo",
        summary: "See School Management, Clinic Management or Inventory & POS in action.",
        body: [
          { type: "p", text: "Our ready-made systems are coming soon, and you can already book a demo." },
          {
            type: "ol",
            items: [
              "Open the product you're interested in.",
              "Click “Request a demo”.",
              "Fill in your details and send the form. We'll contact you to agree a time.",
            ],
          },
        ],
      },
      {
        slug: "add-users",
        title: "How to add users",
        summary: "Give your staff their own accounts in an ITS system.",
        body: [
          { type: "p", text: "Each person should have their own account. This keeps your information safe and shows who did what." },
          {
            type: "ol",
            items: [
              "Sign in with an administrator account.",
              "Open the users or staff section.",
              "Add the person's name and email, and choose their role.",
              "They receive an email to set their own password.",
            ],
          },
          { type: "p", text: "Give each person only the access they need. Remove accounts when people leave." },
        ],
      },
    ],
  },
  {
    slug: "support",
    title: "Support",
    description: "Reporting a problem and what our support includes.",
    icon: LifeBuoy,
    articles: [
      {
        slug: "report-a-problem",
        title: "How to report a problem",
        summary: "What to include so we can help you quickly.",
        body: [
          { type: "p", text: "Contact us through the contact page and include:" },
          {
            type: "ul",
            items: [
              "What you were trying to do",
              "What happened instead, and any error message",
              "When it started, and whether it affects everyone or one person",
              "A screenshot, if you can",
            ],
          },
          { type: "p", text: "Never send passwords in a message. We will never ask for them." },
        ],
      },
      {
        slug: "what-support-includes",
        title: "What support includes",
        summary: "How we help after your project goes live.",
        body: [
          { type: "p", text: "Support continues after launch. Depending on your agreement, it can include:" },
          {
            type: "ul",
            items: [
              "Fixing problems and answering questions",
              "Security and software updates",
              "Training for new staff",
              "Small improvements and changes",
            ],
          },
          { type: "p", text: "Your agreement explains exactly what is included. Ask us if anything is unclear." },
        ],
      },
    ],
  },
  {
    slug: "your-data",
    title: "Your data",
    description: "How we protect your information and why backups matter.",
    icon: Database,
    articles: [
      {
        slug: "how-we-protect-your-information",
        title: "How we protect your information",
        summary: "Your information stays confidential and protected.",
        body: [
          { type: "p", text: "All your information stays confidential. We protect it in a few simple ways:" },
          {
            type: "ul",
            items: [
              "Only the people who need it can access it",
              "Systems are kept updated and secure",
              "Information is shared only with the people you name",
              "We never test or access your systems without permission",
            ],
          },
        ],
      },
      {
        slug: "why-backups-matter",
        title: "Why backups matter",
        summary: "Backups let you recover quickly when something goes wrong.",
        body: [
          { type: "p", text: "Computers break, files get deleted and attacks happen. With good backups, you can recover your information quickly instead of losing it." },
          {
            type: "ul",
            items: [
              "Back up regularly and automatically",
              "Keep a copy in a separate, safe place",
              "Test that you can restore your backups",
            ],
          },
          { type: "p", text: "We can set up automatic backups for your systems and check them for you." },
        ],
      },
    ],
  },
];

export const ALL_ARTICLES = HELP_COLLECTIONS.flatMap((collection) =>
  collection.articles.map((article) => ({ ...article, collection }))
);

export function getArticle(slug: string) {
  return ALL_ARTICLES.find((a) => a.slug === slug) ?? null;
}

/** Plain data for the client-side search (no icons or components). */
export const SEARCH_INDEX = ALL_ARTICLES.map((a) => ({
  slug: a.slug,
  title: a.title,
  summary: a.summary,
  collection: a.collection.title,
  text: a.body
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" "),
}));

export type SearchEntry = (typeof SEARCH_INDEX)[number];

/** Shown under "Popular articles" on the home page. */
export const POPULAR = [
  "book-a-free-consultation",
  "prepare-for-first-meeting",
  "request-a-demo",
  "report-a-problem",
  "why-written-permission",
  "why-backups-matter",
];
