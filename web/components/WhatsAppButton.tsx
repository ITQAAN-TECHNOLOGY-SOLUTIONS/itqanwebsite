import { CONTACT, whatsappLink } from "@/lib/company";
import { cn } from "@/lib/utils";

/**
 * WhatsApp's official glyph (speech bubble with handset), drawn in
 * currentColor so it follows the button's text colour.
 */
function WhatsAppLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/**
 * Floating "Chat with us on WhatsApp" button, bottom-right on every public
 * page (app/(site)/layout.tsx). wa.me opens the WhatsApp app on phones and
 * WhatsApp Web or the desktop app on computers, with a greeting filled in.
 * Renders nothing until a WhatsApp number is set in lib/company.ts.
 *
 * The green (#1DA851) is a slightly deeper WhatsApp green so the white logo
 * and the button stand out at 3:1 or more against the page (WCAG 1.4.11).
 */
export default function WhatsAppButton({ className }: { className?: string }) {
  if (!CONTACT.whatsapp) return null;

  return (
    <a
      href={whatsappLink(CONTACT.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      className={cn(
        "group fixed z-40 print:hidden",
        // Clear of the screen edge and of the iPhone home indicator.
        "right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6",
        "flex size-14 items-center justify-center rounded-full bg-[#1DA851] text-white",
        "shadow-[0_12px_28px_-10px_rgb(18_140_126/0.65)] ring-4 ring-white/70 dark:ring-white/10",
        "transition duration-200 ease-out hover:-translate-y-0.5 hover:scale-105 hover:bg-[#179446] hover:shadow-[0_16px_32px_-10px_rgb(18_140_126/0.75)]",
        "focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100",
        className
      )}
    >
      <WhatsAppLogo className="size-7" />

      {/* Tooltip for mouse and keyboard users; screen readers get the aria-label. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-sm font-medium text-white opacity-0 shadow-lg",
          "transition duration-200 ease-out motion-reduce:transition-none",
          "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
          // Touch screens have no hover: don't leave a tooltip stuck after a tap.
          "[@media(hover:none)]:hidden"
        )}
      >
        Chat with us on WhatsApp
        <span className="absolute left-full top-1/2 -translate-y-1/2 border-y-[6px] border-l-[6px] border-y-transparent border-l-ink" />
      </span>
    </a>
  );
}
