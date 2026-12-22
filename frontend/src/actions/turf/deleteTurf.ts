"use server";

import { revalidatePath } from "next/cache";
import { ActionState } from "@/types/user";
import { authFetch } from "../auth/auth.service";

// Soft delete on the backend. Owner: only own turfs. Admin: any turf.
export const deleteTurf = async (_prevState: ActionState, formData: FormData): Promise<ActionState> => {
  const turfId = String(formData.get("turfId") ?? "");
  if (!turfId) {
    return { success: false, message: "Turf id is missing" };
  }

  try {
    const res = await authFetch(`/turf/${encodeURIComponent(turfId)}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok || !result.success) {
      return { success: false, message: result.message || "Could not delete turf" };
    }
  } catch {
    return { success: false, message: "Cannot reach the server. Please try again." };
  }

  revalidatePath("/dashboard/owner/turfs");
  return { success: true, message: "Turf deleted" };
};
