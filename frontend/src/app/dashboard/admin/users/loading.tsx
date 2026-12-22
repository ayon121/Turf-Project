import { FiltersSkeleton, ListSkeleton, LoadingArea, PageHeading } from "@/components/skeletons/Skeletons";

// title + filter bar + user rows
export default function UsersLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="Users" text="Change roles or block accounts." />
      <FiltersSkeleton />
      <ListSkeleton rows={5} withActions />
    </LoadingArea>
  );
}
