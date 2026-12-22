import { JwtPayload } from "jsonwebtoken";
import AppError from "../../ErrorHelpers/AppError"
import { createNewAcessTokenWithRefreshToken } from "../../utils/usertoken";
import { User } from "../user/user.model"
import bcrypt from "bcryptjs";
import { envVars } from "../../Config/env";

const getNewAccessToken = async (refreshToken: string) => {
    const newaccesstoken = await createNewAcessTokenWithRefreshToken(refreshToken)

    return {
        accesstoken: newaccesstoken
    }
}

const resetPassword = async (oldPassword: string, newPassword: string, decodedToken: JwtPayload) => {
    const user = await User.findById(decodedToken.userId).select("+password")

    if (!user) {
        throw new AppError(404, "User not found")
    }

    // Google-only accounts have no password to change
    if (!user.password) {
        throw new AppError(400, "You registered with Google, so you have no password to change")
    }

    const isOldPasswordMatch = await bcrypt.compare(oldPassword, user.password)
    if (!isOldPasswordMatch) {
        throw new AppError(401, "Old password does not match")
    }

    user.password = await bcrypt.hash(newPassword, Number(envVars.BCRYPT_SALT))
    await user.save()

    return true
}

export const AuthServices = {
    getNewAccessToken,
    resetPassword,
}
