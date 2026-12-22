"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { bookingZodSchema } from "@/zod/booking.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Sends only turf, date and hour. The backend checks the slot, takes the price from the turf
// and the player from the token.
export const createBooking = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const values = {
    turfId: String(formData.get("turfId") ?? ""),
    date: String(formData.get("date") ?? ""),
    startHour: String(formData.get("startHour") ?? ""),
  };

  const validated = zodValidator(values, bookingZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors };
  }

  try {
    const res = await authFetch("/booking", { method: "POST", body: JSON.stringify(validated.data) });
    const result = await res.json();
    if (!res.ok || !result.success) {
      // e.g. someone else just booked this slot: reload the slot grid so it shows "Booked"
      revalidatePath(`/turfs/${values.turfId}`);
      return { success: false, message: result.message || "Could not book this slot" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/user/bookings");
  // redirect() works by throwing, so it must stay outside try/catch
  redirect("/dashboard/user/bookings?booked=1");
};
