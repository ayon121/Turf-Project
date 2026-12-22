import { Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { TurfServices } from "./turf.service";

const createTurf = catchAsync(async (req: Request, res: Response) => {
    const turf = await TurfServices.createTurfService((req.user as JwtPayload).userId, req.body)

    sendResponse(res, {
        success: true,
        statusCode: 201,
        message: "Turf created successfully",
        data: turf,
    })
})

const getAllTurfs = catchAsync(async (req: Request, res: Response) => {
    const result = await TurfServices.getAllTurfsService(req.query as Record<string, string>)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Turfs retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const getTurfById = catchAsync(async (req: Request, res: Response) => {
    const turf = await TurfServices.getTurfByIdService(req.params.id as string)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Turf retrieved successfully",
        data: turf,
    })
})

const getMyTurfs = catchAsync(async (req: Request, res: Response) => {
    const turfs = await TurfServices.getMyTurfsService((req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Your turfs retrieved successfully",
        data: turfs,
    })
})

const getMyTurfStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await TurfServices.getMyTurfStatsService((req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Turf stats retrieved successfully",
        data: stats,
    })
})

const updateTurf = catchAsync(async (req: Request, res: Response) => {
    const turf = await TurfServices.updateTurfService(
        req.params.id as string,
        (req.user as JwtPayload).userId,
        req.body
    )

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Turf updated successfully",
        data: turf,
    })
})

const deleteTurf = catchAsync(async (req: Request, res: Response) => {
    const { userId, role } = req.user as JwtPayload
    await TurfServices.deleteTurfService(req.params.id as string, { userId, role })

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Turf deleted successfully",
        data: null,
    })
})

export const TurfControllers = {
    createTurf,
    getAllTurfs,
    getTurfById,
    getMyTurfs,
    getMyTurfStats,
    updateTurf,
    deleteTurf,
}
