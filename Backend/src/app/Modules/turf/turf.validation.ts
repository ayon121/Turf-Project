import z from "zod";
import { SportType } from "./turf.interface";

const hourSchema = (label: string) =>
    z.number({ error: `${label} must be a number` })
        .int({ error: `${label} must be a whole hour` })
        .min(0, { error: `${label} must be between 0 and 24` })
        .max(24, { error: `${label} must be between 0 and 24` })

const turfFields = {
    name: z.string({ error: "Name is required" }).trim()
        .min(3, { error: "Name must be at least 3 characters" })
        .max(80, { error: "Name cannot exceed 80 characters" }),
    description: z.string().trim().max(1000, { error: "Description cannot exceed 1000 characters" }).optional(),
    location: z.string({ error: "Location is required" }).trim()
        .min(2, { error: "Location is required" })
        .max(100, { error: "Location cannot exceed 100 characters" }),
    address: z.string({ error: "Address is required" }).trim()
        .min(5, { error: "Address must be at least 5 characters" })
        .max(200, { error: "Address cannot exceed 200 characters" }),
    sportType: z.enum(SportType, { error: "Choose a valid sport type" }),
    pricePerHour: z.number({ error: "Price must be a number" })
        .positive({ error: "Price must be more than 0" })
        .max(100000, { error: "Price is too high" }),
    openingHour: hourSchema("Opening hour"),
    closingHour: hourSchema("Closing hour"),
    images: z.array(z.url({ error: "Each image must be a valid URL" })).max(5, { error: "Maximum 5 images" }).optional(),
}

// owner, isDeleted and _id are NOT in the schema: zod drops unknown keys,
// so a user can never set the owner or un-delete a turf through the body
export const createTurfZodSchema = z.object(turfFields).refine(
    (data) => data.openingHour < data.closingHour,
    { error: "Closing hour must be after opening hour", path: ["closingHour"] }
)

// every field optional; the opening < closing check runs in the service
// because one of the two hours may come from the saved turf
export const updateTurfZodSchema = z.object(turfFields).partial()
