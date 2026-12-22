"use client";

import { useActionState } from "react";
import { initPayment } from "@/actions/payment/initPayment";
import { ActionState } from "@/types/user";

// Sends the player to the SSLCommerz payment page (the server action redirects there)
export default function PayNowButton({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState(initPayment, { success: false } as ActionState);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-green-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Opening payment..." : "Pay now"}
      </button>
      {!state.success && state.message && <p className="max-w-xs text-right text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
