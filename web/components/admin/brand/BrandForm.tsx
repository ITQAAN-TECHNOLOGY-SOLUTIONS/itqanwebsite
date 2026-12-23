"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CircleAlert, CircleCheck, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";

import {
  BRAND_COLOR_DEFAULTS,
  HEX_COLOR_PATTERN,
  brandForegrounds,
  checkBrandContrast,
  type BrandColorKey,
  type BrandColors,
  type BrandLogoImage,
  type BrandSettings,
  type MediaItem,
} from "@itqaan/shared";

import { saveBrandAction } from "@/app/admin/(dashboard)/brand/actions";
import { dateTimeFormat } from "@/components/admin/media/format";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

import BrandPreview from "./BrandPreview";
import LogoField, { isFaviconShape } from "./LogoField";

const COLOR_FIELDS: { key: BrandColorKey; label: string; hint: string }[] = [
  { key: "primary", label: "Primary", hint: "Buttons, links, the logo wordmark and focus rings" },
  { key: "secondary", label: "Secondary", hint: "Highlights, badges and the Contact button" },
  { key: "accent", label: "Accent", hint: "Dark panels, the footer band and active menu items" },
];

const toLogo = (m: MediaItem): BrandLogoImage => ({ id: m.id, url: m.url, width: m.width, height: m.height, altText: m.altText });

/**
 * Brand Identity Settings: colour pickers with hex fields, accessibility
 * checks, logo and favicon choice from the media library and a live light/dark preview.
 * Nothing changes on the website until "Save changes".
 */
