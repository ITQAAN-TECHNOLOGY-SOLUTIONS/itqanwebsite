import { Suspense } from "react";
import type { Metadata } from "next";

import type { MediaListResponse, Partner } from "@itqaan/shared";

import { deletePartnerAction, savePartnerAction } from "@/app/admin/(dashboard)/partners/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import PartnerManager from "@/components/admin/partners/PartnerManager";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Partners" };

export default function PartnersPage() {
  return (
    <AdminPage size="xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Partners</h1>
      <p className="mt-1.5 text-muted-foreground">
        Logos and names on the homepage marquee. Upload images in the media library or when you add a partner — files are stored in Supabase like other site images.
      </p>
      <Suspense fallback={<div aria-busy aria-label="Loading partners" className="mt-6 h-[28rem] animate-pulse rounded-2xl bg-muted" />}>
        <PartnersContent />
      </Suspense>
    </AdminPage>
  );
}

async function PartnersContent() {
  const user = await requireUser();
  const token = (await accessToken()) ?? undefined;
  const [partners, media] = await Promise.all([
    api<{ items: Partner[] }>("/admin/partners", { accessToken: token }),
    api<MediaListResponse>("/admin/media?purpose=CONTENT&pageSize=100", { accessToken: token }),
  ]);

  if (!partners.ok || !media.ok) {
    const message = !partners.ok ? partners.error.message : !media.ok ? media.error.message : "";
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {message}
      </p>
    );
  }

  return (
    <PartnerManager
      initial={partners.data.items}
      library={media.data.items}
      canDelete={user.role === "ADMIN"}
      save={savePartnerAction}
      remove={deletePartnerAction}
    />
  );
}