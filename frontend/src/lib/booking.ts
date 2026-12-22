import { BookingStatus } from "@/types/booking";

export const bookingStatusOptions: { value: BookingStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
];

export const bookingStatusLabel = Object.fromEntries(
  bookingStatusOptions.map((s) => [s.value, s.label])
) as Record<BookingStatus, string>;

export const bookingStatusStyle: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-50 text-yellow-800",
  APPROVED: "bg-brand-50 text-brand-700",
  REJECTED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  COMPLETED: "bg-blue-50 text-blue-700",
};

// "2026-12-23" -> "Wed, 23 Dec 2026". timeZone UTC so the day never shifts by the server's timezone.
export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// "2026-12-22T18:03:47Z" -> "12:03 AM, 23 Dec" in Bangladesh time
export const formatDeadline = (isoDate: string) => {
  const date = new Date(isoDate);
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
  return `${time}, ${day}`;
};
