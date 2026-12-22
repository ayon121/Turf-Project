"use server";

import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { updateProfileZodSchema } from "@/zod/auth.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "./auth.service";

// PATCH /user/me: the backend takes the user id from the token, so a user can only edit their own profile
export const updateProfile = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const payload = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
  };
  const values = {
    name: String(payload.name ?? ""),
    phone: String(payload.phone ?? ""),
    address: String(payload.address ?? ""),
  };

  const validated = zodValidator(payload, updateProfileZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors, values };
  }

  const { name, phone, address } = validated.data;

  try {
    const res = await authFetch("/user/me", {
      method: "PATCH",
      body: JSON.stringify({ name, ...(phone && { phone }), ...(address && { address }) }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Update failed", values };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again.", values };
  }

  // re-render the dashboard so the new name shows in the sidebar too
  revalidatePath("/dashboard", "layout");
  return { success: true, message: "Profile updated", values };
};
