"use server";

import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { updateStatusZodSchema } from "@/zod/admin.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Admin blocks or unblocks a user. A blocked user is rejected at login, in checkAuth and at token refresh.
export const updateUserStatus = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const validated = zodValidator(
    { userId: formData.get("userId"), isActive: formData.get("isActive") },
    updateStatusZodSchema,
  );
  if (!validated.success) {
    return { success: false, message: Object.values(validated.errors)[0] };
  }

  const { userId, isActive } = validated.data;
  try {
    const res = await authFetch(`/user/${encodeURIComponent(userId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not change status" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/admin", "layout");
  return { success: true, message: isActive === "BLOCKED" ? "User blocked" : "User unblocked" };
};
