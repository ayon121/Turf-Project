"use client";

import { useActionState } from "react";
import { deleteTurf } from "@/actions/turf/deleteTurf";
import { ActionState } from "@/types/user";

// Asks "are you sure?" in the browser, then calls the deleteTurf server action
export default function DeleteTurfButton({ turfId, turfName }: { turfId: string; turfName: string }) {
  const [state, formAction, pending] = useActionState(deleteTurf, { success: false } as ActionState);

  const confirmDelete = (e: React.FormEvent<HTMLFormElement>) => {
    if (!window.confirm(`Delete "${turfName}"? It will be removed from the turf list.`)) {
      e.preventDefault();
    }
  };

  return (
    <form action={formAction} onSubmit={confirmDelete} className="flex flex-col items-end gap-1">
      <input type="hidden" name="turfId" value={turfId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      {!state.success && state.message && <p className="text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
