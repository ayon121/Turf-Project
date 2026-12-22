import { getProfile } from "@/actions/auth/getProfile";
import EmptyState from "@/components/dashboard/EmptyState";

export default async function UserDashboardPage() {
  const user = await getProfile(); // same request as the layout, so cache() makes this free

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Hi, {user?.name} 👋</h1>
        <p className="text-sm text-gray-600">Find a turf, book a slot and play.</p>
      </div>

      {/* replaced with real booking stats and history when the Booking module is built */}
      <EmptyState
        title="No bookings yet"
        text="Your bookings and payment status will show up here."
        action={{ label: "Browse turfs", href: "/turfs" }}
      />
    </div>
  );
}
