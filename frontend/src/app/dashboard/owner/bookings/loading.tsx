import { ListSkeleton, LoadingArea, PageHeading, TabsSkeleton } from "@/components/skeletons/Skeletons";

// title + status tabs + booking rows
export default function BookingsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="Bookings" text="Approve or reject requests. After you approve, the player has 1 hour to pay." />
      <TabsSkeleton />
      <ListSkeleton withImage withActions />
    </LoadingArea>
  );
}
