import Link from "next/link";

export default function TurfNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="font-semibold">Turf not found</p>
      <p className="text-sm text-gray-600">It may have been removed by its owner.</p>
      <Link href="/turfs" className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
        Browse turfs
      </Link>
    </div>
  );
}
