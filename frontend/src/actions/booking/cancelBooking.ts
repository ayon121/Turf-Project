"use server";

import { revalidatePath } from "next/cache";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Player cancels own booking. The backend checks it is theirs and the slot has not started.
export const cancelBooking = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const bookingId = String(formData.get("bookingId") ?? "");
  if (!bookingId) {
    return { success: false, message: "Booking id is missing" };
  }

  try {
    const res = await authFetch(`/booking/${encodeURIComponent(bookingId)}/cancel`, { method: "PATCH" });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not cancel booking" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/user", "layout");
  return { success: true, message: "Booking cancelled" };
};
