import "server-only";

import { cache } from "react";
import { ApiResponse, IUser } from "@/types/user";
import { authFetch } from "./auth.service";

// Full profile from the backend (GET /user/me). Returns null if the token is missing or invalid.
// cache() = if the layout and the page both call it in one request, the backend is called only once.
export const getProfile = cache(async (): Promise<IUser | null> => {
  try {
    const res = await authFetch("/user/me");
    if (!res.ok) return null;

    const result: ApiResponse<IUser> = await res.json();
    return result.data;
  } catch {
    return null;
  }
});
