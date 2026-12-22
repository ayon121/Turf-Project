import { QueryFilter, Types } from "mongoose";
import AppError from "../../ErrorHelpers/AppError";
import { addDays, getDhakaNow, hasSlotStarted, isRealDate, isSlotOver } from "../../utils/dhakaTime";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { Turf } from "../turf/turf.model";
import { Role } from "../user/user.interface";
import { BookingStatus, IBooking, PaymentStatus, slotHoldingStatuses } from "./booking.interface";
import { Booking } from "./booking.model";

// players can book from today up to 30 days ahead
const BOOKING_WINDOW_DAYS = 30

// after the owner approves, the player has this long to pay (the hourly cron cancels late ones)
export const PAYMENT_WINDOW_MINUTES = 60

// "YYYY-MM-DD" strings compare correctly as text, so "2026-12-25" < "2027-01-01"
const checkDateInWindow = (date: string) => {
    const today = getDhakaNow().date
    const maxDate = addDays(today, BOOKING_WINDOW_DAYS)

    if (!isRealDate(date)) {
        throw new AppError(400, "Invalid date")
    }
    if (date < today) {
        throw new AppError(400, "You cannot book a date in the past")
    }
    if (date > maxDate) {
        throw new AppError(400, `You can book up to ${BOOKING_WINDOW_DAYS} days ahead`)
    }
    return { today, maxDate }
}

const findActiveTurf = async (turfId: string) => {
    const turf = await Turf.findOne({ _id: turfId, isDeleted: false })
    if (!turf) {
        throw new AppError(404, "Turf not found")
    }
    return turf
}

// Public: all hourly slots of one turf on one day, each AVAILABLE, BOOKED or PAST.
// The server decides this, so the frontend only shows what it gets (no clock on the client).
const getSlotsService = async (turfId: string, dateParam?: string) => {
    const turf = await findActiveTurf(turfId)
    const date = dateParam || getDhakaNow().date
    const { today, maxDate } = checkDateInWindow(date)

    const bookings = await Booking.find({ turf: turf._id, date, status: { $in: slotHoldingStatuses } })
        .select("startHour")
    const bookedHours = bookings.map((booking) => booking.startHour)

    const slots = []
    // open 6, close 23 -> slots 6-7, 7-8, ... 22-23
    for (let hour = turf.openingHour; hour < turf.closingHour; hour++) {
        let status = "AVAILABLE"
        if (hasSlotStarted(date, hour)) {
            status = "PAST"
        } else if (bookedHours.includes(hour)) {
            status = "BOOKED"
        }
        slots.push({ startHour: hour, endHour: hour + 1, status })
    }

    return { date, minDate: today, maxDate, pricePerHour: turf.pricePerHour, slots }
}

const createBookingService = async (userId: string, payload: { turfId: string, date: string, startHour: number }) => {
    const turf = await findActiveTurf(payload.turfId)
    const { date, startHour } = payload

    checkDateInWindow(date)

    if (startHour < turf.openingHour || startHour >= turf.closingHour) {
        throw new AppError(400, "The turf is closed at that time")
    }
    if (hasSlotStarted(date, startHour)) {
        throw new AppError(400, "This time slot has already started")
    }

    const isTaken = await Booking.exists({ turf: turf._id, date, startHour, status: { $in: slotHoldingStatuses } })
    if (isTaken) {
        throw new AppError(409, "This slot is already booked, please choose another one")
    }

    try {
        return await Booking.create({
            turf: turf._id,
            user: userId,
            owner: turf.owner,
            date,
            startHour,
            endHour: startHour + 1,
            // price comes from the database, never from the request body
            amount: turf.pricePerHour,
        })
    } catch (err) {
        // two players booked the same slot at the same moment: the unique index stopped the second one
        if ((err as { code?: number }).code === 11000) {
            throw new AppError(409, "This slot is already booked, please choose another one")
        }
        throw err
    }
}

// ?status=PENDING&page=1&limit=10. Only a known status is used as a filter.
const listBookings = async (conditions: QueryFilter<IBooking>, query: Record<string, string>, populate: { path: string, select: string }[]) => {
    if (Object.values(BookingStatus).includes(query.status as BookingStatus)) {
        conditions.status = query.status as BookingStatus
    }

    const queryBuilder = new QueryBuilder(Booking.find(), { ...query, sort: "-createdAt" })
        .where(conditions)
        .sort()
        .paginate()

    const [data, meta] = await Promise.all([
        queryBuilder.build().populate(populate),
        queryBuilder.getMeta(),
    ])
    return { data, meta }
}

