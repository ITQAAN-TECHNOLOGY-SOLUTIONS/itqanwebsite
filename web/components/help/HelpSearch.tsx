"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Search } from "lucide-react";

import type { SearchEntry } from "@/lib/help";

/**
 * Instant search across all help articles (titles, summaries and body text).
 * Results appear in a list under the box; works with mouse and keyboard.
 */
export default function HelpSearch({ index }: { index: SearchEntry[] }) {
  const [query, setQuery] = useState("");
  const listId = useId();

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return index
      .map((entry) => {
        const title = entry.title.toLowerCase();
        const rest = `${entry.summary} ${entry.collection} ${entry.text}`.toLowerCase();
        if (!words.every((w) => title.includes(w) || rest.includes(w))) return null;
        // Title matches rank first.
        const score = words.reduce((s, w) => s + (title.includes(w) ? 3 : 1), 0);
        return { entry, score };
      })
      .filter((r): r is { entry: SearchEntry; score: number } => r !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [query, index]);

  const showList = query.trim().length > 0;

  return (
    <div className="relative mx-auto w-full max-w-2xl text-left">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search help articles
      </label>
      <div className="flex items-center gap-3 rounded-2xl bg-card px-5 py-4 shadow-[0_20px_50px_-25px_color-mix(in_oklab,var(--ink)_35%,transparent)] ring-1 ring-foreground/10 focus-within:ring-2 focus-within:ring-primary">
        <Search aria-hidden className="size-5 shrink-0 text-foreground/45" />
        <input
          id={`${listId}-input`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help articles…"
          autoComplete="off"
          aria-controls={listId}
          className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-foreground/40 sm:text-lg"
        />
      </div>

      {showList && (
        <div
          id={listId}
          role="region"
          aria-live="polite"
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-card shadow-[0_30px_60px_-25px_color-mix(in_oklab,var(--ink)_40%,transparent)] ring-1 ring-foreground/10"
        >
          {results.length === 0 ? (
            <p className="px-5 py-5 text-sm text-foreground/65">
              No articles match &ldquo;{query}&rdquo;.{" "}
              <Link href="/contact" className="font-semibold text-primary hover:underline">
                Ask our support team
              </Link>
            </p>
          ) : (
            <ul className="max-h-[22rem] overflow-y-auto p-2">
              {results.map(({ entry }) => (
                <li key={entry.slug}>
                  <Link
                    href={`/help-center/${entry.slug}`}
                    className="flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-muted focus-visible:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <FileText aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>
                      <span className="block font-medium text-foreground">{entry.title}</span>
                      <span className="mt-0.5 block text-sm text-foreground/55">
                        {entry.collection} · {entry.summary}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
