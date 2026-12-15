import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import type { AuthSession, AuthUser } from "@itqaan/shared";

import { api } from "./api";
import { ACCESS_COOKIE, LOGIN_PATH, REFRESH_COOKIE, sessionCookieOptions } from "./config";

/** The visitor's IP and browser, to forward to the API. */
export async function clientDetails() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

/** Stores a new session in httpOnly cookies (Server Actions only). */
export async function storeSession(session: AuthSession) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, session.accessToken, sessionCookieOptions(new Date(session.accessTokenExpiresAt)));
  jar.set(REFRESH_COOKIE, session.refreshToken, sessionCookieOptions(new Date(session.refreshTokenExpiresAt)));
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete({ name: ACCESS_COOKIE, path: "/admin" });
  jar.delete({ name: REFRESH_COOKIE, path: "/admin" });
}

export async function accessToken() {
  return (await cookies()).get(ACCESS_COOKIE)?.value ?? null;
}

export type SessionState =
  | { kind: "user"; user: AuthUser }
  | { kind: "sign-in" }
  | { kind: "api-down" };

/**
 * Resolves the dashboard session once per request. Distinguishes "not signed
 * in" from "API offline" so a stopped API does not look like a bad password.
 */
export const resolveSession = cache(async (): Promise<SessionState> => {
  const token = await accessToken();
  if (!token) return { kind: "sign-in" };
  const result = await api<{ user: AuthUser }>("/auth/me", { accessToken: token });
  if (result.ok) return { kind: "user", user: result.data.user };
  if (result.error.code === "api_unreachable") return { kind: "api-down" };
  return { kind: "sign-in" };
});

/** Use in dashboard pages: the user, a sign-in redirect, or an API-offline error. */
export async function requireUser(): Promise<AuthUser> {
  const session = await resolveSession();
  if (session.kind === "user") return session.user;
  if (session.kind === "api-down") {
    throw new Error("ITQAAN_API_UNREACHABLE");
  }
  redirect(LOGIN_PATH);
}
