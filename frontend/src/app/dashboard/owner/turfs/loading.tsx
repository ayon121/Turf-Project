import { Bone, ListSkeleton, LoadingArea, PageHeading } from "@/components/skeletons/Skeletons";

// title + "Add turf" button + turf rows
export default function MyTurfsLoading() {
  return (
    <LoadingArea className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeading title="My turfs" text="Add, edit or remove the turfs you list." />
        <Bone className="h-9 w-28" />
      </div>
      <ListSkeleton rows={3} withImage withActions />
    </LoadingArea>
  );
}
