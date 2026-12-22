"use server";

import { redirect } from "next/navigation";
import { zodValidator } from "@/zod/zodValidator";
import { loginValidationZodSchema } from "@/zod/auth.validation";
import { dashboardPath, isSafeRedirect } from "@/lib/roles";
import { ActionState } from "@/types/user";
import { loginAndSaveTokens } from "./auth.service";

// One login for every role. The backend checks email + password and returns the user with its role.
// We send each role to its own dashboard (or back to the page it wanted before login).
export const loginUser = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const redirectTo = formData.get("redirect") as string | null;

  const payload = {
    email: formData.get("email"),
    password: formData.get("password"),
  };
  const values = { email: String(payload.email ?? "") }; // never send the password back

  // 🔍 Validate on the server too: a user can skip the browser checks
  const validated = zodValidator(payload, loginValidationZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors, values };
  }

  let destination: string;
  try {
    const result = await loginAndSaveTokens(validated.data.email, validated.data.password);
    if (!result.success) {
      return { success: false, message: result.message, values };
    }
    destination = isSafeRedirect(redirectTo) ? redirectTo : dashboardPath[result.user.role];
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again.", values };
  }

  // redirect() works by throwing, so it must stay outside try/catch
  redirect(destination);
};
