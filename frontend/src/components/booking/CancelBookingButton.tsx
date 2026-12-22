"use client";

import { useActionState } from "react";
import { cancelBooking } from "@/actions/booking/cancelBooking";
import { ActionState } from "@/types/user";

// Asks "are you sure?" in the browser, then calls the cancelBooking server action
export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState(cancelBooking, { success: false } as ActionState);

  const confirmCancel = (e: React.FormEvent<HTMLFormElement>) => {
    if (!window.confirm("Cancel this booking? The slot will be free for others.")) {
      e.preventDefault();
    }
  };

  return (
    <form action={formAction} onSubmit={confirmCancel} className="flex flex-col items-end gap-1">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        {pending ? "Cancelling..." : "Cancel"}
      </button>
      {!state.success && state.message && <p className="text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
