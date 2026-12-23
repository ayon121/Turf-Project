"use client";

import Link from "next/link";

// The message shown by every error.tsx. Client component because "Try again" is a click.
// In production Next.js hides the real error message (it may hold secrets) and sends only
// a digest: a short id we can look up in the server logs. We show that id, never the message.
export default function ErrorState({
  error,
  retry,
  title = "Something went wrong",
  text = "We could not load this page. Please try again in a moment.",
}: {
  error: unknown;
  retry: () => void;
  title?: string;
  text?: string;
}) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert" className="mx-auto flex w-full max-w-md flex-1 animate-fade-up flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600" aria-hidden="true">
        !
      </span>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-sm text-gray-600">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-md"
        >
          Try again
        </button>
        <Link href="/" className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:border-brand-600 hover:text-brand-700">
          Go home
        </Link>
      </div>
      {digest && <p className="text-xs text-gray-400">Error code: {digest}</p>}
    </div>
  );
}
