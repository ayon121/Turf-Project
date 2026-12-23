"use client";

import "./globals.css";
import ErrorState from "@/components/ui/ErrorState";

// Last safety net: an error in the root layout itself (e.g. the navbar).
// It replaces the whole page, so it needs its own <html> and <body> and imports the styles again.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <title>Something went wrong - TurfBook</title>
        <ErrorState error={error} retry={retry} />
      </body>
    </html>
  );
}
