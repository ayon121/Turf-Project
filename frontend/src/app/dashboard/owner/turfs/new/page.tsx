import { createTurf } from "@/actions/turf/createTurf";
import TurfForm from "@/components/turf/TurfForm";

export default function NewTurfPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Add a turf</h1>
        <p className="text-sm text-gray-600">Players will see it in the turf list right away.</p>
      </div>
      <TurfForm action={createTurf} submitLabel="Add turf" />
    </div>
  );
}
