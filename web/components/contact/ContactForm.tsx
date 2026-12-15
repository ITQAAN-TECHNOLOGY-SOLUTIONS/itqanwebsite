"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { CONTACT } from "@/lib/company";
import { cn } from "@/lib/utils";

const NEEDS = [
  { value: "question", label: "Question" },
  { value: "demo", label: "Demo" },
  { value: "consultation", label: "Free consultation" },
] as const;
type Need = (typeof NEEDS)[number]["value"];

const isNeed = (value: string | null): value is Need => NEEDS.some((n) => n.value === value);

/**
 * Contact form (ITS Company Profile 2026). "What do you need?" can be chosen
 * from the link (/contact?need=demo or ?need=consultation). Sending opens the
 * visitor's email app with the message filled in, addressed to ITS.
 */
export default function ContactForm({ options, initialNeed = "question" }: { options: string[]; initialNeed?: Need }) {
  const [need, setNeed] = useState<Need>(initialNeed);
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const needLabel = NEEDS.find((n) => n.value === need)!.label;
    const optional = (label: string, name: string) => (field(name) ? [`${label}: ${field(name)}`] : []);
    const lines = [
      `What I need: ${needLabel}`,
      `Name: ${field("name")}`,
      `Email: ${field("email")}`,
      ...optional("Phone", "phone"),
      ...optional("Organization", "organization"),
      ...optional("Service or product", "interest"),
      "",
      field("message"),
      "",
      "I agree to be contacted.",
    ];
    const subject = encodeURIComponent(`${needLabel}: website message from ${field("name")}`);
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
  }

  return (
    <section id="contact-form" className="mx-auto mt-16 max-w-2xl scroll-mt-28 sm:mt-20">
      <div className="mb-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Send us a message</p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">How can we help?</h2>
      </div>

      {sent ? (
        <div role="status" className="rounded-3xl border border-card bg-card p-8 text-center shadow-[0_18px_60px_color-mix(in_oklab,var(--ink)_9%,transparent)] sm:p-10">
          <CircleCheck aria-hidden className="mx-auto size-10 text-success" />
          <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Thank you!</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-foreground/70">
            Your email app has opened with your message. Press send there, and we will contact you soon. Nothing opened? Email us at{" "}
            <a href={`mailto:${CONTACT.email}`} className="font-semibold text-primary hover:underline">
              {CONTACT.email}
            </a>
            .
          </p>
          <button type="button" onClick={() => setSent(false)} className="mt-5 text-sm font-semibold text-primary hover:underline">
            Write another message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-card bg-card p-6 shadow-[0_18px_60px_color-mix(in_oklab,var(--ink)_9%,transparent)] sm:p-9"
        >
          <fieldset>
            <legend className="text-sm font-medium text-foreground">What do you need?</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {NEEDS.map((n) => (
                <label
                  key={n.value}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
                    need === n.value ? "bg-primary text-primary-foreground ring-primary" : "ring-foreground/15 hover:bg-muted"
                  )}
                >
                  <input type="radio" name="need" value={n.value} checked={need === n.value} onChange={() => setNeed(n.value)} className="sr-only" />
                  {n.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Label>
              Name
              <Input shape="pill" autoComplete="name" name="name" required />
            </Label>
            <Label>
              Email
              <Input shape="pill" autoComplete="email" name="email" required type="email" />
            </Label>
            <Label>
              <span>
                Phone <span className="font-normal text-foreground/50">(optional)</span>
              </span>
              <Input shape="pill" autoComplete="tel" name="phone" type="tel" />
            </Label>
            <Label>
              <span>
                Organization <span className="font-normal text-foreground/50">(optional)</span>
              </span>
              <Input shape="pill" autoComplete="organization" name="organization" />
            </Label>
          </div>

          <Label className="mt-5">
            <span>
              Service or product <span className="font-normal text-foreground/50">(optional)</span>
            </span>
            <select
              name="interest"
              defaultValue=""
              className="h-11 w-full rounded-full border border-input bg-background px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            >
              <option value="">Not sure yet</option>
              {options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Label>

          <Label className="mt-5">
            Message
            <Textarea shape="pill" name="message" required rows={5} placeholder="Tell us what you need" />
          </Label>

          <label className="mt-5 flex items-start gap-2.5 text-sm text-foreground/80">
            <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-[var(--primary)]" />I agree to be contacted
          </label>

          <div className="mt-6 flex flex-col items-center gap-3">
            <Button className="h-11 min-w-40 rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90" type="submit">
              Send message
            </Button>
            <p className="text-center text-xs leading-5 text-foreground/60">Sending opens your email app with your message ready to send.</p>
          </div>
        </form>
      )}
    </section>
  );
}

/** Reads "What do you need?" from the link (?need=demo). Use inside <Suspense>. */
export function ContactFormFromUrl({ options }: { options: string[] }) {
  const need = useSearchParams().get("need");
  return <ContactForm key={need ?? "question"} options={options} initialNeed={isNeed(need) ? need : "question"} />;
}
