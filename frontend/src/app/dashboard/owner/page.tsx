import { getProfile } from "@/actions/auth/getProfile";
import EmptyState from "@/components/dashboard/EmptyState";

export default async function OwnerDashboardPage() {
  const user = await getProfile();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Hi, {user?.name} 👋</h1>
        <p className="text-sm text-gray-600">Manage your turfs and booking requests.</p>
      </div>

      {/* replaced with real turf + booking stats when the Turf and Booking modules are built */}
      <EmptyState title="No turfs listed yet" text="Turfs you add and their booking requests will show up here." />
    </div>
  );
}
