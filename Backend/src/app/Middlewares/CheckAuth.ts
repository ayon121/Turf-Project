import { NextFunction, Request, Response } from "express"
import AppError from "../ErrorHelpers/AppError"
import { JwtPayload } from "jsonwebtoken"
import { envVars } from "../Config/env"
import { verifyToken } from "../utils/jwt"
import { User } from "../Modules/user/user.model"
import { Role } from "../Modules/user/user.interface"
import { assertUserCanLogin } from "../utils/usertoken"

// Usage: checkAuth(Role.ADMIN) -> only admins pass.
// 1. verifies the JWT (is the user logged in?)
// 2. checks the role (is the user allowed to call this API?)
export const checkAuth = (...authRoles: Role[]) => async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Browser sends the httpOnly cookie. Postman / other clients can send "Authorization: Bearer <token>".
        const bearer = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : undefined
        const accesstoken = req.cookies?.accesstoken || bearer

        if (!accesstoken) {
            throw new AppError(401, "You are not logged in")
        }

        // throws JsonWebTokenError / TokenExpiredError if the token is fake or expired
        const verifiedToken = verifyToken(accesstoken, envVars.JWT_SECRET) as JwtPayload

        const isUserExist = await User.findById(verifiedToken.userId)

        if (!isUserExist) {
            throw new AppError(404, "User doesn't exist")
        }

        // a blocked user is stopped here even if the token is still valid
        assertUserCanLogin(isUserExist)

        // use the role from the database, not the token: if the admin changed the role,
        // the old token must not keep the old permissions
        if (!authRoles.includes(isUserExist.role)) {
            throw new AppError(403, "You are not permitted to access this route")
        }

        req.user = { ...verifiedToken, role: isUserExist.role }
        next()

    } catch (err) {
        next(err)
    }
}
