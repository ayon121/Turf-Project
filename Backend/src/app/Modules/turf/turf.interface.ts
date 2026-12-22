import { Types } from "mongoose"

export enum SportType {
    FOOTBALL = "FOOTBALL",
    CRICKET = "CRICKET",
    BADMINTON = "BADMINTON",
    TENNIS = "TENNIS",
    BASKETBALL = "BASKETBALL",
}

export interface ITurf {
    _id?: Types.ObjectId
    name: string,
    description?: string,
    location: string,     // area / city, e.g. "Mirpur, Dhaka"
    address: string,      // full street address
    sportType: SportType,
    pricePerHour: number, // in BDT
    // whole hours, 0-24: open 6 and close 23 means the last slot is 22:00-23:00
    openingHour: number,
    closingHour: number,
    images: string[],     // image URLs
    owner: Types.ObjectId, // the TURF_OWNER who listed it
    isDeleted?: boolean,  // soft delete: bookings can still point to the turf
}
