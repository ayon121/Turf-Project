"use client"; // error boundaries must be client components

import ErrorState from "@/components/ui/ErrorState";

// Catches an unexpected error in any page (the navbar and footer of the root layout stay).
// retry() loads the page data again and re-renders it.
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState error={error} retry={retry} />;
}
