import { Suspense } from "react";

import ContactForm, { ContactFormFromUrl } from "@/components/contact/ContactForm";
import ContactIntro from "@/components/contact/ContactIntro";
import ContactMap from "@/components/contact/ContactMap";
import ContactMethods from "@/components/contact/ContactMethods";
import StartToday from "@/components/contact/StartToday";
import { getProducts } from "@/lib/products";
import { ALL_SERVICES } from "@/lib/services";

export default async function ContactPage() {
  // "Service or product" choices: every service, then the published products.
  const options = [...ALL_SERVICES.map((s) => s.title), ...(await getProducts()).map((p) => p.name)];
  return (
    <main className="relative isolate overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] bg-[radial-gradient(ellipse_at_50%_20%,color-mix(in_oklab,var(--secondary)_12%,transparent),transparent_48%),radial-gradient(ellipse_at_50%_70%,color-mix(in_oklab,var(--primary)_9%,transparent),transparent_55%)]"
      />
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20 lg:px-10">
        <ContactIntro />
        <ContactMethods />
        {/* The link can pre-select "What do you need?" (?need=demo); the fallback is the same form. */}
        <Suspense fallback={<ContactForm options={options} />}>
          <ContactFormFromUrl options={options} />
        </Suspense>
        <ContactMap />
      </div>
      <StartToday />
    </main>
  );
}
