import { LoadingArea, PageHeading, StatCardsSkeleton } from "@/components/skeletons/Skeletons";

// Overview: greeting + stat cards
export default function OverviewLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading />
      <StatCardsSkeleton />
    </LoadingArea>
  );
}
