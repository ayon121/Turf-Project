import "server-only";

import { BACKEND_BASE_URL } from "@/lib/config";
import { ApiResponse } from "@/types/user";
import { ISlotDay } from "@/types/booking";

// Public: free / booked / past hours of a turf on one day.
// No date -> the backend uses today (Bangladesh time), so the frontend needs no clock.
export const getSlots = async (turfId: string, date?: string): Promise<{ data: ISlotDay | null; error?: string }> => {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/booking/slots/${encodeURIComponent(turfId)}${query}`, { cache: "no-store" });
    const result: ApiResponse<ISlotDay> = await res.json();

    if (!res.ok || !result.success) {
      return { data: null, error: result.message || "Could not load the time slots" };
    }
    return { data: result.data };
  } catch {
    return { data: null, error: "Cannot reach the server. Please try again." };
  }
};
