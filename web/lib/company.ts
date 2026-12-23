import { Ear, FlaskConical, Hammer, LifeBuoy, PenLine, Rocket, type LucideIcon } from "lucide-react";

/**
 * Company profile content shared across pages, from the ITS Company Profile
 * 2026 (docs/ITS - Website Pages and Content - Dec 6, 2026). Only real,
 * confirmed information belongs here.
 */

export const COMPANY = {
  location: "Mogadishu, Somalia",
  whoWeAre: "ITQAN Technology Solution (ITS) is a technology and cybersecurity company in Mogadishu, Somalia.",
  vision: "To be a trusted technology and cybersecurity partner in Somalia, East Africa and beyond.",
  mission: "To help organizations grow with secure, useful and smart technology.",
  approach: "We listen first, keep things simple, and teach your team to use what we build.",
} as const;

/** "Why choose ITS" (profile). */
export const WHY_CHOOSE = [
  { title: "All in one team", text: "Software, networks and security together." },
  { title: "Clear communication", text: "Clear plans and regular updates." },
  { title: "Made for you", text: "Based on your goals and budget." },
  { title: "Long-term support", text: "Training, documents and help after launch." },
] as const;

/** Industries we work with (profile). */
export const INDUSTRIES = ["Government", "Business", "Banks", "Telecom", "Education", "Health", "NGOs"] as const;

/** Values (profile). */
export const VALUES = ["Honesty", "Client first", "Security and privacy", "Useful ideas", "Quality", "Teamwork", "Always learning"] as const;

/** How we work (profile): Listen → Plan → Build → Test → Launch → Support. */
export const HOW_WE_WORK: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Listen", text: "We start with a free meeting to understand your goals.", icon: Ear },
  { title: "Plan", text: "You get a clear plan, timeline and price.", icon: PenLine },
  { title: "Build", text: "We build in small steps and keep you updated.", icon: Hammer },
  { title: "Test", text: "We check everything works and is secure.", icon: FlaskConical },
  { title: "Launch", text: "We go live and train your team.", icon: Rocket },
  { title: "Support", text: "We stay with you for help and updates.", icon: LifeBuoy },
];

/**
 * Contact details (international format, e.g. "+252 61 000 0000"). Whatever
 * is set here appears on the contact page and in the footer; WhatsApp also
 * powers the floating chat button.
 */
export const CONTACT = {
  email: "info@itqaanict.com",
  phone: null as string | null,
  whatsapp: "+252 61 1532952" as string | null,
  address: "HQ, Reef Tower, Shangaani, Mogadishu, Somalia",
} as const;

/** Digits only, for tel: and wa.me links. */
export const phoneDigits = (number: string) => number.replace(/[^\d+]/g, "");

/** First message filled in when a visitor opens WhatsApp from the website. */
export const WHATSAPP_GREETING =
  "Hello ITQAAN Technology Solutions, I visited your website and would like to know more about your services.";

/**
 * wa.me chat link: opens the WhatsApp app on phones and WhatsApp Web (or the
 * desktop app) on computers, with the greeting ready to send.
 */
export const whatsappLink = (number: string, message: string = WHATSAPP_GREETING) =>
  `https://wa.me/${phoneDigits(number).replace("+", "")}?text=${encodeURIComponent(message)}`;
