import z from "zod";
import { passwordSchema } from "../user/user.validation";

export const loginZodSchema = z.object({
    email: z.email({ error: "Invalid email address format." }),
    password: z.string({ error: "Password is required" }).min(1, { error: "Password is required" }),
})

export const resetPasswordZodSchema = z.object({
    oldPassword: z.string({ error: "Old password is required" }).min(1, { error: "Old password is required" }),
    newPassword: passwordSchema,
})

export const googleExchangeZodSchema = z.object({
    code: z.string({ error: "Code is required" }).min(1, { error: "Code is required" }),
})

export const setPasswordZodSchema = z.object({
    newPassword: passwordSchema,
    confirmPassword: z.string({ error: "Confirm your password" }),
}).refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
})
