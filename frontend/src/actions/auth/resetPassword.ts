"use server";

import { zodValidator } from "@/zod/zodValidator";
import { resetPasswordZodSchema } from "@/zod/auth.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "./auth.service";

export const resetPassword = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const payload = {
    oldPassword: formData.get("oldPassword"),
    newPassword: formData.get("newPassword"),
  };

  const validated = zodValidator(payload, resetPasswordZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors };
  }

  try {
    const res = await authFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(validated.data),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not change password" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  return { success: true, message: "Password changed" };
};
