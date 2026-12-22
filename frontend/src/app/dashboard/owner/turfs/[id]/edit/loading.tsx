import { FormSkeleton, LoadingArea, PageHeading } from "@/components/skeletons/Skeletons";

// title + the turf form
export default function TurfFormLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="Edit turf" />
      <FormSkeleton fields={8} />
    </LoadingArea>
  );
}
