import { notFound } from "next/navigation";
import { getTurfById } from "@/actions/turf/getTurfById";
import { getUserInfo } from "@/actions/auth/getUserInfo";
import { updateTurf } from "@/actions/turf/updateTurf";
import TurfForm from "@/components/turf/TurfForm";

export default async function EditTurfPage({ params }: PageProps<"/dashboard/owner/turfs/[id]/edit">) {
  const { id } = await params;
  const [turf, user] = await Promise.all([getTurfById(id), getUserInfo()]);

  // someone else's turf -> 404 here too. This is only for UX: the backend rejects the update anyway.
  const ownerId = typeof turf?.owner === "object" ? turf.owner._id : turf?.owner;
  if (!turf || ownerId !== user?.userId) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Edit turf</h1>
        <p className="text-sm text-gray-600">{turf.name}</p>
      </div>
      {/* bind fixes the first argument (the turf id); the form adds prevState + formData */}
      <TurfForm action={updateTurf.bind(null, turf._id)} turf={turf} submitLabel="Save changes" />
    </div>
  );
}
