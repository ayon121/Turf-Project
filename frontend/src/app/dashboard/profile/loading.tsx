import { FormSkeleton, LoadingArea, PageHeading } from "@/components/skeletons/Skeletons";

// title + profile form + sign-in methods card
export default function ProfileLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <PageHeading title="My profile" />
      <FormSkeleton fields={4} />
      <FormSkeleton fields={2} />
    </LoadingArea>
  );
}
