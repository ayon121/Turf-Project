import { Types } from "mongoose";
import AppError from "../../ErrorHelpers/AppError";
import { getDhakaNow } from "../../utils/dhakaTime";
import { BookingStatus, PaymentStatus } from "../booking/booking.interface";
import { Booking } from "../booking/booking.model";
import { TransactionStatus } from "../payment/payment.interface";
import { Payment } from "../payment/payment.model";
import { ITurf } from "../turf/turf.interface";
import { IUser, Role } from "../user/user.interface";
import { User } from "../user/user.model";
import { IMonthlyReportData, IOwnerInsights, IReceiptData } from "./report.interface";
import { buildMonthlyReportPdf, buildReceiptPdf } from "./report.pdf";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

// "2026-12" -> "2026-11" (works across a year too: "2027-01" -> "2026-12")
const previousMonth = (month: string) => {
    const d = new Date(`${month}-01T00:00:00Z`)
    d.setUTCMonth(d.getUTCMonth() - 1)
    return d.toISOString().slice(0, 7)
}

// Receipt of one paid booking. The player can download only their own; the admin any.
const getReceiptService = async (bookingId: string, userId: string, role: Role) => {
    if (!Types.ObjectId.isValid(bookingId)) {
        throw new AppError(404, "Booking not found")
    }
    const booking = await Booking.findById(bookingId)
        .populate<{ turf: ITurf }>("turf", "name address")
        .populate<{ user: IUser }>("user", "name email phone")
        .populate<{ owner: IUser }>("owner", "name phone")

    // 404 instead of 403 for someone else's booking: we don't even say that it exists
    if (!booking || (role !== Role.ADMIN && booking.user._id?.toString() !== userId)) {
        throw new AppError(404, "Booking not found")
    }
    if (booking.paymentStatus !== PaymentStatus.PAID) {
        throw new AppError(400, "A receipt is available only after the booking is paid")
    }

    // the verified payment attempt holds the transaction ID and the payment method
    const payment = await Payment.findOne({ booking: booking._id, status: TransactionStatus.PAID })
    const gateway = payment?.gatewayData as Record<string, string> | undefined

    const data: IReceiptData = {
        bookingId: booking._id.toString(),
        transactionId: payment?.transactionId ?? "-",
        paidAt: payment?.paidAt,
        method: gateway?.card_type,
        playerName: booking.user.name,
        playerEmail: booking.user.email,
        playerPhone: booking.user.phone,
        turfName: booking.turf.name,
        turfAddress: booking.turf.address,
        ownerName: booking.owner.name,
        ownerPhone: booking.owner.phone,
        date: booking.date,
        startHour: booking.startHour,
        endHour: booking.endHour,
        amount: booking.amount,
    }

    const pdf = await buildReceiptPdf(data)
    return { pdf, fileName: `turfbook-receipt-${data.bookingId.slice(-8)}.pdf` }
}

// Every booking on the owner's turfs whose playing date is in that month. ?month=2026-12 (default this month)
const getMonthlyReportService = async (ownerId: string, month?: string) => {
    const reportMonth = month || getDhakaNow().date.slice(0, 7)
    if (!MONTH_PATTERN.test(reportMonth)) {
        throw new AppError(400, "Month must look like 2026-12")
    }

    const owner = await User.findById(ownerId)
    if (!owner) {
        throw new AppError(404, "User not found")
    }

    // date is a "YYYY-MM-DD" string, so "starts with 2026-12" = that month
    const bookings = await Booking.find({ owner: ownerId, date: { $regex: `^${reportMonth}-` } })
        .sort({ date: 1, startHour: 1 })
        .populate<{ turf: ITurf }>("turf", "name")
        .populate<{ user: IUser }>("user", "name")

    const countByStatus: Record<string, number> = {}
    for (const status of Object.values(BookingStatus)) countByStatus[status] = 0

    let revenue = 0
    let paidBookings = 0
    for (const booking of bookings) {
        countByStatus[booking.status] += 1
        if (booking.paymentStatus === PaymentStatus.PAID) {
            revenue += booking.amount
            paidBookings += 1
        }
    }

    const data: IMonthlyReportData = {
        month: reportMonth,
        ownerName: owner.name,
        totalBookings: bookings.length,
        paidBookings,
        revenue,
        countByStatus,
        rows: bookings.map((booking) => ({
            date: booking.date,
            startHour: booking.startHour,
            endHour: booking.endHour,
            turfName: booking.turf?.name ?? "Deleted turf",
            playerName: booking.user?.name ?? "-",
            status: booking.status,
            paymentStatus: booking.paymentStatus,
            amount: booking.amount,
        })),
    }

    const pdf = await buildMonthlyReportPdf(data)
    return { pdf, fileName: `turfbook-bookings-${reportMonth}.pdf` }
}

