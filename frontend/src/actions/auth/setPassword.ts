"use server";

import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { setPasswordZodSchema } from "@/zod/auth.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "./auth.service";

// Google-only users add a password, so they can log in with email + password too.
// The backend asks for a login in the last 10 minutes (401). Then we show "Log in with Google again".
export const setPassword = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const payload = {
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const validated = zodValidator(payload, setPasswordZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors };
  }

  try {
    const res = await authFetch("/auth/set-password", {
      method: "POST",
      body: JSON.stringify(validated.data),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Could not set password",
        needsRelogin: res.status === 401,
      };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  // reload the profile, so the card now shows "Change password"
  revalidatePath("/dashboard", "layout");
  return { success: true, message: "Password set. You can now also log in with email and password." };
};
