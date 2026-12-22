"use server";

import { redirect } from "next/navigation";
import { zodValidator } from "@/zod/zodValidator";
import { registerValidationZodSchema } from "@/zod/auth.validation";
import { BACKEND_BASE_URL } from "@/lib/config";
import { dashboardPath, isSafeRedirect } from "@/lib/roles";
import { ActionState } from "@/types/user";
import { loginAndSaveTokens } from "./auth.service";

export const registerUser = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const redirectTo = formData.get("redirect") as string | null;

  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    role: formData.get("role"),
  };
  const values = {
    name: String(payload.name ?? ""),
    email: String(payload.email ?? ""),
    phone: String(payload.phone ?? ""),
    role: String(payload.role ?? "USER"),
  };

  const validated = zodValidator(payload, registerValidationZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors, values };
  }

  const { name, email, phone, password, role } = validated.data;

  let destination: string;
  try {
    // 1. create the account
    const res = await fetch(`${BACKEND_BASE_URL}/user/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, ...(phone && { phone }) }),
      cache: "no-store",
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Registration failed", values };
    }

    // 2. log in right away, so the user doesn't have to type the password again
    const login = await loginAndSaveTokens(email, password);
    if (!login.success) {
      return { success: false, message: login.message, values };
    }
    destination = isSafeRedirect(redirectTo) ? redirectTo : dashboardPath[login.user.role];
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again.", values };
  }

  redirect(destination);
};
