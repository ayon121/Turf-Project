import { Bone, LoadingArea } from "@/components/skeletons/Skeletons";

// Same layout as the details page: photos + info on the left, the booking panel with slots on the right
export default function TurfDetailsLoading() {
  return (
    <LoadingArea className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <Bone className="h-4 w-28" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="flex flex-col gap-3">
            <Bone className="h-72 w-full rounded-lg sm:h-96" />
            <div className="grid grid-cols-4 gap-3">
              <Bone className="h-20" />
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border bg-white p-5">
            <Bone className="h-5 w-20 rounded-full" />
            <Bone className="h-8 w-64 max-w-full" />
            <Bone className="h-4 w-80 max-w-full" />
            <div className="grid grid-cols-3 gap-3 border-t pt-3">
              <Bone className="h-10" />
              <Bone className="h-10" />
              <Bone className="h-10" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border bg-white p-5 lg:self-start">
          <Bone className="h-6 w-32" />
          <Bone className="h-10 w-full" />
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 12 }, (_, index) => (
              <Bone key={index} className="h-9" />
            ))}
          </div>
          <Bone className="h-10 w-full" />
        </div>
      </div>
    </LoadingArea>
  );
}
