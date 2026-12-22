/* eslint-disable no-console */
import cron from "node-cron";
import { TransactionStatus } from "../payment/payment.interface";
import { Payment } from "../payment/payment.model";
import { BookingStatus, PaymentStatus } from "./booking.interface";
import { Booking } from "./booking.model";

// a payment started this recently is still on the SSLCommerz page, so we wait for it
const PAYMENT_IN_PROGRESS_MINUTES = 15

// Approved bookings that were not paid before their paymentDeadline are cancelled,
// so the slot becomes free for other players again.
export const cancelUnpaidBookings = async () => {
    const lateBookings = await Booking.find({
        status: BookingStatus.APPROVED,
        paymentStatus: PaymentStatus.UNPAID,
        paymentDeadline: { $lt: new Date() },
    }).select("_id")

    let cancelled = 0
    for (const booking of lateBookings) {
        const isPaying = await Payment.exists({
            booking: booking._id,
            status: TransactionStatus.PENDING,
            createdAt: { $gt: new Date(Date.now() - PAYMENT_IN_PROGRESS_MINUTES * 60 * 1000) },
        })
        if (isPaying) {
            continue
        }

        // paymentStatus in the filter: if the payment was confirmed a moment ago, do not cancel it
        const result = await Booking.updateOne(
            { _id: booking._id, paymentStatus: PaymentStatus.UNPAID },
            { status: BookingStatus.CANCELLED }
        )
        cancelled += result.modifiedCount
    }
    return cancelled
}

// "0 * * * *" = minute 0 of every hour (10:00, 11:00, ...).
// Initiating a payment also checks the deadline, so a late player is blocked even between two runs.
export const startBookingCron = () => {
    cron.schedule("0 * * * *", async () => {
        try {
            const cancelled = await cancelUnpaidBookings()
            console.log(`Cron: cancelled ${cancelled} unpaid booking(s)`);
        } catch (err) {
            console.log("Cron error", err);
        }
    })
}
