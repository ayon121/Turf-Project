"use client";

// Shown when loading a turf page throws (e.g. the backend is down)
export default function TurfsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="font-semibold">Something went wrong</p>
      <p className="text-sm text-gray-600">We could not load this page. Please try again.</p>
      <button onClick={reset} className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">
        Try again
      </button>
    </div>
  );
}
