import { getAllBookings } from "@/actions/booking/getMyBookings";
import BookingItem from "@/components/booking/BookingItem";
import ReceiptButton from "@/components/booking/ReceiptButton";
import BookingStatusTabs from "@/components/booking/BookingStatusTabs";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import { readBookingQuery } from "@/lib/bookingQuery";

const basePath = "/dashboard/admin/bookings";

// Every booking in the system (backend: checkAuth(Role.ADMIN)). Read only.
export default async function AdminBookingsPage({ searchParams }: PageProps<"/dashboard/admin/bookings">) {
  const query = readBookingQuery(await searchParams);
  const { data: bookings, meta, error } = await getAllBookings(query);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">All bookings</h1>
        <p className="text-sm text-gray-600">Bookings on every turf.</p>
      </div>

      <BookingStatusTabs basePath={basePath} current={query.status} />

      {error && <ErrorMessage message={error} />}

      {!error && bookings.length === 0 && <EmptyState title="No bookings here" text="No booking matches this filter." />}

      <ul className="flex flex-col gap-3">
        {bookings.map((booking) => (
          <BookingItem
            key={booking._id}
            booking={booking}
            showPlayer
            actions={booking.paymentStatus === "PAID" ? <ReceiptButton bookingId={booking._id} /> : null}
          />
        ))}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
