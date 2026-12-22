import { getUserStats } from "@/actions/admindashboard/getUserStats";
import { getBookingStats } from "@/actions/booking/getBookingStats";
import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";

// Server component: the stats are fetched on the server, the browser gets ready HTML
export default async function AdminDashboardPage() {
  const [{ data: stats, error }, { data: bookingStats }] = await Promise.all([getUserStats(), getBookingStats()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Admin overview</h1>
        <p className="text-sm text-gray-600">Live numbers from the database.</p>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link href="/dashboard/admin/users">
            <StatCard label="Total users" value={stats.total} hint="Manage in Users" />
          </Link>
          <Link href="/dashboard/admin/users?role=USER">
            <StatCard label="Players" value={stats.players} />
          </Link>
          <Link href="/dashboard/admin/users?role=TURF_OWNER">
            <StatCard label="Turf owners" value={stats.owners} />
          </Link>
          <Link href="/dashboard/admin/users?isActive=BLOCKED">
            <StatCard label="Blocked users" value={stats.blocked} hint={`${stats.admins} admin(s)`} />
          </Link>
        </div>
      )}

      {bookingStats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link href="/dashboard/admin/bookings">
            <StatCard label="All bookings" value={bookingStats.total} />
          </Link>
          <StatCard label="Pending" value={bookingStats.PENDING} />
          <StatCard label="Approved" value={bookingStats.APPROVED} />
          <StatCard label="Completed" value={bookingStats.COMPLETED} />
        </div>
      )}
    </div>
  );
}
