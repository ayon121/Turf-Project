import Link from "next/link";
import { getProfile } from "@/actions/auth/getProfile";
import { getMyTurfStats } from "@/actions/turf/getMyTurfStats";
import { getBookingStats } from "@/actions/booking/getBookingStats";
import { getOwnerInsights } from "@/actions/report/getOwnerInsights";
import { formatPrice } from "@/lib/turf";
import EmptyState from "@/components/dashboard/EmptyState";
import StatCard from "@/components/dashboard/StatCard";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default async function OwnerDashboardPage() {
  const [user, { data: stats, error }, { data: bookingStats, error: bookingError }, { data: insights }] = await Promise.all([
    getProfile(),
    getMyTurfStats(),
    getBookingStats(),
    getOwnerInsights(),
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

      {stats && stats.total > 0 && insights && (
        <Link
          href="/dashboard/owner/insights"
          className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div>
            <p className="text-sm text-brand-100">Total sales</p>
            <p className="font-display text-3xl font-bold">{formatPrice(insights.totals.revenue)}</p>
            <p className="text-xs text-brand-100/80">
              {formatPrice(insights.totals.thisMonthRevenue)} this month · {insights.totals.orders} orders in total
            </p>
          </div>
          <span className="rounded-lg bg-accent-400 px-4 py-2 text-sm font-semibold text-brand-950">
            See insights <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </span>
        </Link>
      )}
    </div>
  );
}
