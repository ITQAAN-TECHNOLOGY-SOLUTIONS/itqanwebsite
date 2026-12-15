import { NextResponse, type NextRequest } from "next/server";

import type { AuthSession } from "@itqaan/shared";

import {
  ACCESS_COOKIE,
  ADMIN_PATH,
  LOGIN_PATH,
  REFRESH_COOKIE,
  apiBaseUrl,
  sessionCookieOptions,
  tokenExpiresSoon,
} from "@/lib/admin/config";

/**
 * Admin session upkeep (runs only for /admin/*).
 *
 * This is the "optimistic check" layer described in the Next.js authentication
 * guide: it keeps the short-lived access token fresh and sends visitors without
 * a session to the sign-in page. Real authorization happens in the API (every
 * request is verified there) and in resolveSession() on the server.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const hasFreshAccess = !!access && !tokenExpiresSoon(access);

  if (pathname === LOGIN_PATH) {
    return hasFreshAccess ? NextResponse.redirect(new URL(ADMIN_PATH, request.url)) : NextResponse.next();
  }
  if (hasFreshAccess) return NextResponse.next();

  if (refresh) {
    const session = await refreshSession(refresh, request);
    if (session) {
      // Make the new tokens visible to this same request's server rendering…
      request.cookies.set(ACCESS_COOKIE, session.accessToken);
      request.cookies.set(REFRESH_COOKIE, session.refreshToken);
      const response = NextResponse.next({ request: { headers: request.headers } });
      // …and store them in the browser for the next requests.
      response.cookies.set(ACCESS_COOKIE, session.accessToken, sessionCookieOptions(new Date(session.accessTokenExpiresAt)));
      response.cookies.set(REFRESH_COOKIE, session.refreshToken, sessionCookieOptions(new Date(session.refreshTokenExpiresAt)));
      return response;
    }
  }

  const login = new URL(LOGIN_PATH, request.url);
  if (pathname !== ADMIN_PATH) login.searchParams.set("next", pathname + search);
  const response = NextResponse.redirect(login);
  response.cookies.delete({ name: ACCESS_COOKIE, path: ADMIN_PATH });
  response.cookies.delete({ name: REFRESH_COOKIE, path: ADMIN_PATH });
  return response;
}

async function refreshSession(refreshToken: string, request: NextRequest): Promise<AuthSession | null> {
  try {
    const res = await fetch(`${apiBaseUrl()}/api/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(request.headers.get("user-agent") ? { "User-Agent": request.headers.get("user-agent")! } : {}),
        ...(request.headers.get("x-forwarded-for") ? { "X-Forwarded-For": request.headers.get("x-forwarded-for")! } : {}),
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as AuthSession) : null;
  } catch {
    return null;
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
