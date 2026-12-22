import "server-only";

import { ApiResponse } from "@/types/user";
import { IBooking } from "@/types/booking";
import { PageMeta } from "@/types/turf";
import { authFetch } from "../auth/auth.service";

type BookingList = { data: IBooking[]; meta?: PageMeta; error?: string };

// Shared reader for the three booking lists. The backend decides what each role may see:
// /booking/my-bookings (player), /booking/owner-bookings (owner), /booking (admin)
export const getBookingList = async (path: string, query: Record<string, string>): Promise<BookingList> => {
  try {
    const res = await authFetch(`${path}?${new URLSearchParams(query).toString()}`);
    const result: ApiResponse<IBooking[]> = await res.json();

    if (!res.ok || !result.success) {
      return { data: [], error: result.message || "Could not load bookings" };
    }
    return { data: result.data, meta: result.meta };
  } catch {
    return { data: [], error: "Cannot reach the server. Please try again." };
  }
};

export const getMyBookings = (query: Record<string, string>) => getBookingList("/booking/my-bookings", query);
export const getOwnerBookings = (query: Record<string, string>) => getBookingList("/booking/owner-bookings", query);
export const getAllBookings = (query: Record<string, string>) => getBookingList("/booking", query);
