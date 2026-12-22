import { Types } from "mongoose"

// Who moves a booking to which status:
// PENDING   -> created by the player, waiting for the owner
// APPROVED  -> owner accepted it, the player has 1 hour to pay   REJECTED -> owner declined it
// CANCELLED -> player cancelled it, or not paid in time (cron)   COMPLETED -> owner marks a paid booking done after the slot
export enum BookingStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    CANCELLED = "CANCELLED",
    COMPLETED = "COMPLETED",
}

// The payment module (SSLCommerz) will set PAID after the server validates the payment
export enum PaymentStatus {
    UNPAID = "UNPAID",
    PAID = "PAID",
}

// A booking with one of these statuses holds the slot, so nobody else can book it.
// REJECTED and CANCELLED free the slot again.
export const slotHoldingStatuses = [BookingStatus.PENDING, BookingStatus.APPROVED, BookingStatus.COMPLETED]

export interface IBooking {
    _id?: Types.ObjectId
    turf: Types.ObjectId,
    user: Types.ObjectId,   // the player who booked
    owner: Types.ObjectId,  // copied from the turf, so the owner's list is one simple query
    date: string,           // "2026-12-25", Bangladesh date (a plain string avoids timezone bugs)
    startHour: number,      // 18 = the 18:00-19:00 slot
    endHour: number,
    amount: number,         // the turf price at booking time, never taken from the request
    status: BookingStatus,
    paymentStatus: PaymentStatus,
    paymentDeadline?: Date, // set when the owner approves: pay before this time or the cron cancels it
}
