"use client";

import { useActionState } from "react";
import { updateUserRole } from "@/actions/admindashboard/updateUserRole";
import { roleLabel } from "@/lib/roles";
import { ActionState, Role } from "@/types/user";

const roles: Role[] = ["USER", "TURF_OWNER", "ADMIN"];

// Role dropdown + Save. The new role takes effect on the user's next request,
// because checkAuth reads the role from the database, not from the token.
export default function UserRoleForm({ userId, role }: { userId: string; role: Role }) {
  const [state, formAction, pending] = useActionState(updateUserRole, { success: false } as ActionState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex gap-2">
        <select
          name="role"
          defaultValue={role}
          aria-label="Role"
          className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
        >
          {roles.map((value) => (
            <option key={value} value={value}>
              {roleLabel[value]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save"}
        </button>
      </div>
      {state.message && (
        <p className={`text-xs ${state.success ? "text-green-700" : "text-red-600"}`}>{state.message}</p>
      )}
    </form>
  );
}
