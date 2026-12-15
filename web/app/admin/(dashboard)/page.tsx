import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import type { AdminOverviewStats } from "@itqaan/shared";

import { logoutEverywhereAction } from "@/app/admin/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import OverviewCharts from "@/components/admin/OverviewCharts";
import { api } from "@/lib/admin/api";
import { navForRole } from "@/lib/admin/nav";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Overview" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

const EMPTY_STATS: AdminOverviewStats = {
  products: { total: 0, published: 0, draft: 0, archived: 0 },
  modules: { total: 0, published: 0, draft: 0 },
  media: { total: 0 },
  categories: { total: 0 },
};

export default async function OverviewPage() {
  const user = await requireUser();
  const token = await accessToken();
  const statsResult = token ? await api<AdminOverviewStats>("/admin/overview/stats", { accessToken: token }) : null;
  const stats = statsResult?.ok ? statsResult.data : EMPTY_STATS;

  const modules = navForRole(user.role).flatMap((group) => group.items.filter((item) => item.href !== "/admin"));

  return (
    <AdminPage>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome, {user.name.split(" ")[0]}</h1>
      <p className="mt-1.5 text-muted-foreground">
        Signed in as {user.email} · {user.role === "ADMIN" ? "Administrator" : "Editor"}
      </p>

      <section aria-labelledby="stats-heading" className="mt-8">
        <h2 id="stats-heading" className="text-lg font-semibold">
          At a glance
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Live counts from your content library.</p>
        <div className="mt-4">
          <OverviewCharts stats={stats} />
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="mt-10">
        <h2 id="modules-heading" className="text-lg font-semibold">
          Content management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Jump to any section of the dashboard.</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {modules.map(({ label, href, description, icon: Icon }) => {
            const body = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              </>
            );
            return (
              <li key={label}>
                <Link
                  href={href}
                  className="block h-full rounded-2xl bg-card p-5 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md hover:ring-primary/40 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {body}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="security-heading" className="mt-10 rounded-2xl bg-card p-6 ring-1 ring-border">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <div>
              <h2 id="security-heading" className="font-semibold">
                Account security
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {user.lastLoginAt ? `Last sign-in: ${dateFormat.format(new Date(user.lastLoginAt))}.` : "First sign-in."} Update your email or
                password in{" "}
                <Link href="/admin/profile" className="font-medium text-primary hover:underline">
                  your profile
                </Link>
                .
              </p>
            </div>
          </div>
          <form action={logoutEverywhereAction}>
            <button
              type="submit"
              className="h-10 rounded-xl px-4 text-sm font-semibold text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Sign out of all devices
            </button>
          </form>
        </div>
      </section>
    </AdminPage>
  );
}