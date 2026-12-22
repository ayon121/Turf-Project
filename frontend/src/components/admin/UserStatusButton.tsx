"use client";

import { useActionState } from "react";
import { updateUserStatus } from "@/actions/admindashboard/updateUserStatus";
import { ActionState, IUser } from "@/types/user";

// Block / Unblock with an "are you sure?" first
export default function UserStatusButton({ userId, userName, isActive }: { userId: string; userName: string; isActive: IUser["isActive"] }) {
  const [state, formAction, pending] = useActionState(updateUserStatus, { success: false } as ActionState);
  const isBlocked = isActive === "BLOCKED";

  const confirmChange = (e: React.FormEvent<HTMLFormElement>) => {
    const question = isBlocked ? `Unblock ${userName}?` : `Block ${userName}? They will not be able to log in.`;
    if (!window.confirm(question)) {
      e.preventDefault();
    }
  };

  return (
    <form action={formAction} onSubmit={confirmChange} className="flex flex-col items-end gap-1">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="isActive" value={isBlocked ? "ACTIVE" : "BLOCKED"} />
      <button
        type="submit"
        disabled={pending}
        className={`rounded-md border px-3 py-1.5 text-sm disabled:opacity-60 ${
          isBlocked ? "border-green-200 text-green-700 hover:bg-green-50" : "border-red-200 text-red-700 hover:bg-red-50"
        }`}
      >
        {pending ? "Saving..." : isBlocked ? "Unblock" : "Block"}
      </button>
      {!state.success && state.message && <p className="text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
