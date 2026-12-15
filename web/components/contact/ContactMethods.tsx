import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { CONTACT, phoneDigits } from "@/lib/company";

/** Contact details from lib/company.ts (ITS Company Profile 2026). */
const contactMethods = [
  { title: "Our address", detail: CONTACT.address, href: null, Icon: MapPin },
  { title: "Email us", detail: CONTACT.email, href: `mailto:${CONTACT.email}`, Icon: Mail },
  {
    title: "Call us",
    detail: CONTACT.phone ?? "Available on request",
    href: CONTACT.phone ? `tel:${phoneDigits(CONTACT.phone)}` : `mailto:${CONTACT.email}?subject=Phone%20contact`,
    Icon: Phone,
  },
  {
    title: "WhatsApp",
    detail: CONTACT.whatsapp ?? "Available on request",
    href: CONTACT.whatsapp ? `https://wa.me/${phoneDigits(CONTACT.whatsapp).replace("+", "")}` : `mailto:${CONTACT.email}?subject=WhatsApp%20contact`,
    Icon: MessageCircle,
  },
];

export default function ContactMethods() {
  return (
    <section aria-label="Contact details" className="mx-auto mt-10 grid max-w-6xl gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-4">
      {contactMethods.map(({ title, detail, href, Icon }) => {
        const content = (
          <>
            <span className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-secondary/20 text-primary">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.7} />
            </span>
            <span className="font-display text-base font-semibold text-foreground">{title}</span>
            <span className="mt-2 text-sm leading-6 text-foreground/70">{detail}</span>
          </>
        );
        const card =
          "flex min-h-44 flex-col items-center justify-center rounded-2xl border border-foreground/6 bg-card/90 p-6 text-center shadow-[0_12px_40px_color-mix(in_oklab,var(--ink)_6%,transparent)]";
        return href ? (
          <a
            key={title}
            href={href}
            {...(href.startsWith("https://") ? { target: "_blank", rel: "noreferrer" } : {})}
            className={`group ${card} transition hover:-translate-y-0.5 hover:border-primary/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary`}
          >
            {content}
          </a>
        ) : (
          <div key={title} className={card}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
