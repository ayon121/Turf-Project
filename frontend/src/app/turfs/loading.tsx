import { FiltersSkeleton, LoadingArea, PageHeading, TurfGridSkeleton } from "@/components/skeletons/Skeletons";

// Same layout as the turf list: title, filter bar, card grid
export default function TurfsLoading() {
  return (
    <LoadingArea className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <PageHeading title="Browse turfs" text="Find a turf and book an hourly slot." />
      <FiltersSkeleton fields={6} />
      <TurfGridSkeleton />
    </LoadingArea>
  );
}
