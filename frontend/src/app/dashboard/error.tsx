"use client";

import ErrorState from "@/components/ui/ErrorState";

// An error in a dashboard page shows here, inside the dashboard layout, so the sidebar stays
// and the user can go to another page. (An error in the dashboard layout itself goes to app/error.tsx.)
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState error={error} retry={retry} text="This part of your dashboard could not load. Try again, or open another page from the menu." />;
}
