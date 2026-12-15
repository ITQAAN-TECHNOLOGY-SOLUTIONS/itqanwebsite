import { BadgeCheck, Gem, GraduationCap, Handshake, Lightbulb, ShieldCheck, Users, type LucideIcon } from "lucide-react";

/**
 * About page content, from the ITS Company Profile 2026 (docs/ITS - Website
 * Pages and Content). Vision, mission and how we work are in lib/company.ts.
 *
 * The three lists at the bottom are EMPTY on purpose ("add when ready; show
 * only real, confirmed information"): fill them with ITS's real history,
 * figures and team, and their sections appear automatically.
 */

/** Our values (profile), each with one plain sentence. */
export const VALUES: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Honesty", text: "Clear advice and clear prices, with no surprises.", icon: BadgeCheck },
  { title: "Client first", text: "Your goals and budget come first in every decision.", icon: Users },
  { title: "Security and privacy", text: "We protect your systems and keep your information confidential.", icon: ShieldCheck },
  { title: "Useful ideas", text: "Practical solutions that solve real problems.", icon: Lightbulb },
  { title: "Quality", text: "Work done carefully, tested and built to last.", icon: Gem },
  { title: "Teamwork", text: "We work together with your team, from start to finish.", icon: Handshake },
  { title: "Always learning", text: "We keep improving our skills to serve you better.", icon: GraduationCap },
];

/** Story timeline, e.g. { year: "2020", title: "Founded", text: "…" }. */
export const MILESTONES: { year: string; title: string; text: string }[] = [];

/** Key numbers, e.g. { value: "120+", label: "Projects delivered" }. Real figures only. */
export const STATS: { value: string; label: string }[] = [];

/** Leadership / team, e.g. { name: "…", role: "…" }. Add photos later if wanted. */
export const TEAM: { name: string; role: string }[] = [];
