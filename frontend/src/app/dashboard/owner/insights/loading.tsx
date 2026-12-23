import { Bone, LoadingArea, PageHeading, StatCardsSkeleton } from "@/components/skeletons/Skeletons";

// title + report form, 4 cards, 2 rows of 2 chart panels
export default function InsightsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading title="Insights" text="Sales and bookings on your turfs." />
        <Bone className="h-10 w-72 max-w-full" />
      </div>
      <StatCardsSkeleton />
      {[0, 1].map((row) => (
        <div key={row} className="grid gap-4 lg:grid-cols-2">
          <Bone className="h-72 rounded-2xl" />
          <Bone className="h-72 rounded-2xl" />
        </div>
      ))}
    </LoadingArea>
  );
}
