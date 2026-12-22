import Link from "next/link";
import TurfImage from "@/components/turf/TurfImage";
import { formatDate, formatDeadline } from "@/lib/booking";
import { formatHour, formatPrice } from "@/lib/turf";
import { IBooking } from "@/types/booking";
import { BookingStatusBadge, PaymentStatusBadge } from "./BookingStatusBadge";

// One row of a booking list. "actions" are the buttons for this role (cancel, approve...).
// showPlayer: owners and the admin see who booked.
export default function BookingItem({ booking, showPlayer, actions }: { booking: IBooking; showPlayer?: boolean; actions?: React.ReactNode }) {
  const player = typeof booking.user === "object" ? booking.user : null;
  // approved but not paid yet: the backend cancels it after this time
  const paymentDeadline = booking.status === "APPROVED" && booking.paymentStatus === "UNPAID" ? booking.paymentDeadline : undefined;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 transition duration-200 hover:border-brand-200 hover:shadow-md sm:flex-row sm:items-center">
      <TurfImage src={booking.turf.images[0]} alt={booking.turf.name} className="h-20 w-full rounded-md sm:w-28" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/turfs/${booking.turf._id}`} className="font-semibold hover:text-brand-700">
            {booking.turf.name}
          </Link>
          <BookingStatusBadge status={booking.status} />
          <PaymentStatusBadge status={booking.paymentStatus} />
        </div>
        <p className="text-sm text-gray-600">
          {formatDate(booking.date)} · {formatHour(booking.startHour)} - {formatHour(booking.endHour)} · {formatPrice(booking.amount)}
        </p>
        {paymentDeadline && (
          <p className="text-sm font-medium text-yellow-800">
            Payment due by {formatDeadline(paymentDeadline)}, or the booking is cancelled
          </p>
        )}
        {showPlayer && player && (
          <p className="text-sm text-gray-600">
            Player: {player.name} · {player.phone || player.email}
          </p>
        )}
      </div>
      {actions}
    </li>
  );
}
