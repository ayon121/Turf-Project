"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { zodValidator } from "@/zod/zodValidator";
import { turfZodSchema } from "@/zod/turf.validation";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";
import { readTurfForm } from "./turfForm.helpers";

// Used as updateTurf.bind(null, turfId): the id is fixed when the form renders.
// The backend still checks that this turf belongs to the logged-in owner.
export const updateTurf = async (turfId: string, _prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const values = readTurfForm(formData);

  const validated = zodValidator(values, turfZodSchema);
  if (!validated.success) {
    return { success: false, errors: validated.errors, values };
  }

  try {
    const res = await authFetch(`/turf/${encodeURIComponent(turfId)}`, {
      method: "PATCH",
      body: JSON.stringify(validated.data),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not update turf", values };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again.", values };
  }

  revalidatePath("/dashboard/owner/turfs");
  revalidatePath(`/turfs/${turfId}`);
  redirect("/dashboard/owner/turfs");
};
