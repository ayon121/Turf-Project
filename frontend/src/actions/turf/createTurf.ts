"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { turfZodSchema } from "@/zod/turf.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";
import { readTurfForm } from "./turfForm.helpers";

// The owner is NOT sent: the backend takes it from the token
export const createTurf = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const values = readTurfForm(formData);

  const validated = zodValidator(values, turfZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors, values };
  }

  try {
    const res = await authFetch("/turf", { method: "POST", body: JSON.stringify(validated.data) });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not create turf", values };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again.", values };
  }

  revalidatePath("/dashboard/owner/turfs");
  // redirect() works by throwing, so it must stay outside try/catch
  redirect("/dashboard/owner/turfs");
};
