import type { ArticleBlockInput } from "@itqaan/shared";

/**
 * The three starter blog posts from the ITS Company Profile 2026
 * (docs/ITS - Website Pages and Content): short, useful articles about
 * technology and security. Imported by import-sample-posts.ts. Review the
 * wording and the author before launch. Cover photos are from Unsplash (free
 * to use).
 */

export const SAMPLE_BLOG_CATEGORIES = [
  { name: "Security", slug: "security", color: "accent", sortOrder: 0 },
  { name: "Digital transformation", slug: "digital-transformation", color: "secondary", sortOrder: 1 },
  { name: "Software", slug: "software", color: "primary", sortOrder: 2 },
] as const;

type SamplePost = {
  slug: string;
  title: string;
  excerpt: string;
  category: (typeof SAMPLE_BLOG_CATEGORIES)[number]["name"];
  date: string;
  /** File in api/samples/blog-covers/. */
  cover: string;
  coverAlt: string;
  featured?: boolean;
  body: ArticleBlockInput[];
};

export const SAMPLE_POSTS: SamplePost[] = [
  {
    slug: "protect-your-organization-online",
    title: "5 simple ways to protect your organization online",
    excerpt: "Strong passwords, updates, backups, staff training and limited access.",
    category: "Security",
    date: "2026-12-01",
    cover: "cyber-security.jpg",
    coverAlt: "A laptop screen showing a security lock",
    featured: true,
    body: [
      { type: "p", text: "Most online attacks don't need advanced skills. They succeed because of simple gaps: a weak password, a missing update, or a staff member who clicks the wrong link. The good news is that five simple habits close most of these gaps." },
      { type: "h2", text: "1. Use strong passwords" },
      { type: "p", text: "Use long passwords that are different for every account. A password manager makes this easy. Turn on two-step login wherever you can, especially for email and banking." },
      { type: "h2", text: "2. Keep everything updated" },
      { type: "p", text: "Updates fix security holes. Turn on automatic updates for computers, phones, routers and the software you use every day." },
      { type: "h2", text: "3. Back up your data" },
      { type: "p", text: "Keep regular backups in a separate, safe place, and test that you can restore them. If something goes wrong, backups let you recover quickly." },
      { type: "h2", text: "4. Train your staff" },
      { type: "p", text: "Show your team how to spot suspicious emails and messages, and make it easy to report them. A short session every few months makes a big difference." },
      { type: "h2", text: "5. Limit access" },
      { type: "p", text: "Give each person access only to what they need for their work, and remove access when someone leaves." },
      { type: "quote", text: "Security is not one big project. It is a few good habits, done every day." },
      { type: "p", text: "Not sure where to start? Book a free consultation and we'll help you find your biggest risks." },
    ],
  },
  {
    slug: "from-paper-to-digital",
    title: "From paper to digital: where to start",
    excerpt: "Start small, choose one process and measure the result.",
    category: "Digital transformation",
    date: "2026-11-24",
    cover: "digital-transformation.jpg",
    coverAlt: "Two colleagues discussing a project at a laptop",
    body: [
      { type: "p", text: "Moving from paper files and spreadsheets to digital tools can feel like a huge job. It doesn't have to be. The organizations that succeed start small and build from there." },
      { type: "h2", text: "Start small" },
      { type: "p", text: "Don't try to change everything at once. A small first step is easier to plan, cheaper to try and quicker to show results." },
      { type: "h2", text: "Choose one process" },
      { type: "p", text: "Pick one process that causes daily problems, such as leave requests, invoices or student records. Write down how it works today: who does what, where information is kept, and where delays happen." },
      { type: "ul", items: ["Choose a process people use every day", "Keep the first version simple", "Train the people who will use it"] },
      { type: "h2", text: "Measure the result" },
      { type: "p", text: "Decide before you start how you'll know it worked: less time spent, fewer mistakes, or faster answers. After a few weeks, compare the results and use what you learn for the next process." },
      { type: "p", text: "We can help you choose the right first step and build a clear plan. The first meeting is free." },
    ],
  },
  {
    slug: "erp-or-crm",
    title: "ERP or CRM: which one do you need?",
    excerpt: "ERP runs your operations. CRM manages your customers.",
    category: "Software",
    date: "2026-11-17",
    cover: "erp-systems.jpg",
    coverAlt: "A business dashboard with charts on a computer screen",
    body: [
      { type: "p", text: "ERP and CRM are two of the most common business systems. They are often confused, but they do different jobs." },
      { type: "h2", text: "ERP runs your operations" },
      { type: "p", text: "An ERP (Enterprise Resource Planning) system brings your internal work together in one place:" },
      { type: "ul", items: ["Finance and accounting", "Stock and purchasing", "Staff records and payroll", "Reports for managers"] },
      { type: "h2", text: "CRM manages your customers" },
      { type: "p", text: "A CRM (Customer Relationship Management) system helps you look after the people you serve:" },
      { type: "ul", items: ["Customer details and history", "Sales and follow-ups", "Requests and support", "Messages and reminders"] },
      { type: "h2", text: "Which one do you need?" },
      { type: "p", text: "If your biggest problems are inside your organization, such as stock, payments or reports, start with ERP. If they are about customers, such as lost leads or slow follow-up, start with CRM. Many organizations use both, and the two can share information." },
      { type: "p", text: "Tell us about your work and we'll help you decide. The first meeting is free." },
    ],
  },
];