export default function BrandForm({ initial, logos }: { initial: BrandSettings; logos: MediaItem[] }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [colors, setColors] = useState<BrandColors>(initial.colors);
  const [hexDrafts, setHexDrafts] = useState<BrandColors>(initial.colors);
  const [logo, setLogo] = useState<BrandLogoImage | null>(initial.logo);
  const [logoDark, setLogoDark] = useState<BrandLogoImage | null>(initial.logoDark);
  const [favicon, setFavicon] = useState<BrandLogoImage | null>(initial.favicon);
  const [library, setLibrary] = useState<BrandLogoImage[]>(logos.map(toLogo));
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const checks = checkBrandContrast(colors);
  const dirty =
    COLOR_FIELDS.some(({ key }) => colors[key] !== saved.colors[key]) ||
    (logo?.id ?? null) !== (saved.logo?.id ?? null) ||
    (logoDark?.id ?? null) !== (saved.logoDark?.id ?? null) ||
    (favicon?.id ?? null) !== (saved.favicon?.id ?? null);
  const isDefault = COLOR_FIELDS.every(({ key }) => colors[key] === BRAND_COLOR_DEFAULTS[key]);

  function setColor(key: BrandColorKey, value: string) {
    const upper = value.toUpperCase();
    setHexDrafts((d) => ({ ...d, [key]: upper }));
    if (HEX_COLOR_PATTERN.test(upper)) setColors((c) => ({ ...c, [key]: upper }));
    setMessage(null);
  }

  function save() {
    startTransition(async () => {
      const result = await saveBrandAction({
        colors,
        logoId: logo?.id ?? null,
        logoDarkId: logoDark?.id ?? null,
        faviconId: favicon?.id ?? null,
      });
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setSaved(result.data);
      setColors(result.data.colors);
      setHexDrafts(result.data.colors);
      // An outdated API can ignore fields it doesn't know and still answer OK.
      const ignored = [
        (logo?.id ?? null) !== (result.data.logo?.id ?? null) && "logo",
        (logoDark?.id ?? null) !== (result.data.logoDark?.id ?? null) && "dark logo",
        (favicon?.id ?? null) !== (result.data.favicon?.id ?? null) && "favicon",
      ].filter(Boolean);
      if (ignored.length) {
        setMessage({
          kind: "error",
          text: `The server did not save the ${ignored.join(" and ")}. The API may be out of date: rebuild it with "npm run build" and restart it.`,
        });
        return;
      }
      setMessage({ kind: "ok", text: "Saved. The website and dashboard now use these settings." });
      router.refresh();
    });
  }

  function discard() {
    setColors(saved.colors);
    setHexDrafts(saved.colors);
    setLogo(saved.logo);
    setLogoDark(saved.logoDark);
    setFavicon(saved.favicon);
    setMessage(null);
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
      <div className="space-y-6">
        {/* Colours */}
        <section aria-labelledby="colours-heading" className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="colours-heading" className="font-semibold">
              Colours
            </h2>
            <button
              type="button"
              onClick={() => {
                setColors({ ...BRAND_COLOR_DEFAULTS });
                setHexDrafts({ ...BRAND_COLOR_DEFAULTS });
                setMessage(null);
              }}
              disabled={isDefault}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium ring-1 ring-border transition hover:bg-muted disabled:opacity-50"
            >
              <RotateCcw aria-hidden className="size-4" />
              Reset to ITQAAN defaults
            </button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {COLOR_FIELDS.map(({ key, label, hint }) => {
              const draft = hexDrafts[key];
              const invalid = !HEX_COLOR_PATTERN.test(draft);
              return (
                <div key={key}>
                  <label htmlFor={`hex-${key}`} className="text-sm font-semibold">
                    {label}
                  </label>
                  <p id={`hint-${key}`} className="mt-0.5 min-h-10 text-xs text-muted-foreground">
                    {hint}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="color"
                      value={colors[key].toLowerCase()}
                      onChange={(e) => setColor(key, e.target.value)}
                      aria-label={`${label} colour picker`}
                      className="h-11 w-14 shrink-0 cursor-pointer rounded-xl bg-transparent ring-1 ring-border [&::-webkit-color-swatch-wrapper]:p-1 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0"
                    />
                    <input
                      id={`hex-${key}`}
                      value={draft}
                      onChange={(e) => setColor(key, e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`)}
                      onBlur={() => invalid && setHexDrafts((d) => ({ ...d, [key]: colors[key] }))}
                      maxLength={7}
                      spellCheck={false}
                      autoComplete="off"
                      aria-describedby={`hint-${key}`}
                      aria-invalid={invalid}
                      className={cn(
                        "h-11 w-full min-w-0 rounded-xl bg-background px-3 font-mono text-sm uppercase ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring",
                        invalid && "ring-destructive"
                      )}
                    />
                  </div>
                  {invalid && <p className="mt-1 text-xs text-destructive">Use 6 hex digits, e.g. #425AA8</p>}
                </div>
              );
            })}
          </div>

          <h3 className="mt-6 text-sm font-semibold">Readability checks</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {checks.map((c) => (
              <li key={c.key} className="flex items-start gap-2.5 rounded-xl bg-muted/50 px-3 py-2.5 text-sm">
                {c.level === "ok" ? (
                  <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
                ) : c.level === "large" ? (
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
                ) : (
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
                )}
                <span>
                  <span className="font-medium">{c.label}</span>{" "}
                  <span className="whitespace-nowrap text-muted-foreground">{c.ratio.toFixed(1)}:1</span>
                  <span className="block text-xs text-muted-foreground">{c.advice}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Logos */}
        <section aria-labelledby="logo-heading" className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
          <h2 id="logo-heading" className="font-semibold">
            Logo
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown in the website header and footer and in this dashboard. Without one, the drawn ITQAAN logo is used in the Primary colour.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <LogoField
              label="Logo"
              hint="For light backgrounds"
              value={logo}
              onChange={(l) => (setLogo(l), setMessage(null))}
              library={library}
              onUploaded={(l) => setLibrary((all) => [l, ...all])}
              tone="light"
            />
            <LogoField
              label="Logo for dark backgrounds"
              hint="Optional: used in dark mode. Falls back to the main logo."
              value={logoDark}
              onChange={(l) => (setLogoDark(l), setMessage(null))}
              library={library}
              onUploaded={(l) => setLibrary((all) => [l, ...all])}
              tone="dark"
            />
          </div>
        </section>

        {/* Favicon */}
        <section aria-labelledby="favicon-heading" className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
          <h2 id="favicon-heading" className="font-semibold">
            Favicon
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The small icon in browser tabs, bookmarks and phone home screens. Without one, the “I” mark is drawn in the Primary colour.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:items-start">
            <LogoField
              kind="favicon"
              label="Favicon"
              hint="Square PNG or WebP, 512×512 is ideal"
              value={favicon}
              onChange={(f) => (setFavicon(f), setMessage(null))}
              library={library.filter(isFaviconShape)}
              onUploaded={(l) => setLibrary((all) => [l, ...all])}
              tone="light"
            />
            <div>
              <p className="text-sm font-semibold">In a browser tab</p>
              <p className="mt-0.5 text-xs text-muted-foreground">How it looks at 16 px</p>
              <div className="mt-3 rounded-2xl bg-muted p-3 pb-0 ring-1 ring-border">
                <div className="flex max-w-60 items-center gap-2 rounded-t-xl bg-card px-3 py-2.5 shadow-sm">
                  {favicon ? (
                    <Image src={favicon.url} alt="" width={16} height={16} unoptimized className="size-4 shrink-0 object-contain" />
                  ) : (
                    <span
                      aria-hidden
                      className="flex size-4 shrink-0 items-center justify-center rounded-[4px]"
                      style={{ backgroundColor: colors.primary }}
                    >
                      <span className="h-2 w-0.5 rounded-[1px]" style={{ backgroundColor: brandForegrounds(colors).primary }} />
                    </span>
                  )}
                  <span className="truncate text-xs">{BRAND.fullName}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Preview + save */}
      <aside aria-labelledby="preview-heading" className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
          <h2 id="preview-heading" className="font-semibold">
            Live preview
          </h2>
          <div className="mt-4 space-y-4">
            <BrandPreview mode="light" colors={colors} logo={logo} logoDark={logoDark} />
            <BrandPreview mode="dark" colors={colors} logo={logo} logoDark={logoDark} />
          </div>
        </div>

        <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={cn("mb-3 text-sm font-medium", message.kind === "error" ? "text-destructive" : "text-success")}
            >
              {message.text}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              disabled={!dirty || pending}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Save changes
            </button>
            <button
              type="button"
              onClick={discard}
              disabled={!dirty || pending}
              className="h-11 rounded-xl px-4 text-sm font-medium ring-1 ring-border transition hover:bg-muted disabled:opacity-50"
            >
              Discard
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {dirty ? "You have unsaved changes. " : ""}
            {saved.updatedAt
              ? `Last saved ${dateTimeFormat.format(new Date(saved.updatedAt))}${saved.updatedBy ? ` by ${saved.updatedBy.name}` : ""}.`
              : "Using the ITQAAN defaults (never changed)."}
          </p>
        </div>
      </aside>
    </div>
  );
}
