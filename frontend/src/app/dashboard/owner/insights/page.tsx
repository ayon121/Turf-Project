import { getOwnerInsights } from "@/actions/report/getOwnerInsights";
import BarList from "@/components/insights/BarList";
import ColumnChart from "@/components/insights/ColumnChart";
import MonthlyReportForm from "@/components/insights/MonthlyReportForm";
import StatCard from "@/components/dashboard/StatCard";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { bookingStatusOptions } from "@/lib/booking";
import { formatHour, formatPrice } from "@/lib/turf";

// "2026-12" -> "Dec"
const shortMonth = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

// "+25% vs last month", or a plain text when last month had no sales
const compareWithLastMonth = (thisMonth: number, lastMonth: number) => {
  if (lastMonth === 0) return thisMonth > 0 ? "No sales last month" : "No sales yet this month";
  const change = Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
  return `${change >= 0 ? "+" : ""}${change}% vs last month`;
};

// Sales and bookings of the owner's own turfs. All numbers are counted on the backend.
// "Sales" = money from PAID bookings; "orders" = every booking request.
export default async function OwnerInsightsPage() {
  const { data, error } = await getOwnerInsights();

  if (!data) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold">Insights</h1>
        <ErrorMessage message={error ?? "Could not load insights"} />
      </div>
    );
  }

  const { totals, monthly, byTurf, byStatus, busiestHour } = data;
  const thisMonth = monthly[monthly.length - 1].month;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Insights</h1>
          <p className="text-sm text-gray-600">Sales and bookings on your turfs.</p>
        </div>
        <MonthlyReportForm defaultMonth={thisMonth} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total sales", value: formatPrice(totals.revenue), hint: `From ${plural(totals.paidOrders, "paid booking")}` },
          { label: "Orders", value: totals.orders, hint: `${totals.pendingOrders} waiting for you` },
          { label: "This month", value: formatPrice(totals.thisMonthRevenue), hint: compareWithLastMonth(totals.thisMonthRevenue, totals.lastMonthRevenue) },
          { label: "Average order", value: formatPrice(totals.averageOrder), hint: "Per paid booking" },
        ].map((card, index) => (
          // the cards fade in one after another
          <div key={card.label} className="animate-fade-up" style={{ animationDelay: `${index * 80}ms` }}>
            <StatCard label={card.label} value={card.value} hint={card.hint} />
          </div>
        ))}
      </div>

      {/* two charts, not one chart with two y-axes: money and counts have different scales */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ColumnChart
          title="Sales per month"
          emptyText="No paid bookings in the last 6 months."
          items={monthly.map((m) => ({
            label: shortMonth(m.month),
            value: m.revenue,
            display: formatPrice(m.revenue),
            detail: plural(m.orders, "booking"),
          }))}
        />
        <ColumnChart
          title="Bookings per month"
          emptyText="No bookings in the last 6 months."
          items={monthly.map((m) => ({
            label: shortMonth(m.month),
            value: m.orders,
            display: plural(m.orders, "booking"),
            detail: `${formatPrice(m.revenue)} paid`,
          }))}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Sales by turf"
          subtitle="All time, highest first"
          emptyText="No bookings on your turfs yet."
          items={byTurf.map((turf) => ({
            key: turf.turfId,
            label: turf.name,
            value: Math.max(turf.revenue, 0),
            display: `${formatPrice(turf.revenue)} · ${plural(turf.orders, "booking")}`,
          }))}
        />
        <BarList
          title="Bookings by status"
          subtitle={busiestHour ? `Busiest slot: ${formatHour(busiestHour.startHour)} (${plural(busiestHour.orders, "booking")})` : undefined}
          emptyText="No bookings on your turfs yet."
          items={bookingStatusOptions.map((status) => ({
            key: status.value,
            label: status.label,
            value: byStatus[status.value] ?? 0,
            display: String(byStatus[status.value] ?? 0),
          }))}
        />
      </div>
    </div>
  );
}
