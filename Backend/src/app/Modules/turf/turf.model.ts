import { model, Schema } from "mongoose";
import { ITurf, SportType } from "./turf.interface";

const TurfSchema = new Schema<ITurf>(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        location: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        sportType: { type: String, enum: Object.values(SportType), required: true },
        pricePerHour: { type: Number, required: true, min: 1 },
        openingHour: { type: Number, required: true, min: 0, max: 23 },
        closingHour: { type: Number, required: true, min: 1, max: 24 },
        images: { type: [String], default: [] },
        owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
        isDeleted: { type: Boolean, default: false },
    },
    {
        timestamps: true,
        versionKey: false,
    }
)

// the owner's "My turfs" page and the public list both filter by these
TurfSchema.index({ owner: 1, isDeleted: 1 })
TurfSchema.index({ isDeleted: 1, sportType: 1, pricePerHour: 1 })

export const Turf = model<ITurf>("Turf", TurfSchema)
