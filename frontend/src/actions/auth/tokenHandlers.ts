// server-only: these helpers run only on the Next.js server. Without "use server" they are NOT
// exposed as actions, so browser code can never call getCookie() and read the httpOnly token.
import "server-only";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { isProduction } from "@/lib/config";
import { ITokenUser } from "@/types/user";

const ONE_DAY = 24 * 60 * 60; // seconds

// Same lifetimes as the backend JWTs (Jwt_ACCESS_EXPIRES=1d, Jwt_REFRESH_EXPRIES=30d)
const MAX_AGE = {
  accesstoken: ONE_DAY,
  refreshtoken: 30 * ONE_DAY,
};

type TokenName = keyof typeof MAX_AGE;

// httpOnly: browser JavaScript can't read the token, so an XSS attack can't steal it.
// The cookie belongs to the Next.js domain, so the proxy and server actions can read it.
export const setCookie = async (name: TokenName, value: string) => {
  const cookieStore = await cookies();
  cookieStore.set(name, value, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE[name],
  });
};

export const getCookie = async (name: TokenName) => {
  const cookieStore = await cookies();
  return cookieStore.get(name)?.value;
};

export const deleteCookie = async (name: TokenName) => {
  const cookieStore = await cookies();
  cookieStore.delete(name);
};

// Reads who is logged in from the access token: { userId, email, role } or null.
// jwt.decode only READS the token, it does not check the signature (the frontend doesn't have the secret).
// That's fine for showing the right menu. The backend verifies the token on every API call.
// No expiry check here: proxy.ts already refreshes (or deletes) an expired token before any page renders.
export const getUserFromToken = async (): Promise<ITokenUser | null> => {
  const token = await getCookie("accesstoken");
  if (!token) return null;

  const decoded = jwt.decode(token) as ITokenUser | null;
  if (!decoded?.role) return null;

  return { userId: decoded.userId, email: decoded.email, role: decoded.role };
};
