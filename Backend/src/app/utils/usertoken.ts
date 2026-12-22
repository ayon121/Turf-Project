import { JwtPayload } from "jsonwebtoken";
import { envVars } from "../Config/env";
import AppError from "../ErrorHelpers/AppError";
import { IsActive, IUser } from "../Modules/user/user.interface";
import { User } from "../Modules/user/user.model";
import { createToken, verifyToken } from "./jwt";

// authTime = when the user really logged in (password or Google), in seconds.
// A refreshed access token keeps the original authTime, so we can ask for a
// recent login before sensitive actions (set password), even after silent refreshes.
export const CreateUserToken = (user: Partial<IUser>) => {
    const jwtPayload = {
        userId: user._id,
        email: user.email,
        role: user.role,
        authTime: Math.floor(Date.now() / 1000)
    }
    const accesstoken = createToken(jwtPayload, envVars.JWT_SECRET, envVars.Jwt_ACCESS_EXPIRES)

    const refreshtoken = createToken(jwtPayload, envVars.Jwt_REFRESH_SECRET, envVars.Jwt_REFRESH_EXPRIES)

    return {
        accesstoken,
        refreshtoken
    }
}

// Throws if the account cannot be used. Shared by login, checkAuth and refresh token.
export const assertUserCanLogin = (user: Partial<IUser>) => {
    if (user.isDelete) {
        throw new AppError(403, "User is deleted")
    }
    if (user.isActive === IsActive.BLOCKED || user.isActive === IsActive.INACTIVE) {
        throw new AppError(403, `User is ${user.isActive}`)
    }
}

export const createNewAcessTokenWithRefreshToken = async (refreshToken: string) => {
    const verifiedRefreshToken = verifyToken(refreshToken, envVars.Jwt_REFRESH_SECRET) as JwtPayload

    const isUserExist = await User.findById(verifiedRefreshToken.userId)

    if (!isUserExist) {
        throw new AppError(404, "User doesn't exist")
    }

    assertUserCanLogin(isUserExist)

    // role comes from the database, so a role change by the admin applies on the next refresh
    const jwtPayload = {
        userId: isUserExist._id,
        email: isUserExist.email,
        role: isUserExist.role,
        authTime: verifiedRefreshToken.authTime // keep the real login time, see CreateUserToken
    }

    const accesstoken = createToken(jwtPayload, envVars.JWT_SECRET, envVars.Jwt_ACCESS_EXPIRES)

    return accesstoken
}
