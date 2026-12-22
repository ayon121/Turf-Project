import "server-only";

import { ApiResponse } from "@/types/user";
import { authFetch } from "../auth/auth.service";

export interface UserStats {
  total: number;
  players: number;
  owners: number;
  admins: number;
  blocked: number;
}

// GET /user/stats is protected by checkAuth(Role.ADMIN) on the backend
export const getUserStats = async (): Promise<{ data: UserStats | null; error?: string }> => {
  try {
    const res = await authFetch("/user/stats");
    const result: ApiResponse<UserStats> = await res.json();

    if (!res.ok || !result.success) {
      return { data: null, error: result.message || "Could not load stats" };
    }
    return { data: result.data };
  } catch {
    return { data: null, error: "Cannot reach the server. Please try again." };
  }
};
