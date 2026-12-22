import z from "zod";

// Same rules as the backend createBookingZodSchema.
// FormData values are strings, so z.coerce turns "18" into 18 (no radio picked -> NaN -> error).
export const bookingZodSchema = z.object({
  turfId: z.string().min(1, { error: "Turf is missing" }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Choose a date" }),
  startHour: z.coerce
    .number({ error: "Choose a time slot" })
    .int({ error: "Choose a time slot" })
    .min(0, { error: "Choose a time slot" })
    .max(23, { error: "Choose a time slot" }),
});
