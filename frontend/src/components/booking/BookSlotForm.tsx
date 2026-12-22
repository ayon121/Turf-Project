"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createBooking } from "@/actions/booking/createBooking";
import { useClientValidation } from "@/hooks/useClientValidation";
import { bookingZodSchema } from "@/zod/booking.validation";
import { formatHour, formatPrice } from "@/lib/turf";
import { ActionState } from "@/types/user";
import { ISlotDay } from "@/types/booking";
import FormMessage from "@/components/ui/FormMessage";

// guest = not logged in, player = can book, other = owner/admin (only players book)
type Viewer = "guest" | "player" | "other";

const slotLabel = { AVAILABLE: "Free", BOOKED: "Booked", PAST: "Past" };

// The slot grid. Each free hour is a radio button; booked and past hours are disabled.
// The backend checks the slot again when the form is sent, this grid is only for the user.
export default function BookSlotForm({ turfId, day, viewer, loginHref }: { turfId: string; day: ISlotDay; viewer: Viewer; loginHref: string }) {
  const [state, formAction, pending] = useActionState(createBooking, { success: false } as ActionState);
  const { clientErrors, onSubmit } = useClientValidation(bookingZodSchema);
  const errors = { ...state.errors, ...clientErrors };

  const hasFreeSlot = day.slots.some((slot) => slot.status === "AVAILABLE");

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="turfId" value={turfId} />
      <input type="hidden" name="date" value={day.date} />

      <FormMessage success={state.success} message={state.message} />

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Start time (each slot is 1 hour)</legend>
        <div className="grid grid-cols-3 gap-2">
          {day.slots.map((slot) => {
            const isFree = slot.status === "AVAILABLE";
            return (
              <label key={slot.startHour} className={isFree ? "cursor-pointer" : "cursor-not-allowed"}>
                <input type="radio" name="startHour" value={slot.startHour} disabled={!isFree} className="peer sr-only" />
                <span
                  className={`block rounded-md border px-2 py-2 text-center text-xs peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 ${
                    isFree
                      ? "border-gray-300 hover:border-brand-600 peer-checked:border-brand-700 peer-checked:bg-brand-700 peer-checked:text-white"
                      : "border-gray-100 bg-gray-50 text-gray-400 line-through"
                  }`}
                >
                  {formatHour(slot.startHour)}
                  <span className="sr-only"> to {formatHour(slot.endHour)} ({slotLabel[slot.status]})</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.startHour && <p className="mt-1 text-xs text-red-600">{errors.startHour}</p>}
        {!hasFreeSlot && <p className="mt-2 text-sm text-gray-500">No free slots on this day. Try another date.</p>}
      </fieldset>

      <p className="text-sm text-gray-600">
        Price: <span className="font-semibold text-gray-900">{formatPrice(day.pricePerHour)}</span> per slot
      </p>

      {viewer === "player" && (
        <button
          type="submit"
          disabled={pending || !hasFreeSlot}
          className="rounded-md bg-brand-700 py-2 font-medium text-white hover:bg-brand-800 disabled:opacity-60"
        >
          {pending ? "Sending request..." : "Request booking"}
        </button>
      )}
      {viewer === "guest" && (
        <Link href={loginHref} className="rounded-md bg-brand-700 py-2 text-center font-medium text-white hover:bg-brand-800">
          Log in to book
        </Link>
      )}
      {viewer === "other" && (
        <p className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-600">Only player accounts can book a slot.</p>
      )}
      {viewer === "player" && (
        <p className="text-xs text-gray-500">The owner approves your request. You will see it in My bookings.</p>
      )}
    </form>
  );
}
