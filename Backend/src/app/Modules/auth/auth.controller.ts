/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { AuthServices } from "./auth.service";
import AppError from "../../ErrorHelpers/AppError";
import { clearAuthCookie, setAuthCookie } from "../../utils/setcookie";
import { JwtPayload } from "jsonwebtoken";
import { CreateUserToken } from "../../utils/usertoken";
import { parseGoogleState } from "../../utils/googleState";
import { IUser } from "../user/user.interface";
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

const setPassword = catchAsync(async (req: Request, res: Response) => {
    await AuthServices.setPassword(req.body.newPassword, req.user as JwtPayload)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Password set. You can now also log in with email and password",
        data: null
    })
})

// Google sent the user back and passport found/created the user.
// Send the browser to the frontend with a one-time code (not the tokens, see auth.service.ts).
const googleCallbackController = catchAsync(async (req: Request, res: Response) => {
    const user = req.user as IUser | undefined

    if (!user?._id) {
        throw new AppError(404, "User not found")
    }

    const { redirect } = parseGoogleState(req.query.state)
    const code = AuthServices.createGoogleLoginCode(user._id.toString())

    const params = new URLSearchParams({ code, redirect })
    res.redirect(`${envVars.FRONTEND_URL}/api/auth/google/callback?${params.toString()}`)
})

// Called by the Next.js server (not the browser): swaps the one-time code for the JWTs
const exchangeGoogleCode = catchAsync(async (req: Request, res: Response) => {
    const { accesstoken, refreshtoken, user } = await AuthServices.exchangeGoogleLoginCode(req.body.code)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "User logged in successfully",
        data: { accesstoken, refreshtoken, user }
    })
})

export const AuthControllers = {
    credentialLogin,
    getNewAccessToken,
    logout,
    resetPassword,
    setPassword,
    googleCallbackController,
    exchangeGoogleCode
}