const turfInfo = { path: "turf", select: "name location address images" }
const playerInfo = { path: "user", select: "name email phone" }

// player: own bookings only
const getMyBookingsService = (userId: string, query: Record<string, string>) =>
    listBookings({ user: userId }, query, [turfInfo])

// owner: bookings on own turfs only
const getOwnerBookingsService = (ownerId: string, query: Record<string, string>) =>
    listBookings({ owner: ownerId }, query, [turfInfo, playerInfo])

// admin: every booking
const getAllBookingsService = (query: Record<string, string>) =>
    listBookings({}, query, [turfInfo, playerInfo, { path: "owner", select: "name email" }])

// The player cancels their own booking, before the slot starts.
const cancelBookingService = async (bookingId: string, userId: string) => {
    const booking = await Booking.findById(bookingId)

    if (!booking) {
        throw new AppError(404, "Booking not found")
    }
    if (booking.user.toString() !== userId) {
        throw new AppError(403, "You can only cancel your own bookings")
    }
    if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.APPROVED) {
        throw new AppError(400, `This booking is ${booking.status.toLowerCase()} and cannot be cancelled`)
    }
    if (booking.paymentStatus === PaymentStatus.PAID) {
        throw new AppError(400, "A paid booking cannot be cancelled online, please contact the turf owner")
    }
    if (hasSlotStarted(booking.date, booking.startHour)) {
        throw new AppError(400, "This slot has already started")
    }

    booking.status = BookingStatus.CANCELLED
    await booking.save()
    return booking
}

// Which status the owner may move a booking to, from its current status.
// Flow: PENDING -> APPROVED -> (player pays) -> COMPLETED
const allowedOwnerChanges: Record<string, BookingStatus[]> = {
    [BookingStatus.PENDING]: [BookingStatus.APPROVED, BookingStatus.REJECTED],
    [BookingStatus.APPROVED]: [BookingStatus.COMPLETED],
}

// The turf owner approves / rejects a request, or completes it after the game.
const updateBookingStatusService = async (bookingId: string, ownerId: string, status: BookingStatus) => {
    const booking = await Booking.findById(bookingId)

    if (!booking) {
        throw new AppError(404, "Booking not found")
    }
    if (booking.owner.toString() !== ownerId) {
        throw new AppError(403, "You can only manage bookings of your own turfs")
    }

    const allowed = allowedOwnerChanges[booking.status] || []
    if (!allowed.includes(status)) {
        throw new AppError(400, `This booking is ${booking.status.toLowerCase()} and cannot be changed to ${status.toLowerCase()}`)
    }
    if (status === BookingStatus.APPROVED && hasSlotStarted(booking.date, booking.startHour)) {
        throw new AppError(400, "This slot has already started, it cannot be approved")
    }
    if (status === BookingStatus.COMPLETED && !isSlotOver(booking.date, booking.endHour)) {
        throw new AppError(400, "A booking can be completed only after its slot is over")
    }
    if (status === BookingStatus.COMPLETED && booking.paymentStatus !== PaymentStatus.PAID) {
        throw new AppError(400, "Only a paid booking can be completed")
    }

    // approved: the player must now pay within PAYMENT_WINDOW_MINUTES
    if (status === BookingStatus.APPROVED) {
        booking.paymentDeadline = new Date(Date.now() + PAYMENT_WINDOW_MINUTES * 60 * 1000)
    }
    booking.status = status
    await booking.save()
    return booking
}

// Count per status for the dashboard cards. Each role only counts its own bookings.
const getBookingStatsService = async (userId: string, role: Role) => {
    const match: QueryFilter<IBooking> = {}
    if (role === Role.USER) {
        match.user = new Types.ObjectId(userId)
    } else if (role === Role.TURF_OWNER) {
        match.owner = new Types.ObjectId(userId)
    }

    // [{ _id: "PENDING", count: 2 }, { _id: "APPROVED", count: 1 }]
    const groups = await Booking.aggregate([
        { $match: match },
        { $group: { _id: "$status", count: { $sum: 1 } } },
    ])

    const stats: Record<string, number> = { total: 0 }
    for (const status of Object.values(BookingStatus)) {
        stats[status] = 0
    }
    for (const group of groups) {
        stats[group._id] = group.count
        stats.total += group.count
    }
    return stats
}

export const BookingServices = {
    getSlotsService,
    createBookingService,
    getMyBookingsService,
    getOwnerBookingsService,
    getAllBookingsService,
    cancelBookingService,
    updateBookingStatusService,
    getBookingStatsService,
}
