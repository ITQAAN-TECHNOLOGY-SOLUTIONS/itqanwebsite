import {
  Bug,
  Building2,
  ClipboardCheck,
  Cloud,
  CloudUpload,
  Code,
  CodeXml,
  Compass,
  Database,
  Globe,
  Lightbulb,
  Network,
  Server,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/**
 * ITS services: 14 services in 4 areas, from the ITS Company Profile 2026
 * (docs/ITS - Website Pages and Content - Dec 6, 2026). The homepage "What we
 * do" section, the /services overview, the Services menu and every
 * /services/[slug] page read from this file.
 *
 * Each service page shows: the short text, 3 to 4 things we do, how we work
 * (lib/company.ts, the same for every service) and 2 FAQs. No prices or
 * statistics on purpose; add them only when they're confirmed.
 */

export type Faq = { question: string; answer: string };

export type Service = {
  slug: string;
  title: string;
  icon: LucideIcon;
  /** 3–6 words for the navbar menu. */
  tagline: string;
  /** Short text from the profile (cards and the top of the service page). */
  summary: string;
  /** "What we do": 3 to 4 things. */
  includes: string[];
  /** 2 questions and answers. */
  faqs: Faq[];
};

export type ServiceCategory = {
  slug: string;
  title: string;
  icon: LucideIcon;
  /** One line for the homepage "What we do" card. */
  summary: string;
  /** Paragraph above the area's cards on /services. */
  description: string;
  services: Service[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: "software-applications",
    title: "Software & Applications",
    icon: CodeXml,
    summary: "Websites, mobile apps and business systems.",
    description: "Software that fits how your organization works: from a website or app to the systems you run every day.",
    services: [
      {
        slug: "software-development",
        title: "Software Development",
        icon: Code,
        tagline: "Software that fits your work",
        summary: "We plan, build and maintain software that fits your work.",
        includes: [
          "Plan the features with you before we build",
          "Design simple, clear screens",
          "Build, test and launch the software",
          "Fix problems and add improvements over time",
        ],
        faqs: [
          { question: "Do we own the software you build?", answer: "Yes. The software and its data belong to your organization." },
          { question: "Can you improve software we already have?", answer: "Yes. We review it first, then suggest what to fix or add." },
        ],
      },
      {
        slug: "custom-software-solutions",
        title: "Custom Software Solutions",
        icon: Workflow,
        tagline: "Systems for your daily work",
        summary: "Systems for your daily work: records, approvals, payments and reports.",
        includes: [
          "Digital records instead of paper files",
          "Approval steps that follow your rules",
          "Payments and invoices in one place",
          "Reports you can read at a glance",
        ],
        faqs: [
          { question: "Can the system follow our own approval steps?", answer: "Yes. We build it around how your team already works." },
          { question: "Can we move our existing records into it?", answer: "Yes. We help you bring your current data into the new system." },
        ],
      },
      {
        slug: "web-application-development",
        title: "Web Application Development",
        icon: Globe,
        tagline: "Fast, secure websites",
        summary: "Fast, secure websites and web systems for every device.",
        includes: [
          "Company websites that are easy to update",
          "Web systems and online portals",
          "Designs that work on phones, tablets and computers",
          "Security and speed checks before launch",
        ],
        faqs: [
          { question: "Can we update the website ourselves?", answer: "Yes. We give you simple tools and show your team how to use them." },
          { question: "Will it work on phones?", answer: "Yes. Everything we build works on phones, tablets and computers." },
        ],
      },
      {
        slug: "mobile-application-development",
        title: "Mobile Application Development",
        icon: Smartphone,
        tagline: "Android and iOS apps",
        summary: "Android and iOS apps for your customers and staff.",
        includes: [
          "Apps for Android and iOS",
          "Apps for your customers or for your staff",
          "Publishing on Google Play and the App Store",
          "Updates and support after launch",
        ],
        faqs: [
          { question: "Do you build for both Android and iOS?", answer: "Yes. We can build one app that works on both." },
          { question: "Can the app work with our existing system?", answer: "Yes. We can connect it to the systems you already use." },
        ],
      },
      {
        slug: "enterprise-systems",
        title: "Enterprise Systems (ERP & CRM)",
        icon: Building2,
        tagline: "Finance, stock, staff, customers",
        summary: "Manage finance, stock, staff and customers in one place.",
        includes: [
          "Finance and accounting",
          "Stock and purchasing",
          "Staff records and payroll",
          "Customer records and follow-up (CRM)",
        ],
        faqs: [
          { question: "What is the difference between ERP and CRM?", answer: "ERP runs your operations, like finance and stock. CRM manages your customers." },
          { question: "Can we start with only one part?", answer: "Yes. Many clients start with one part and add more later." },
        ],
      },
    ],
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    icon: ShieldCheck,
    summary: "Find and fix security risks.",
    description: "Protect your systems, your data and the people who use them. We only test systems with your written permission.",
    services: [
      {
        slug: "cybersecurity-consultancy",
        title: "Cybersecurity Consultancy",
        icon: ShieldAlert,
        tagline: "Know your risks",
        summary: "Understand your risks and decide what to fix first.",
        includes: [
          "Review how you protect your systems today",
          "Find your biggest risks",
          "A clear list of what to fix first",
          "Simple advice and training for your staff",
        ],
        faqs: [
          { question: "Do we need to be a big organization?", answer: "No. Every organization with data or systems can benefit." },
          { question: "Will you share our findings with anyone?", answer: "Never. All your information stays confidential." },
        ],
      },
      {
        slug: "penetration-testing",
        title: "Penetration Testing",
        icon: Bug,
        tagline: "Test your defences safely",
        summary: "We test your systems for weak points, only with your written permission.",
        includes: [
          "Agree the scope and get your written permission",
          "Test websites, apps, networks and servers",
          "A clear report of what we found",
          "Help to fix the problems and test again",
        ],
        faqs: [
          { question: "Do you test without permission?", answer: "Never. We need written permission first." },
          { question: "Will testing stop our systems?", answer: "We plan the tests with you to avoid any disruption." },
        ],
      },
      {
        slug: "network-security",
        title: "Network Security",
        icon: Network,
        tagline: "A safer, reliable network",
        summary: "A safer, more reliable network.",
        includes: [
          "Firewalls and safe network setup",
          "Secure Wi-Fi and remote access",
          "Monitoring for unusual activity",
          "Regular checks and updates",
        ],
        faqs: [
          { question: "Can you work with our current equipment?", answer: "Yes. We check what you have and only replace what is needed." },
          { question: "Do you help if something goes wrong?", answer: "Yes. We offer support and help you recover quickly." },
        ],
      },
      {
        slug: "security-audit-risk-management",
        title: "Security Audit & Risk Management",
        icon: ClipboardCheck,
        tagline: "Rules, controls and risks",
        summary: "Review your rules and controls, and manage your risks.",
        includes: [
          "Review your security rules and controls",
          "Check who can access what",
          "A risk list with clear priorities",
          "A plan to manage your risks over time",
        ],
        faqs: [
          { question: "What do we get at the end?", answer: "A clear report with your risks and what to do about them." },
          { question: "How often should we do an audit?", answer: "At least once a year, and after big changes to your systems." },
        ],
      },
    ],
  },
  {
    slug: "data-cloud-ai",
    title: "Data, Cloud & AI",
    icon: Cloud,
    summary: "Store, protect and use your data.",
    description: "Keep your information safe and easy to use, in the cloud or on your own servers, and use AI where it really helps.",
    services: [
      {
        slug: "artificial-intelligence",
        title: "Artificial Intelligence",
        icon: Sparkles,
        tagline: "Use AI safely",
        summary: "Use AI tools safely to save time and answer faster.",
        includes: [
          "Find where AI can save your team time",
          "Set up AI tools that are safe to use",
          "Chat assistants for your customers or staff",
          "Training on using AI responsibly",
        ],
        faqs: [
          { question: "Is our data safe when we use AI?", answer: "Yes. We choose and set up tools that keep your information private." },
          { question: "Do we need technical staff to use it?", answer: "No. We set it up and train your team to use it." },
        ],
      },
      {
        slug: "cloud-data-management",
        title: "Cloud & Data Management",
        icon: CloudUpload,
        tagline: "Cloud, backups and safety",
        summary: "Move to the cloud and keep your data backed up and safe.",
        includes: [
          "Plan and move your systems to the cloud",
          "Automatic backups you can restore",
          "Hosting for websites and systems",
          "Access control and data protection",
        ],
        faqs: [
          { question: "Will we lose anything when we move?", answer: "No. We plan the move carefully and check everything after." },
          { question: "Why do backups matter?", answer: "They let you recover your data quickly if something goes wrong." },
        ],
      },
      {
        slug: "database-development",
        title: "Database Development",
        icon: Database,
        tagline: "Correct, fast, safe data",
        summary: "Databases that keep your information correct, fast and safe.",
        includes: [
          "Design databases for your systems",
          "Clean and move existing data",
          "Make slow databases faster",
          "Backups and access control",
        ],
        faqs: [
          { question: "Can you fix a slow database?", answer: "Yes. We find what slows it down and fix it." },
          { question: "Can you combine data from different places?", answer: "Yes. We can bring it together in one reliable database." },
        ],
      },
    ],
  },
  {
    slug: "it-consultancy-infrastructure",
    title: "IT Consultancy & Infrastructure",
    icon: Lightbulb,
    summary: "Plan your technology and keep it running.",
    description: "Clear advice on what technology you need, and the servers, computers and networks to keep your work running.",
    services: [
      {
        slug: "it-consultancy-digital-transformation",
        title: "IT Consultancy & Digital Transformation",
        icon: Compass,
        tagline: "From paper to digital",
        summary: "A clear plan to move your work from paper to digital.",
        includes: [
          "Understand how your work runs today",
          "A step-by-step plan to go digital",
          "Help choosing the right systems",
          "Training so your team is ready",
        ],
        faqs: [
          { question: "Where should we start?", answer: "Start small: choose one process, go digital and measure the result." },
          { question: "Do you only recommend your own products?", answer: "No. We recommend what fits your goals and budget." },
        ],
      },
      {
        slug: "it-infrastructure-networks",
        title: "IT Infrastructure & Networks",
        icon: Server,
        tagline: "Servers, computers, networks",
        summary: "Servers, computers and networks that keep you connected.",
        includes: [
          "Plan and install networks and cabling",
          "Set up servers and computers",
          "Keep equipment updated and running",
          "Support when something stops working",
        ],
        faqs: [
          { question: "Can you set up a new office?", answer: "Yes. We plan and install everything your office needs to connect." },
          { question: "Do you offer ongoing support?", answer: "Yes. We keep your equipment running and help when there is a problem." },
        ],
      },
    ],
  },
];

export const ALL_SERVICES = SERVICE_CATEGORIES.flatMap((category) => category.services.map((service) => ({ ...service, category })));

export function getService(slug: string) {
  return ALL_SERVICES.find((s) => s.slug === slug) ?? null;
}

