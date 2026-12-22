import { z } from "zod";

// Same rules as the backend (Backend/src/app/Modules/turf/turf.validation.ts).
// Form inputs are always strings, so numbers use z.coerce and images are split from a textarea.

const hourSchema = (label: string) =>
  z.coerce
    .number({ error: `${label} is required` })
    .int()
    .min(0, { error: `${label} must be between 0 and 24` })
    .max(24, { error: `${label} must be between 0 and 24` });

// One image link: checked in this order, so the owner gets the most helpful message first.
const imageUrlSchema = z
  .string()
  // a space or new line inside means two links without a comma: "https://a.jpg https://b.jpg"
  .regex(/^\S+$/, { error: "Separate the links with a comma (,)" })
  // "https://a.jpghttps://b.jpg" = two links glued together
  .refine((url) => url.indexOf("http", 1) === -1, { error: "Put a comma (,) between two links" })
  .pipe(z.url({ protocol: /^https$/, error: "Each image must be a valid link starting with https://" }));

// "url1, url2" -> ["url1", "url2"]. The owner separates links with commas.
// An empty box is fine (images are optional). The backend gets a clean array of URLs.
const imageListSchema = z
  .string()
  .optional()
  .transform((text) =>
    (text ?? "")
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean),
  )
  .pipe(z.array(imageUrlSchema).max(5, { error: "Maximum 5 images" }));

export const turfZodSchema = z
  .object({
    name: z.string().trim().min(3, { error: "Name must be at least 3 characters" }).max(80, { error: "Name cannot exceed 80 characters" }),
    description: z.string().trim().max(1000, { error: "Description cannot exceed 1000 characters" }).optional(),
    location: z.string().trim().min(2, { error: "Location is required" }).max(100, { error: "Location cannot exceed 100 characters" }),
    address: z.string().trim().min(5, { error: "Address must be at least 5 characters" }).max(200, { error: "Address cannot exceed 200 characters" }),
    sportType: z.enum(["FOOTBALL", "CRICKET", "BADMINTON", "TENNIS", "BASKETBALL"], { error: "Choose a sport" }),
    pricePerHour: z.coerce
      .number({ error: "Price must be a number" })
      .positive({ error: "Price must be more than 0" })
      .max(100000, { error: "Price is too high" }),
    openingHour: hourSchema("Opening hour"),
    closingHour: hourSchema("Closing hour"),
    images: imageListSchema,
  })
  .refine((data) => data.openingHour < data.closingHour, {
    error: "Closing hour must be after opening hour",
    path: ["closingHour"],
  });
