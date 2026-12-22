import { bookingStatusLabel, bookingStatusStyle } from "@/lib/booking";
import { BookingStatus, PaymentStatus } from "@/types/booking";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${bookingStatusStyle[status]}`}>
      {bookingStatusLabel[status]}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const style = status === "PAID" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{status === "PAID" ? "Paid" : "Unpaid"}</span>;
}
