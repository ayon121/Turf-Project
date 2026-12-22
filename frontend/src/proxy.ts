import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { BACKEND_BASE_URL, isProduction } from "@/lib/config";
import { dashboardPath } from "@/lib/roles";
import { Role } from "@/types/user";

// proxy.ts (called "middleware" before Next.js 16) runs on the server BEFORE a page renders.
// We use it for 3 things:
//   1. refresh the access token when it has expired (using the refresh token)
//   2. private routes: /dashboard/* needs login -> otherwise /login?redirect=<page>
//   3. role routes: each role can only open its own dashboard
// This is an "optimistic" check for a fast redirect. The real security is checkAuth on the backend.

type TokenPayload = { role?: Role; exp?: number };

const readToken = (token?: string) => (token ? (jwt.decode(token) as TokenPayload | null) : null);

const isExpired = (payload: TokenPayload | null) =>
  !payload?.exp || payload.exp * 1000 < Date.now() + 10_000; // 10s early, so it doesn't expire mid-request

// dashboard folder -> the only role allowed inside it
const roleOfDashboard: Record<string, Role> = {
  "/dashboard/user": "USER",
  "/dashboard/owner": "TURF_OWNER",
  "/dashboard/admin": "ADMIN",
};

const getNewAccessToken = async (refreshToken: string): Promise<string | null> => {
  try {
    // the backend reads the refresh token from a cookie named "refreshtoken"
    const res = await fetch(`${BACKEND_BASE_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { Cookie: `refreshtoken=${refreshToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const result = await res.json();
    return result.data?.accesstoken ?? null;
  } catch {
    return null;
  }
};

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  let accessToken = request.cookies.get("accesstoken")?.value;
  const refreshToken = request.cookies.get("refreshtoken")?.value;

  // 1. access token missing or expired, but we still have a refresh token -> get a new one
  let refreshedToken: string | null = null;
  let refreshFailed = false;
  if (isExpired(readToken(accessToken)) && refreshToken) {
    refreshedToken = await getNewAccessToken(refreshToken);
    if (refreshedToken) {
      accessToken = refreshedToken;
      request.cookies.set("accesstoken", refreshedToken); // so this same page render sees it
    } else {
      refreshFailed = true; // refresh token expired, or the user was blocked
      accessToken = undefined;
    }
  }

  const payload = readToken(accessToken);
  const role = payload && !isExpired(payload) ? payload.role : undefined;

  // Decide where the request goes
  let response: NextResponse;
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const requiredRole = Object.entries(roleOfDashboard).find(([path]) => pathname.startsWith(path))?.[1];

  if (isAuthPage && role) {
    // already logged in -> no need to see login/register
    response = NextResponse.redirect(new URL(dashboardPath[role], request.url));
  } else if (isDashboard && !role) {
    // 2. not logged in -> login page, and remember where the user wanted to go
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);
    response = NextResponse.redirect(loginUrl);
  } else if (role && (pathname === "/dashboard" || (requiredRole && requiredRole !== role))) {
    // 3. /dashboard or another role's dashboard -> your own dashboard
    response = NextResponse.redirect(new URL(dashboardPath[role], request.url));
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  // save the new access token in the browser, or clean up dead tokens
  if (refreshedToken) {
    response.cookies.set("accesstoken", refreshedToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });
  } else if (refreshFailed) {
    response.cookies.delete("accesstoken");
    response.cookies.delete("refreshtoken");
  }

  return response;
}

export const config = {
  // every page, but not Next.js internals or files like favicon.ico / images
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
