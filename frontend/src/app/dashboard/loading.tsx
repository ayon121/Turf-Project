import { ListSkeleton, LoadingArea, PageHeading, StatCardsSkeleton } from "@/components/skeletons/Skeletons";

// loading.tsx = automatic <Suspense> around a dashboard page: the sidebar stays,
// and gray placeholders show where the content will be while the server fetches it.
// Most page folders have their own loading.tsx with the exact shape of that page.
export default function DashboardLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading />
      <StatCardsSkeleton />
      <ListSkeleton rows={3} />
    </LoadingArea>
  );
}
