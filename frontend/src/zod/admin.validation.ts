import { z } from "zod";

// Same values as the backend updateRoleZodSchema / updateStatusZodSchema
export const updateRoleZodSchema = z.object({
  userId: z.string().min(1, { error: "User is missing" }),
  role: z.enum(["USER", "TURF_OWNER", "ADMIN"], { error: "Choose a valid role" }),
});

export const updateStatusZodSchema = z.object({
  userId: z.string().min(1, { error: "User is missing" }),
  isActive: z.enum(["ACTIVE", "BLOCKED"], { error: "Choose a valid status" }),
});
