import "server-only";

import { ApiResponse } from "@/types/user";
import { IBookingStats } from "@/types/booking";
import { authFetch } from "../auth/auth.service";

// GET /booking/stats: the backend counts only the logged-in user's own bookings
// (player: booked by me, owner: on my turfs, admin: all)
export const getBookingStats = async (): Promise<{ data: IBookingStats | null; error?: string }> => {
  try {
    const res = await authFetch("/booking/stats");
    const result: ApiResponse<IBookingStats> = await res.json();

    if (!res.ok || !result.success) {
      return { data: null, error: result.message || "Could not load booking stats" };
    }
    return { data: result.data };
  } catch {
    return { data: null, error: "Cannot reach the server. Please try again." };
  }
};
