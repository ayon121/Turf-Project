import { LoadingArea, PageHeading, StatCardsSkeleton } from "@/components/skeletons/Skeletons";

// Admin overview: user cards + booking cards
export default function AdminOverviewLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="Admin overview" text="Live numbers from the database." />
      <StatCardsSkeleton />
      <StatCardsSkeleton />
    </LoadingArea>
  );
}
