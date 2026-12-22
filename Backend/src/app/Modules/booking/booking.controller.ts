import { Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { BookingServices } from "./booking.service";

const getSlots = catchAsync(async (req: Request, res: Response) => {
    const slots = await BookingServices.getSlotsService(req.params.turfId as string, req.query.date as string | undefined)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Slots retrieved successfully",
        data: slots,
    })
})

const createBooking = catchAsync(async (req: Request, res: Response) => {
    const booking = await BookingServices.createBookingService((req.user as JwtPayload).userId, req.body)

    sendResponse(res, {
        success: true,
        statusCode: 201,
        message: "Booking request sent, waiting for the owner to approve",
        data: booking,
    })
})

const getMyBookings = catchAsync(async (req: Request, res: Response) => {
    const result = await BookingServices.getMyBookingsService(
        (req.user as JwtPayload).userId,
        req.query as Record<string, string>
    )

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Your bookings retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const getOwnerBookings = catchAsync(async (req: Request, res: Response) => {
    const result = await BookingServices.getOwnerBookingsService(
        (req.user as JwtPayload).userId,
        req.query as Record<string, string>
    )

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Bookings of your turfs retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const getAllBookings = catchAsync(async (req: Request, res: Response) => {
    const result = await BookingServices.getAllBookingsService(req.query as Record<string, string>)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "All bookings retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const cancelBooking = catchAsync(async (req: Request, res: Response) => {
    const booking = await BookingServices.cancelBookingService(req.params.id as string, (req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Booking cancelled",
        data: booking,
    })
})

const updateBookingStatus = catchAsync(async (req: Request, res: Response) => {
    const booking = await BookingServices.updateBookingStatusService(
        req.params.id as string,
        (req.user as JwtPayload).userId,
        req.body.status
    )

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: `Booking ${booking.status.toLowerCase()}`,
        data: booking,
    })
})

const getBookingStats = catchAsync(async (req: Request, res: Response) => {
    const { userId, role } = req.user as JwtPayload
    const stats = await BookingServices.getBookingStatsService(userId, role)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Booking stats retrieved successfully",
        data: stats,
    })
})

export const BookingControllers = {
    getSlots,
    createBooking,
    getMyBookings,
    getOwnerBookings,
    getAllBookings,
    cancelBooking,
    updateBookingStatus,
    getBookingStats,
}
