"use server";

import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { updateRoleZodSchema } from "@/zod/admin.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Admin changes a user's role. The backend also refuses to change the admin's own role.
export const updateUserRole = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const validated = zodValidator(
    { userId: formData.get("userId"), role: formData.get("role") },
    updateRoleZodSchema,
  );
  if (!validated.success) {
    return { success: false, message: Object.values(validated.errors)[0] };
  }

  const { userId, role } = validated.data;
  try {
    const res = await authFetch(`/user/${encodeURIComponent(userId)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not change role" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/admin", "layout");
  return { success: true, message: "Role updated" };
};
