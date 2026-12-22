import z from "zod";
import { IsActive, Role } from "./user.interface";

export const passwordSchema = z
    .string({ error: "Password must be string" })
    .min(8, { error: "Password must be at least 8 characters long." })
    .regex(/^(?=.*[A-Z])/, { error: "Password must contain at least 1 uppercase letter." })
    .regex(/^(?=.*[!@#$%^&*])/, { error: "Password must contain at least 1 special character." })
    .regex(/^(?=.*\d)/, { error: "Password must contain at least 1 number." })

const nameSchema = z
    .string({ error: "Name must be string" })
    .trim()
    .min(2, { error: "Name must be at least 2 characters long." })
    .max(50, { error: "Name cannot exceed 50 characters." })

const phoneSchema = z
    .string({ error: "Phone Number must be string" })
    .regex(/^(?:\+8801\d{9}|01\d{9})$/, {
        error: "Phone number must be valid for Bangladesh. Format: +8801XXXXXXXXX or 01XXXXXXXXX",
    })

const addressSchema = z
    .string({ error: "Address must be string" })
    .max(200, { error: "Address cannot exceed 200 characters." })

export const createUserZodSchema = z.object({
    name: nameSchema,
    email: z
        .email({ error: "Invalid email address format." })
        .max(100, { error: "Email cannot exceed 100 characters." }),
    password: passwordSchema,
    // a new account can be a player or a turf owner. Nobody can register as ADMIN.
    role: z.enum([Role.USER, Role.TURF_OWNER]).optional(),
    phone: phoneSchema.optional(),
    address: addressSchema.optional(),
})

// What a user may change on their own profile. role / isActive are not here,
// so zod strips them and a user can never promote or unblock themselves.
export const updateProfileZodSchema = z.object({
    name: nameSchema.optional(),
    phone: phoneSchema.optional(),
    address: addressSchema.optional(),
    picture: z.url({ error: "Picture must be a valid URL" }).optional(),
})

// Admin only
export const updateRoleZodSchema = z.object({
    role: z.enum(Role, { error: `Role must be one of ${Object.values(Role).join(", ")}` }),
})

// Admin only
export const updateStatusZodSchema = z.object({
    isActive: z.enum(IsActive, { error: `Status must be one of ${Object.values(IsActive).join(", ")}` }),
})
