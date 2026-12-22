import { getMyBookings } from "@/actions/booking/getMyBookings";
import BookingItem from "@/components/booking/BookingItem";
import BookingStatusTabs from "@/components/booking/BookingStatusTabs";
import CancelBookingButton from "@/components/booking/CancelBookingButton";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormMessage from "@/components/ui/FormMessage";
import Pagination from "@/components/ui/Pagination";
import { readBookingQuery } from "@/lib/bookingQuery";

const basePath = "/dashboard/user/bookings";

// The player's own bookings: the backend reads the player from the token
export default async function MyBookingsPage({ searchParams }: PageProps<"/dashboard/user/bookings">) {
  const params = await searchParams;
  const query = readBookingQuery(params);
  const { data: bookings, meta, error } = await getMyBookings(query);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">My bookings</h1>
        <p className="text-sm text-gray-600">Your booking requests and their status.</p>
      </div>

      {/* createBooking redirects here with ?booked=1 */}
      {params.booked === "1" && (
        <FormMessage success message="Booking request sent. The turf owner will approve it soon." />
      )}

      <BookingStatusTabs basePath={basePath} current={query.status} />

      {error && <ErrorMessage message={error} />}

      {!error && bookings.length === 0 && (
        <EmptyState
          title="No bookings here"
          text="Find a turf and request an hourly slot."
          action={{ label: "Browse turfs", href: "/turfs" }}
        />
      )}

      <ul className="flex flex-col gap-3">
        {bookings.map((booking) => (
          <BookingItem
            key={booking._id}
            booking={booking}
            actions={
              // the backend also checks this, and that the slot has not started yet
              (booking.status === "PENDING" || booking.status === "APPROVED") && booking.paymentStatus === "UNPAID" ? (
                <CancelBookingButton bookingId={booking._id} />
              ) : null
            }
          />
        ))}
      </ul>

      {meta && <Pagination meta={meta} query={query} basePath={basePath} />}
    </div>
  );
}
