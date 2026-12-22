import { z } from "zod";

// Same rules as the backend (Backend/src/app/Modules/user/user.validation.ts).
// The backend validates again, so these are for fast feedback, not security.

const passwordSchema = z
  .string()
  .min(8, { error: "Password must be at least 8 characters" })
  .regex(/[A-Z]/, { error: "Password needs at least 1 uppercase letter" })
  .regex(/[!@#$%^&*]/, { error: "Password needs at least 1 special character (!@#$%^&*)" })
  .regex(/\d/, { error: "Password needs at least 1 number" });

const nameSchema = z
  .string()
  .trim()
  .min(2, { error: "Name must be at least 2 characters" })
  .max(50, { error: "Name cannot exceed 50 characters" });

// "" (empty input) is allowed and means "not given"
const optionalPhoneSchema = z
  .string()
  .regex(/^(?:\+8801\d{9}|01\d{9})$/, { error: "Use a Bangladeshi number: 01XXXXXXXXX" })
  .or(z.literal(""))
  .optional();

export const loginValidationZodSchema = z.object({
  email: z.email({ error: "Invalid email address" }),
  password: z.string().min(1, { error: "Password is required" }),
});

export const registerValidationZodSchema = z
  .object({
    name: nameSchema,
    email: z.email({ error: "Invalid email address" }),
    phone: optionalPhoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(["USER", "TURF_OWNER"], { error: "Choose Player or Turf Owner" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateProfileZodSchema = z.object({
  name: nameSchema,
  phone: optionalPhoneSchema,
  address: z.string().max(200, { error: "Address cannot exceed 200 characters" }).optional(),
});

export const resetPasswordZodSchema = z.object({
  oldPassword: z.string().min(1, { error: "Enter your current password" }),
  newPassword: passwordSchema,
});

// Google-only accounts: no old password to check, so new + confirm
export const setPasswordZodSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });
