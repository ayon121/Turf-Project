"use client";

import ErrorState from "@/components/ui/ErrorState";

// Shown when loading a turf page throws (e.g. the backend is down)
export default function TurfsError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState error={error} retry={retry} text="We could not load the turfs. Please try again." />;
}
