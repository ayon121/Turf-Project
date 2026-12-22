import z from "zod";
import { BookingStatus } from "./booking.interface";

export const createBookingZodSchema = z.object({
    turfId: z.string({ error: "Turf is required" }).regex(/^[a-f\d]{24}$/i, { error: "Invalid turf id" }),
    date: z.string({ error: "Date is required" }).regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Date must be YYYY-MM-DD" }),
    startHour: z.number({ error: "Choose a time slot" })
        .int({ error: "Choose a time slot" })
        .min(0, { error: "Invalid time slot" })
        .max(23, { error: "Invalid time slot" }),
})

// the owner can only send these; CANCELLED belongs to the player, PENDING is the start
export const updateBookingStatusZodSchema = z.object({
    status: z.enum([BookingStatus.APPROVED, BookingStatus.REJECTED, BookingStatus.COMPLETED], {
        error: "Status must be APPROVED, REJECTED or COMPLETED",
    }),
})
