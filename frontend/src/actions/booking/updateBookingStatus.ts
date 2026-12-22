"use server";

import { revalidatePath } from "next/cache";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Owner approves, rejects or completes a booking. The button sends the new status.
// The backend checks the booking is on this owner's turf and the change is allowed.
export const updateBookingStatus = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const bookingId = String(formData.get("bookingId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!bookingId || !status) {
    return { success: false, message: "Booking or status is missing" };
  }

  try {
    const res = await authFetch(`/booking/${encodeURIComponent(bookingId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not update booking" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/owner", "layout");
  return { success: true, message: "Booking updated" };
};
