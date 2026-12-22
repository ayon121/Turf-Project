import "server-only";

import { ApiResponse } from "@/types/user";
import { ITurf } from "@/types/turf";
import { authFetch } from "../auth/auth.service";

// GET /turf/my-turfs: checkAuth(Role.TURF_OWNER) on the backend, only the owner's own turfs
export const getMyTurfs = async (): Promise<{ data: ITurf[]; error?: string }> => {
  try {
    const res = await authFetch("/turf/my-turfs");
    const result: ApiResponse<ITurf[]> = await res.json();

    if (!res.ok || !result.success) {
      return { data: [], error: result.message || "Could not load your turfs" };
    }
    return { data: result.data };
  } catch {
    return { data: [], error: "Cannot reach the server. Please try again." };
  }
};
