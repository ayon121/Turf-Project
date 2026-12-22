import { Request, Response } from "express";
import { UserServices } from "./user.service";
import { sendResponse } from "../../utils/sendResponse";
import { catchAsync } from "../../utils/catchAsync";
import { JwtPayload } from "jsonwebtoken";

const createUser = catchAsync(async (req: Request, res: Response) => {
    const user = await UserServices.createUserService(req.body)

    sendResponse(res, {
        success: true,
        statusCode: 201,
        message: "User created successfully",
        data: user,
    })
})

const getAllUser = catchAsync(async (req: Request, res: Response) => {
    const result = await UserServices.getAllUserService(req.query as Record<string, string>)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Users retrieved successfully",
        data: result.data,
        meta: result.meta,
    })
})

const getUserStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await UserServices.getUserStatsService()

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "User stats retrieved successfully",
        data: stats,
    })
})

const getMe = catchAsync(async (req: Request, res: Response) => {
    const user = await UserServices.getMe((req.user as JwtPayload).userId);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Your profile retrieved successfully",
        data: user
    })
})

const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
    const user = await UserServices.updateMyProfileService((req.user as JwtPayload).userId, req.body)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Profile updated successfully",
        data: user,
    })
})

const updateUserRole = catchAsync(async (req: Request, res: Response) => {
    const user = await UserServices.updateUserRoleService(req.params.id as string, req.body.role, (req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "User role updated successfully",
        data: user,
    })
})

const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
    const user = await UserServices.updateUserStatusService(req.params.id as string, req.body.isActive, (req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "User status updated successfully",
        data: user,
    })
})

export const UserControllers = {
    createUser,
    getAllUser,
    getUserStats,
    getMe,
    updateMyProfile,
    updateUserRole,
    updateUserStatus,
}
