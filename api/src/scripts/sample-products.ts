import type { ProductInput } from "@itqaan/shared";

/**
 * The three products from the ITS Company Profile 2026 (docs/ITS - Website
 * Pages and Content), all "Coming soon". They are marked as samples (a
 * "Sample" badge appears on the website) until the real product details,
 * screenshots and launch dates are confirmed (see docs/DEPLOYMENT.md).
 */

export const SAMPLE_CATEGORIES = [
  { key: "education", name: "Education", slug: "education", sortOrder: 0 },
  { key: "healthcare", name: "Healthcare", slug: "healthcare", sortOrder: 1 },
  { key: "retail", name: "Retail & Trade", slug: "retail-and-trade", sortOrder: 2 },
] as const;

type SampleProduct = Omit<ProductInput, "categoryId" | "coverMediaId" | "screenshots"> & {
  category: (typeof SAMPLE_CATEGORIES)[number]["key"];
};

const ONBOARDING = [
  { title: "Demo & planning", text: "We show you the system and agree how it should fit your organization." },
  { title: "Setup & data", text: "We configure everything and move your existing records across." },
  { title: "Training", text: "Your team learns the system in practical, hands-on sessions." },
  { title: "Go live & support", text: "You launch with our team on hand, and we keep supporting you after." },
];

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    slug: "school-management",
    name: "School Management System",
    category: "education",
    icon: "GraduationCap",
    accent: "primary",
    isSample: true,
    status: "PUBLISHED",
    statusLabel: "Coming soon",
    sortOrder: 0,
    taglineLead: "Run your school from one place.",
    taglineRest: "Students, attendance, exams, fees and reports.",
    description:
      "A complete system for schools and colleges that brings admissions, attendance, fees, exams and parent communication together, so staff spend less time on paperwork and more time on students.",
    sectors: ["Primary & secondary schools", "Colleges", "Training centres"],
    screen: {
      menu: ["Dashboard", "Students", "Attendance", "Fees", "Exams", "Reports"],
      stats: [
        { label: "Students", value: "1,240" },
        { label: "Attendance", value: "96%" },
        { label: "Fees paid", value: "88%" },
      ],
    },
    benefits: [
      { title: "Everything in one system", text: "No more separate spreadsheets for students, fees and results." },
      { title: "Parents stay informed", text: "Share attendance, results and announcements instantly." },
      { title: "Reports in seconds", text: "See how your school is doing at any moment." },
    ],
    features: [
      { title: "Student records & admissions", text: "Keep every student's details, documents and history in one secure profile, from enrolment to graduation.", icon: "Users", snippet: "people" },
      { title: "Attendance tracking", text: "Teachers mark attendance in seconds, and absences are flagged automatically.", icon: "CalendarCheck", snippet: "calendar" },
      { title: "Fees & payments", text: "Issue invoices, record payments and see outstanding balances at a glance.", icon: "Wallet", snippet: "receipt" },
      { title: "Exams & report cards", text: "Enter marks once and generate report cards and performance charts automatically.", icon: "ChartLine", snippet: "chart" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Can parents access the system?", answer: "Yes. Parents can be given their own access to view attendance, results and announcements." },
      { question: "Can we import our existing student records?", answer: "Yes. During setup we move your existing records into the system so you start with complete data." },
      { question: "Does it work on phones?", answer: "Yes. The system works in a web browser on computers, tablets and phones." },
    ],
    relatedServiceSlug: "enterprise-systems",
  },
  {
    slug: "clinic-management",
    name: "Clinic Management System",
    category: "healthcare",
    icon: "Stethoscope",
    accent: "#5F8A17",
    isSample: true,
    status: "PUBLISHED",
    statusLabel: "Coming soon",
    sortOrder: 1,
    taglineLead: "Less paperwork, better patient care.",
    taglineRest: "Patients, appointments, billing and pharmacy.",
    description:
      "A secure system for clinics and hospitals that manages patient records, appointments, prescriptions and billing, helping your team work faster and keep information safe.",
    sectors: ["Clinics", "Hospitals", "Pharmacies", "Laboratories"],
    screen: {
      menu: ["Dashboard", "Patients", "Appointments", "Pharmacy", "Billing", "Reports"],
      stats: [
        { label: "Patients today", value: "86" },
        { label: "Appointments", value: "42" },
        { label: "Invoices", value: "37" },
      ],
    },
    benefits: [
      { title: "Secure patient records", text: "Access controls keep sensitive information safe." },
      { title: "Shorter waiting times", text: "Organized appointments keep the day running smoothly." },
      { title: "Accurate billing", text: "Every visit, test and prescription is billed correctly." },
    ],
    features: [
      { title: "Patient records", text: "Keep medical history, visits and test results together in one secure profile.", icon: "ClipboardList", snippet: "list" },
      { title: "Appointment scheduling", text: "Book, reschedule and track appointments for every doctor and department.", icon: "CalendarCheck", snippet: "calendar" },
      { title: "Billing & insurance", text: "Create invoices for consultations, tests and medicines in a few clicks.", icon: "Receipt", snippet: "receipt" },
      { title: "Pharmacy", text: "Track medicines, stock levels and prescriptions, and know what to reorder.", icon: "Pill", snippet: "stock" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Is patient data kept secure?", answer: "Yes. Access is controlled by role, so staff only see what they need, and data is backed up regularly." },
      { question: "Can it handle several departments?", answer: "Yes. Departments, doctors and services can be set up to match how your facility works." },
      { question: "Can we start with only some features?", answer: "Yes. Many clients start with records and appointments and add billing or pharmacy later." },
    ],
    relatedServiceSlug: "custom-software-solutions",
  },
  {
    slug: "inventory-pos",
    name: "Inventory & POS System",
    category: "retail",
    icon: "ShoppingCart",
    accent: "#0171E3",
    isSample: true,
    status: "PUBLISHED",
    statusLabel: "Coming soon",
    sortOrder: 2,
    taglineLead: "Know your stock. Sell faster.",
    taglineRest: "Sales, receipts, stock, suppliers and reports.",
    description:
      "A point-of-sale and inventory system for shops, supermarkets and wholesalers. Ring up sales quickly, track stock across branches and get clear reports on what's selling.",
    sectors: ["Shops & supermarkets", "Wholesalers", "Restaurants", "Pharmacies"],
    screen: {
      menu: ["Dashboard", "Sales", "Products", "Stock", "Customers", "Reports"],
      stats: [
        { label: "Sales today", value: "$4,820" },
        { label: "Orders", value: "312" },
        { label: "Low stock", value: "9" },
      ],
    },
    benefits: [
      { title: "Faster checkout", text: "Simple screens help cashiers serve customers quickly." },
      { title: "No more stock surprises", text: "Low-stock alerts tell you what to reorder and when." },
      { title: "Every branch in view", text: "See sales and stock across all locations in one place." },
    ],
    features: [
      { title: "Point of sale", text: "Ring up sales, print receipts and accept different payment methods.", icon: "Receipt", snippet: "receipt" },
      { title: "Inventory & stock alerts", text: "Track stock levels in real time and get alerts before items run out.", icon: "Boxes", snippet: "stock" },
      { title: "Suppliers & purchasing", text: "Keep supplier details, place orders and record deliveries in one place.", icon: "Truck", snippet: "list" },
      { title: "Sales reports", text: "See best sellers, profit and busy hours to make better decisions.", icon: "ChartLine", snippet: "chart" },
    ],
    steps: ONBOARDING,
    faqs: [
      { question: "Does it work with barcode scanners and receipt printers?", answer: "Yes. It's designed to work with common barcode scanners and receipt printers." },
      { question: "Can we manage more than one branch?", answer: "Yes. Stock and sales can be tracked for each branch and viewed together." },
      { question: "When will it be available?", answer: "It's coming soon. Contact us to register your interest and we'll keep you updated." },
    ],
    relatedServiceSlug: "custom-software-solutions",
  },
];
