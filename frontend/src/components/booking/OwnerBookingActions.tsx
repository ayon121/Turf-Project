"use client";

import { useActionState } from "react";
import { updateBookingStatus } from "@/actions/booking/updateBookingStatus";
import { ActionState } from "@/types/user";
import { BookingStatus, PaymentStatus } from "@/types/booking";

// Pending -> Approve / Reject. Approved + paid -> Mark completed (the backend allows it after the slot is over).
// Approved + unpaid -> no button: the player has to pay first.
// Each button is a submit button with name="status", so the clicked one's value is sent.
export default function OwnerBookingActions({ bookingId, status, paymentStatus }: { bookingId: string; status: BookingStatus; paymentStatus: PaymentStatus }) {
  const [state, formAction, pending] = useActionState(updateBookingStatus, { success: false } as ActionState);

  const canComplete = status === "APPROVED" && paymentStatus === "PAID";
  if (status !== "PENDING" && !canComplete) return null;

  const buttonClass = "rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-60";

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex gap-2">
        {status === "PENDING" && (
          <>
            <button type="submit" name="status" value="APPROVED" disabled={pending} className={`${buttonClass} bg-brand-700 text-white hover:bg-brand-800`}>
              Approve
            </button>
            <button type="submit" name="status" value="REJECTED" disabled={pending} className={`${buttonClass} border border-red-200 text-red-700 hover:bg-red-50`}>
              Reject
            </button>
          </>
        )}
        {canComplete && (
          <button type="submit" name="status" value="COMPLETED" disabled={pending} className={`${buttonClass} border border-gray-300 text-gray-700 hover:bg-gray-50`}>
            Mark completed
          </button>
        )}
      </div>
      {!state.success && state.message && <p className="max-w-xs text-right text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
