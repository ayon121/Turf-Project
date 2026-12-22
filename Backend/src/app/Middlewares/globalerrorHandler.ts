/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express"
import { envVars } from "../Config/env"
import AppError from "../ErrorHelpers/AppError"

// Every error thrown anywhere (or passed to next(err)) ends up here,
// so all error responses have the same shape: { success: false, message, errorSources }
export const GlobalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

    let statusCode = 500
    let message = "Something went wrong"
    let errorSources: { path: string, message: string }[] = []

    // MongoDB duplicate key, e.g. same email twice. err.keyValue = { email: "a@b.com" }
    if (err.code === 11000) {
        statusCode = 409
        const field = Object.keys(err.keyValue || {})[0] || "Value"
        message = `${field} already exists`
    }
    // invalid ObjectId in the URL, e.g. /user/123
    else if (err.name === "CastError") {
        statusCode = 400
        message = "Invalid ID, please provide a valid ID"
    }
    // zod validation (validateRequest middleware)
    else if (err.name === "ZodError") {
        statusCode = 400
        errorSources = err.issues.map((issue: any) => ({
            path: issue.path.join("."),
            message: issue.message,
        }))
        message = errorSources.map(e => e.message).join(", ")
    }
    // mongoose schema validation
    else if (err.name === "ValidationError") {
        statusCode = 400
        errorSources = Object.values(err.errors).map((e: any) => ({
            path: e.path,
            message: e.message,
        }))
        message = errorSources.map(e => e.message).join(", ")
    }
    // jsonwebtoken: fake or expired token -> 401 tells the frontend to refresh or log in again
    else if (err.name === "TokenExpiredError") {
        statusCode = 401
        message = "Your session has expired, please log in again"
    }
    else if (err.name === "JsonWebTokenError") {
        statusCode = 401
        message = "Invalid token, please log in again"
    }
    else if (err instanceof AppError) {
        statusCode = err.statusCode
        message = err.message
    }
    else if (err instanceof Error) {
        message = err.message
    }

    const isDevelopment = envVars.NODE_ENV === "development"

    res.status(statusCode).json({
        success: false,
        message,
        errorSources,
        // only show internals while developing, never to real users
        err: isDevelopment ? err : null,
        stack: isDevelopment ? err.stack : null,
    })
}