// Numbers + chart data for the owner's insights page. Revenue counts only PAID bookings.
const getOwnerInsightsService = async (ownerId: string): Promise<IOwnerInsights> => {
    const owner = new Types.ObjectId(ownerId)
    const thisMonth = getDhakaNow().date.slice(0, 7)

    // the last 6 months, oldest first: ["2026-07", ..., "2026-12"]
    const months = [thisMonth]
    while (months.length < 6) months.unshift(previousMonth(months[0]))

    // money only for paid bookings, as an expression used in several groups below
    const paidAmount = { $cond: [{ $eq: ["$paymentStatus", PaymentStatus.PAID] }, "$amount", 0] }

    // one aggregation, several results at once ($facet = run sub-pipelines on the same bookings)
    const [result] = await Booking.aggregate([
        { $match: { owner } },
        {
            $facet: {
                totals: [
                    {
                        $group: {
                            _id: null,
                            orders: { $sum: 1 },
                            revenue: { $sum: paidAmount },
                            paidOrders: { $sum: { $cond: [{ $eq: ["$paymentStatus", PaymentStatus.PAID] }, 1, 0] } },
                            pendingOrders: { $sum: { $cond: [{ $eq: ["$status", BookingStatus.PENDING] }, 1, 0] } },
                        },
                    },
                ],
                // "2026-12-24" -> group "2026-12"
                monthly: [
                    { $match: { date: { $gte: `${months[0]}-01` } } },
                    { $group: { _id: { $substrBytes: ["$date", 0, 7] }, orders: { $sum: 1 }, revenue: { $sum: paidAmount } } },
                ],
                byTurf: [
                    { $group: { _id: "$turf", orders: { $sum: 1 }, revenue: { $sum: paidAmount } } },
                    { $lookup: { from: "turves", localField: "_id", foreignField: "_id", as: "turf" } },
                    { $sort: { revenue: -1, orders: -1 } },
                ],
                byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
                busiestHour: [
                    { $group: { _id: "$startHour", orders: { $sum: 1 } } },
                    { $sort: { orders: -1, _id: 1 } },
                    { $limit: 1 },
                ],
            },
        },
    ])

    const totals = result.totals[0] ?? { orders: 0, revenue: 0, paidOrders: 0, pendingOrders: 0 }

    // months with no bookings still get a 0 bar
    const monthly = months.map((month) => {
        const found = result.monthly.find((m: { _id: string }) => m._id === month)
        return { month, orders: found?.orders ?? 0, revenue: found?.revenue ?? 0 }
    })

    const byStatus: Record<string, number> = {}
    for (const status of Object.values(BookingStatus)) byStatus[status] = 0
    for (const group of result.byStatus) byStatus[group._id] = group.count

    const busiest = result.busiestHour[0]

    return {
        totals: {
            revenue: totals.revenue,
            orders: totals.orders,
            paidOrders: totals.paidOrders,
            pendingOrders: totals.pendingOrders,
            averageOrder: totals.paidOrders > 0 ? Math.round(totals.revenue / totals.paidOrders) : 0,
            thisMonthRevenue: monthly[5].revenue,
            lastMonthRevenue: monthly[4].revenue,
        },
        monthly,
        byTurf: result.byTurf.map((t: { _id: Types.ObjectId; orders: number; revenue: number; turf: ITurf[] }) => ({
            turfId: t._id.toString(),
            name: t.turf[0]?.name ?? "Deleted turf",
            orders: t.orders,
            revenue: t.revenue,
        })),
        byStatus,
        busiestHour: busiest ? { startHour: busiest._id, orders: busiest.orders } : null,
    }
}

export const ReportServices = {
    getReceiptService,
    getMonthlyReportService,
    getOwnerInsightsService,
}
