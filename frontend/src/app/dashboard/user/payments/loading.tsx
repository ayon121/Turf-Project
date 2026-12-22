import { ListSkeleton, LoadingArea, PageHeading } from "@/components/skeletons/Skeletons";

// title + payment rows
export default function PaymentsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="My payments" text="Every payment you started, paid or not." />
      <ListSkeleton />
    </LoadingArea>
  );
}
