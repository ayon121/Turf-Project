import { ListSkeleton, LoadingArea, PageHeading, TabsSkeleton } from "@/components/skeletons/Skeletons";

// title + status tabs + booking rows
export default function BookingsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="My bookings" text="Your booking requests and their status." />
      <TabsSkeleton />
      <ListSkeleton withImage withActions />
    </LoadingArea>
  );
}
