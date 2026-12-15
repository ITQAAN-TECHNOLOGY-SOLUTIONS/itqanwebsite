"use client";

import type { AdminOverviewStats } from "@itqaan/shared";

import { cn } from "@/lib/utils";

/**
 * Colours come from Brand identity (theme-aware tokens, so they also work in
 * dark mode): Primary for live content, Secondary for drafts, grey for archived.
 */
type Segment = { label: string; value: number; dot: "primary" | "secondary" | "muted" };

const STOP: Record<Segment["dot"], string> = {
  primary: "var(--primary)",
  secondary: "var(--secondary)",
  muted: "color-mix(in oklab, var(--muted-foreground) 55%, transparent)",
};

function DonutChart({ segments, total }: { segments: Segment[]; total: number }) {
  const sum = segments.reduce((n, s) => n + s.value, 0) || 1;
  // Each segment starts where the previous ones end (running total, no mutation during render).
  const gradient = segments
    .map((s, i) => {
      const before = segments.slice(0, i).reduce((n, x) => n + x.value, 0);
      return `${STOP[s.dot]} ${(before / sum) * 100}% ${((before + s.value) / sum) * 100}%`;
    })
    .join(", ");

  return (
    <div className="relative mx-auto size-36 sm:size-40">
      <div
        className="size-full rounded-full shadow-inner ring-1 ring-border/60"
        style={{ background: `conic-gradient(${gradient})` }}
        role="img"
        aria-label={`Total ${total}`}
      />
      <div className="absolute inset-[18%] flex flex-col items-center justify-center rounded-full bg-card text-center shadow-sm ring-1 ring-border/80">
        <span className="text-2xl font-bold tabular-nums tracking-tight">{total}</span>
        <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">Total</span>
      </div>
    </div>
  );
}

function BarRow({ label, value, max, tone }: { label: string; value: number; max: number; tone: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted/80">
        <div className={cn("h-full rounded-full transition-all duration-700 ease-out", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function BarCard({ title, rows, max }: { title: string; rows: { label: string; value: number; tone: string }[]; max: number }) {
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="mt-4 space-y-4">
        {rows.map((row) => (
          <BarRow key={row.label} label={row.label} value={row.value} max={max} tone={row.tone} />
        ))}
      </div>
    </div>
  );
}

const DOT: Record<Segment["dot"], string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  muted: "bg-muted-foreground/50",
};

/** Overview charts driven by /api/admin/overview/stats. */
export default function OverviewCharts({ stats }: { stats: AdminOverviewStats }) {
  const productSegments: Segment[] = [
    { label: "Published", value: stats.products.published, dot: "primary" },
    { label: "Draft", value: stats.products.draft, dot: "secondary" },
    { label: "Archived", value: stats.products.archived, dot: "muted" },
  ];
  const moduleMax = Math.max(stats.modules.total, 1);
  const productMax = Math.max(stats.products.total, 1);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-2xl bg-gradient-to-br from-primary/8 via-card to-card p-5 ring-1 ring-border lg:col-span-1">
        <h3 className="text-sm font-semibold">Products</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">By publish status</p>
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
          <DonutChart segments={productSegments} total={stats.products.total} />
          <ul className="space-y-2 text-sm">
            {productSegments.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                <span className={cn("size-2.5 shrink-0 rounded-full", DOT[s.dot])} aria-hidden />
                <span className="text-muted-foreground">{s.label}</span>
                <span className="ml-auto font-semibold tabular-nums">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <BarCard
        title="Product modules"
        max={moduleMax}
        rows={[
          { label: "Published", value: stats.modules.published, tone: "bg-primary" },
          { label: "Draft", value: stats.modules.draft, tone: "bg-secondary" },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Media library</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-primary">{stats.media.total}</p>
          <p className="mt-1 text-sm text-muted-foreground">Images uploaded</p>
        </div>
        <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categories</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-secondary-ink">{stats.categories.total}</p>
          <p className="mt-1 text-sm text-muted-foreground">Product groups</p>
        </div>
      </div>

      <div className="lg:col-span-3">
        <BarCard
          title="Publishing pipeline"
          max={productMax}
          rows={[
            { label: "Products live", value: stats.products.published, tone: "bg-primary" },
            { label: "Products in draft", value: stats.products.draft, tone: "bg-secondary" },
            { label: "Modules live", value: stats.modules.published, tone: "bg-primary/55" },
          ]}
        />
      </div>
    </div>
  );
}