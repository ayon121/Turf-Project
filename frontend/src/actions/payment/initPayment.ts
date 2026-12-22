"use server";

import { redirect } from "next/navigation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// "Pay now": the backend checks the booking (own, approved, unpaid, before the deadline),
// creates the payment and returns the SSLCommerz page URL. Then we send the browser there.
export const initPayment = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const bookingId = String(formData.get("bookingId") ?? "");
  if (!bookingId) {
    return { success: false, message: "Booking id is missing" };
  }

  let paymentUrl = "";
  try {
    const res = await authFetch(`/payment/init/${encodeURIComponent(bookingId)}`, { method: "POST" });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not start the payment" };
    }
    paymentUrl = result.data.paymentUrl;
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  // redirect() works by throwing, so it must stay outside try/catch
  redirect(paymentUrl);
};
