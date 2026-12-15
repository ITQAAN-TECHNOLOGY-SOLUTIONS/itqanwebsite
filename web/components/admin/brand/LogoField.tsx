"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { Check, ImagePlus, LoaderCircle, X } from "lucide-react";

import { MEDIA_RULES, type BrandLogoImage } from "@itqaan/shared";

import { uploadMediaAction } from "@/app/admin/(dashboard)/media/actions";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/webp";

/** Wording for each kind of slot. */
const TEXT = {
  logo: { drawn: "Drawn ITQAAN logo", choose: "Choose logo", reset: "Use drawn logo", upload: "Upload a new logo", empty: "No logos uploaded yet.", tip: "A transparent background works best.", alt: "logo" },
  favicon: { drawn: "Drawn “I” mark", choose: "Choose icon", reset: "Use drawn mark", upload: "Upload a new icon", empty: "No square logos uploaded yet.", tip: "Use a square image, at least 48×48 (512×512 is ideal).", alt: "icon" },
} as const;

/** Favicons must be (nearly) square and at least 48 px, as the API requires. */
export const isFaviconShape = ({ width, height }: { width: number; height: number }) =>
  Math.min(width, height) >= 48 && Math.max(width, height) <= Math.min(width, height) * 1.1;

/**
 * One logo slot: shows the chosen logo on a matching background, and lets the
 * administrator pick another logo from the media library, upload a new one,
 * or go back to the drawn ITQAAN logo.
 */
export default function LogoField({
  label,
  hint,
  value,
  onChange,
  library,
  onUploaded,
  tone,
  kind = "logo",
}: {
  label: string;
  hint: string;
  value: BrandLogoImage | null;
  onChange: (logo: BrandLogoImage | null) => void;
  library: BrandLogoImage[];
  onUploaded: (logo: BrandLogoImage) => void;
  tone: "light" | "dark";
  /** "favicon": square icon wording and checks. */
  kind?: "logo" | "favicon";
}) {
  const text = TEXT[kind];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();

  function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!ACCEPT.split(",").includes(file.type) || file.size > MEDIA_RULES.LOGO.maxBytes) {
      setError(`Use ${MEDIA_RULES.LOGO.label}. ${text.tip}`);
      return;
    }
    startUpload(async () => {
      const form = new FormData();
      form.set("file", file);
      form.set("purpose", "LOGO");
      form.set("altText", `${BRAND.fullName} ${text.alt}`);
      const result = await uploadMediaAction(form);
      if (!result.ok) return setError(result.error);
      const logo = { id: result.data.id, url: result.data.url, width: result.data.width, height: result.data.height, altText: result.data.altText };
      onUploaded(logo);
      if (kind === "favicon" && !isFaviconShape(logo)) return setError(`Uploaded, but it is ${logo.width}×${logo.height}. ${text.tip}`);
      onChange(logo);
      dialogRef.current?.close();
    });
  }

  const surface = tone === "dark" ? "theme-dark bg-accent" : "theme-light bg-white";

  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>

      <div className={cn("mt-3 flex h-28 items-center justify-center rounded-2xl p-4 ring-1 ring-border", surface)}>
        {value ? (
          <Image src={value.url} alt="" width={value.width} height={value.height} unoptimized className="max-h-full w-auto max-w-full object-contain" />
        ) : (
          <span className={cn("text-sm", tone === "dark" ? "text-white/70" : "text-ink/60")}>{text.drawn}</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border transition hover:bg-muted"
        >
          {value ? "Change" : text.choose}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted">
            {text.reset}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`Choose: ${label}`}
        className="m-auto w-[min(40rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-[1.5rem] bg-card p-0 text-foreground shadow-2xl ring-1 ring-border backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <h3 className="font-semibold">{label}</h3>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-xl transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="p-5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border px-4 py-5 text-sm font-medium transition hover:border-primary hover:bg-primary/5 disabled:opacity-60"
          >
            {uploading ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <ImagePlus aria-hidden className="size-5 text-primary" />}
            {uploading ? "Uploading…" : text.upload}
            <span className="text-xs font-normal text-muted-foreground">({MEDIA_RULES.LOGO.label})</span>
          </button>
          <input ref={fileRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => (upload(e.target.files?.[0]), (e.target.value = ""))} />
          {error && (
            <p role="alert" className="mt-2 text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <p className="mt-5 text-sm font-semibold">From the media library</p>
          {kind === "favicon" && <p className="mt-2 text-xs text-muted-foreground">{text.tip}</p>}
          {library.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">{text.empty}</p>
          ) : (
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {library.map((l) => {
                const selected = l.id === value?.id;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => (onChange(l), dialogRef.current?.close())}
                      className={cn(
                        "relative flex h-24 w-full items-center justify-center rounded-xl p-3 ring-1 transition focus-visible:outline-2 focus-visible:outline-ring",
                        surface,
                        selected ? "ring-2 ring-primary" : "ring-border hover:ring-primary/50"
                      )}
                    >
                      <Image src={l.url} alt={l.altText || "Logo"} width={l.width} height={l.height} unoptimized className="max-h-full w-auto max-w-full object-contain" />
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check aria-hidden className="size-3.5" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </dialog>
    </div>
  );
}
