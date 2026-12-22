import { randomInt } from "crypto";
import { QueryFilter } from "mongoose";
import AppError from "../../ErrorHelpers/AppError";
import { hasSlotStarted } from "../../utils/dhakaTime";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { BookingStatus, PaymentStatus } from "../booking/booking.interface";
import { Booking } from "../booking/booking.model";
import { SSLService } from "../sslCommerz/sslCommerz.service";
import { ITurf } from "../turf/turf.interface";
import { User } from "../user/user.model";
import { IPayment, TransactionStatus } from "./payment.interface";
import { Payment } from "./payment.model";

// "TB1797955748148-4821": time + random number, unique and short (SSLCommerz allows 30 characters)
const createTransactionId = () => `TB${Date.now()}-${randomInt(1000, 9999)}`

// Player clicks "Pay now". All rules are checked here, then we ask SSLCommerz for a payment page.
const initPaymentService = async (bookingId: string, userId: string) => {
    const booking = await Booking.findById(bookingId).populate<{ turf: ITurf }>("turf", "name")

    if (!booking) {
        throw new AppError(404, "Booking not found")
    }
    if (booking.user.toString() !== userId) {
        throw new AppError(403, "You can only pay for your own bookings")
    }
    if (booking.paymentStatus === PaymentStatus.PAID) {
        throw new AppError(400, "This booking is already paid")
    }
    // the player pays only after the owner approved the request
    if (booking.status !== BookingStatus.APPROVED) {
        throw new AppError(400, "You can pay only after the turf owner approves the booking")
    }
    if (booking.paymentDeadline && booking.paymentDeadline < new Date()) {
        throw new AppError(400, "The payment time for this booking is over")
    }
    if (hasSlotStarted(booking.date, booking.startHour)) {
        throw new AppError(400, "This slot has already started")
    }

    const user = await User.findById(userId)
    if (!user) {
        throw new AppError(404, "User not found")
    }

    const transactionId = createTransactionId()
    await Payment.create({
        booking: booking._id,
        user: userId,
        turf: booking.turf._id,
        amount: booking.amount,
        transactionId,
    })

    try {
        const paymentUrl = await SSLService.sslPaymentInit({
            amount: booking.amount,
            transactionId,
            name: user.name,
            email: user.email,
            // SSLCommerz needs a phone and an address; a player may not have filled them in yet
            phoneNumber: user.phone || "01700000000",
            address: user.address || "Dhaka",
            productName: `${booking.turf.name} ${booking.date} ${booking.startHour}:00-${booking.endHour}:00`,
        })
        return { paymentUrl, transactionId }
    } catch (err) {
        await Payment.updateOne({ transactionId }, { status: TransactionStatus.FAILED })
        throw err
    }
}

// Called by the success redirect AND by the IPN (SSLCommerz's server-to-server message).
// Both can arrive for the same payment, so this must be safe to run twice.
const confirmPaymentService = async (transactionId: string, valId: string) => {
    const payment = await Payment.findOne({ transactionId })
    if (!payment) {
        throw new AppError(404, "Payment not found")
    }
    if (payment.status === TransactionStatus.PAID) {
        return payment
    }
    if (!valId) {
        throw new AppError(400, "Payment validation id is missing")
    }

    // never trust the redirect: ask SSLCommerz, then compare with our own record
    const validation = await SSLService.validatePayment(valId)
    const isValid =
        (validation.status === "VALID" || validation.status === "VALIDATED") &&
        validation.tran_id === payment.transactionId &&
        Number(validation.amount) === payment.amount &&
        validation.currency_type === "BDT"

    payment.gatewayData = validation
    if (!isValid) {
        payment.status = TransactionStatus.FAILED
        await payment.save()
        throw new AppError(400, "Payment could not be verified")
    }

    payment.status = TransactionStatus.PAID
    payment.paidAt = new Date()
    await payment.save()

    await Booking.updateOne({ _id: payment.booking }, { paymentStatus: PaymentStatus.PAID })
    return payment
}

// Fail / cancel redirect: only marks the attempt, it never changes the booking.
// The player can try again before the deadline.
const closePaymentService = async (transactionId: string, status: TransactionStatus.FAILED | TransactionStatus.CANCELLED) => {
    await Payment.updateOne({ transactionId, status: TransactionStatus.PENDING }, { status })
}

const listPayments = async (conditions: QueryFilter<IPayment>, query: Record<string, string>) => {
    if (Object.values(TransactionStatus).includes(query.status as TransactionStatus)) {
        conditions.status = query.status as TransactionStatus
    }

    const queryBuilder = new QueryBuilder(Payment.find(), { ...query, sort: "-createdAt" })
        .where(conditions)
        .sort()
        .paginate()

    const [data, meta] = await Promise.all([
        // gatewayData is the raw SSLCommerz answer, too big and not needed in a list
        queryBuilder.build().select("-gatewayData").populate([
            { path: "turf", select: "name location" },
            { path: "booking", select: "date startHour endHour status" },
            { path: "user", select: "name email" },
        ]),
        queryBuilder.getMeta(),
    ])
    return { data, meta }
}

// player: own payments only
const getMyPaymentsService = (userId: string, query: Record<string, string>) =>
    listPayments({ user: userId }, query)

// admin: every payment
const getAllPaymentsService = (query: Record<string, string>) =>
    listPayments({}, query)

export const PaymentServices = {
    initPaymentService,
    confirmPaymentService,
    closePaymentService,
    getMyPaymentsService,
    getAllPaymentsService,
}
