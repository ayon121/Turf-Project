// server-only: these helpers run only on the Next.js server. Without "use server" they are NOT
// exposed as actions, so browser code can never call getCookie() and read the httpOnly token.
import "server-only";

import { BACKEND_BASE_URL } from "@/lib/config";
import { ApiResponse, IUser } from "@/types/user";
import { getCookie, setCookie } from "./tokenHandlers";

type LoginResult =
  | { success: true; user: IUser }
  | { success: false; message: string };

// Shared by loginUser and registerUser:
// asks the backend to log in, then stores both tokens in our own httpOnly cookies.
export const loginAndSaveTokens = async (email: string, password: string): Promise<LoginResult> => {
  const res = await fetch(`${BACKEND_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  const result: ApiResponse<{ accesstoken: string; refreshtoken: string; user: IUser }> = await res.json();

  if (!res.ok || !result.success) {
    return { success: false, message: result.message || "Login failed" };
  }

  const { accesstoken, refreshtoken, user } = result.data;
  if (!accesstoken || !refreshtoken) {
    return { success: false, message: "Token missing from server response" };
  }

  await setCookie("accesstoken", accesstoken);
  await setCookie("refreshtoken", refreshtoken);

  return { success: true, user };
};

// Google login, last step: swap the one-time code from the backend for the tokens
// (server-to-server, so the tokens never appear in the browser URL), then store them.
export const exchangeGoogleCodeAndSaveTokens = async (code: string): Promise<LoginResult> => {
  const res = await fetch(`${BACKEND_BASE_URL}/auth/google/exchange`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
    cache: "no-store",
  });

  const result: ApiResponse<{ accesstoken: string; refreshtoken: string; user: IUser }> = await res.json();

  if (!res.ok || !result.success) {
    return { success: false, message: result.message || "Google login failed" };
  }

  await setCookie("accesstoken", result.data.accesstoken);
  await setCookie("refreshtoken", result.data.refreshtoken);

  return { success: true, user: result.data.user };
};

// fetch() to a private backend API with our access token in the Authorization header.
// The backend's checkAuth middleware reads "Bearer <token>" and checks the role.
export const authFetch = async (path: string, init: RequestInit = {}) => {
  const token = await getCookie("accesstoken");

  return fetch(`${BACKEND_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init.headers,
    },
    cache: "no-store",
  });
};
