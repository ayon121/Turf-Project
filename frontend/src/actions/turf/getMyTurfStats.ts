import "server-only";

import { ApiResponse } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Owner overview numbers. Booking numbers get added with the Booking module.
export const getMyTurfStats = async (): Promise<{ data: { total: number } | null; error?: string }> => {
  try {
    const res = await authFetch("/turf/my-stats");
    const result: ApiResponse<{ total: number }> = await res.json();

    if (!res.ok || !result.success) {
      return { data: null, error: result.message || "Could not load stats" };
    }
    return { data: result.data };
  } catch {
    return { data: null, error: "Cannot reach the server. Please try again." };
  }
};
