import { ListSkeleton, LoadingArea, PageHeading, TabsSkeleton } from "@/components/skeletons/Skeletons";

// title + status tabs + booking rows
export default function BookingsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="All bookings" text="Bookings on every turf." />
      <TabsSkeleton />
      <ListSkeleton withImage />
    </LoadingArea>
  );
}
