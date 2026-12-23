import "server-only";

import { ApiResponse } from "@/types/user";
import { IOwnerInsights } from "@/types/report";
import { authFetch } from "../auth/auth.service";

// GET /report/owner-insights (backend: checkAuth(Role.TURF_OWNER), numbers only for the owner's own turfs)
export const getOwnerInsights = async (): Promise<{ data: IOwnerInsights | null; error?: string }> => {
  try {
    const res = await authFetch("/report/owner-insights");
    const result: ApiResponse<IOwnerInsights> = await res.json();

    if (!res.ok || !result.success) {
      return { data: null, error: result.message || "Could not load insights" };
    }
    return { data: result.data };
  } catch {
    return { data: null, error: "Cannot reach the server. Please try again." };
  }
};
