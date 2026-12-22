import { getOwnerBookings } from "@/actions/booking/getMyBookings";
import BookingItem from "@/components/booking/BookingItem";
import BookingStatusTabs from "@/components/booking/BookingStatusTabs";
import OwnerBookingActions from "@/components/booking/OwnerBookingActions";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import { readBookingQuery } from "@/lib/bookingQuery";

const basePath = "/dashboard/owner/bookings";

// Booking requests on this owner's turfs only (the backend filters by the owner in the token)
export default async function OwnerBookingsPage({ searchParams }: PageProps<"/dashboard/owner/bookings">) {
  const query = readBookingQuery(await searchParams);
  const { data: bookings, meta, error } = await getOwnerBookings(query);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Bookings</h1>
        <p className="text-sm text-gray-600">Approve or reject requests. After you approve, the player has 1 hour to pay.</p>
      </div>

      <BookingStatusTabs basePath={basePath} current={query.status} />

      {error && <ErrorMessage message={error} />}

      {!error && bookings.length === 0 && (
        <EmptyState title="No bookings here" text="Booking requests from players will show up here." />
      )}

      <ul className="flex flex-col gap-3">
        {bookings.map((booking) => (
          <BookingItem
            key={booking._id}
            booking={booking}
            showPlayer
            actions={<OwnerBookingActions bookingId={booking._id} status={booking.status} paymentStatus={booking.paymentStatus} />}
          />
        ))}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
