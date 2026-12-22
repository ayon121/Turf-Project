import Link from "next/link";
import { getProfile } from "@/actions/auth/getProfile";
import { getMyTurfStats } from "@/actions/turf/getMyTurfStats";
import { getBookingStats } from "@/actions/booking/getBookingStats";
import EmptyState from "@/components/dashboard/EmptyState";
import StatCard from "@/components/dashboard/StatCard";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default async function OwnerDashboardPage() {
  const [user, { data: stats, error }, { data: bookingStats, error: bookingError }] = await Promise.all([
    getProfile(),
    getMyTurfStats(),
    getBookingStats(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Hi, {user?.name} 👋</h1>
        <p className="text-sm text-gray-600">Manage your turfs and booking requests.</p>
      </div>

      {(error || bookingError) && <ErrorMessage message={error || bookingError || ""} />}

      {stats && stats.total === 0 && (
        <EmptyState
          title="No turfs listed yet"
          text="Add your first turf so players can find and book it."
          action={{ label: "Add turf", href: "/dashboard/owner/turfs/new" }}
        />
      )}

      {stats && stats.total > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link href="/dashboard/owner/turfs">
            <StatCard label="Listed turfs" value={stats.total} hint="Manage in My turfs" />
          </Link>
          {bookingStats && (
            <>
              <Link href="/dashboard/owner/bookings?status=PENDING">
                <StatCard label="New requests" value={bookingStats.PENDING} hint="Waiting for your approval" />
              </Link>
              <Link href="/dashboard/owner/bookings?status=APPROVED">
                <StatCard label="Approved" value={bookingStats.APPROVED} hint="Upcoming games" />
              </Link>
              <Link href="/dashboard/owner/bookings?status=COMPLETED">
                <StatCard label="Completed" value={bookingStats.COMPLETED} />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
