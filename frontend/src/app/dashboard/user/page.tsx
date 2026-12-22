import Link from "next/link";
import { getProfile } from "@/actions/auth/getProfile";
import { getBookingStats } from "@/actions/booking/getBookingStats";
import EmptyState from "@/components/dashboard/EmptyState";
import StatCard from "@/components/dashboard/StatCard";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default async function UserDashboardPage() {
  // getProfile is the same request as the layout, so cache() makes it free
  const [user, { data: stats, error }] = await Promise.all([getProfile(), getBookingStats()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Hi, {user?.name} 👋</h1>
        <p className="text-sm text-gray-600">Find a turf, book a slot and play.</p>
      </div>

      {error && <ErrorMessage message={error} />}

      {stats && stats.total === 0 && (
        <EmptyState
          title="No bookings yet"
          text="Your bookings and their status will show up here."
          action={{ label: "Browse turfs", href: "/turfs" }}
        />
      )}

      {stats && stats.total > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link href="/dashboard/user/bookings">
            <StatCard label="All bookings" value={stats.total} />
          </Link>
          <Link href="/dashboard/user/bookings?status=PENDING">
            <StatCard label="Waiting for approval" value={stats.PENDING} />
          </Link>
          <Link href="/dashboard/user/bookings?status=APPROVED">
            <StatCard label="Approved" value={stats.APPROVED} hint="Upcoming games" />
          </Link>
          <Link href="/dashboard/user/bookings?status=COMPLETED">
            <StatCard label="Played" value={stats.COMPLETED} />
          </Link>
        </div>
      )}
    </div>
  );
}
