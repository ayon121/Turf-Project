/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { AuthServices } from "./auth.service";
import AppError from "../../ErrorHelpers/AppError";
import { clearAuthCookie, setAuthCookie } from "../../utils/setcookie";
import { JwtPayload } from "jsonwebtoken";
import { CreateUserToken } from "../../utils/usertoken";
import { envVars } from "../../Config/env";
import { catchAsync } from "../../utils/catchAsync";
import passport from "passport";

const credentialLogin = (req: Request, res: Response, next: NextFunction) => {
    // passport runs the LocalStrategy from Config/passport.ts, then calls this callback
    passport.authenticate("local", (err: any, user: any, info: any) => {
        if (err) {
            return next(err)
        }

        if (!user) {
            return next(new AppError(401, info?.message || "Login failed"))
        }

        const userTokens = CreateUserToken(user)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...rest } = user.toObject()

        setAuthCookie(res, userTokens)

        sendResponse(res, {
            success: true,
            statusCode: 200,
            message: "User logged in successfully",
            data: {
                accesstoken: userTokens.accesstoken,
                refreshtoken: userTokens.refreshtoken,
                user: rest
            }
        })
    })(req, res, next)
}

const getNewAccessToken = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshtoken;

    if (!refreshToken) {
        throw new AppError(401, "No refresh token")
    }
    const tokenInfo = await AuthServices.getNewAccessToken(refreshToken as string)

    setAuthCookie(res, tokenInfo)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "New access token retrieved successfully",
        data: tokenInfo
    })
})

const logout = catchAsync(async (req: Request, res: Response) => {
    clearAuthCookie(res)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "User logged out successfully",
        data: null
    })
})

const resetPassword = catchAsync(async (req: Request, res: Response) => {
    const { oldPassword, newPassword } = req.body

    await AuthServices.resetPassword(oldPassword, newPassword, req.user as JwtPayload)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Password changed successfully",
        data: null
    })
})

const googleCallbackController = catchAsync(async (req: Request, res: Response) => {
    // "state" carries the page the user wanted before login, e.g. "/booking"
    let redirectTo = req.query.state ? req.query.state as string : ""

    // only allow paths on our own frontend (blocks "//evil.com" style redirects)
    if (!redirectTo.startsWith("/") || redirectTo.startsWith("//")) {
        redirectTo = "/"
    }

    const user = req.user;

    if (!user) {
        throw new AppError(404, "User not found")
    }

    const tokenInfo = CreateUserToken(user)

    setAuthCookie(res, tokenInfo)

    res.redirect(`${envVars.FRONTEND_URL}${redirectTo}`)
})

export const AuthControllers = {
    credentialLogin,
    getNewAccessToken,
    logout,
    resetPassword,
    googleCallbackController
}
