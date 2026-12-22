import { JwtPayload } from "jsonwebtoken";
import AppError from "../../ErrorHelpers/AppError"
import { assertUserCanLogin, CreateUserToken, createNewAcessTokenWithRefreshToken } from "../../utils/usertoken";
import crypto from "crypto";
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

// A Google-only user adds a password, so they can also log in with email + password.
// No old password exists to prove who they are, so we ask for a RECENT login instead:
// a stolen session cookie alone must not be enough to set a password and keep access forever.
const RECENT_LOGIN_SECONDS = 10 * 60

const setPassword = async (newPassword: string, decodedToken: JwtPayload) => {
    const user = await User.findById(decodedToken.userId).select("+password")

    if (!user) {
        throw new AppError(404, "User not found")
    }

    // with a password already set, the user must use change password (needs the old one)
    if (user.password) {
        throw new AppError(400, "You already have a password. Use change password instead")
    }

    const secondsSinceLogin = Math.floor(Date.now() / 1000) - (decodedToken.authTime ?? 0)
    if (secondsSinceLogin > RECENT_LOGIN_SECONDS) {
        throw new AppError(401, "For your security, please log in with Google again, then set your password")
    }

    user.password = await bcrypt.hash(newPassword, Number(envVars.BCRYPT_SALT))

    // record the new sign-in method next to "google"
    if (!user.auths.some(auth => auth.provider === "credentials")) {
        user.auths.push({ provider: "credentials", providerid: user.email })
    }
    await user.save()

    return true
}

// ---------- Google login: one-time code ----------
// After Google login the browser is on the BACKEND domain, but our tokens must end up in
// cookies on the FRONTEND domain. Putting the tokens in the redirect URL would leak them
// (browser history, server logs). So we redirect with a random one-time code instead, and the
// Next.js server swaps that code for the tokens with a server-to-server call.
// Codes live in memory: fine for one server instance, and a code is used within seconds.
const GOOGLE_CODE_LIFETIME_MS = 60 * 1000
const googleLoginCodes = new Map<string, { userId: string, expiresAt: number }>()

const createGoogleLoginCode = (userId: string) => {
    // remove old unused codes so the map doesn't keep growing
    for (const [code, entry] of googleLoginCodes) {
        if (entry.expiresAt < Date.now()) googleLoginCodes.delete(code)
    }

    const code = crypto.randomBytes(32).toString("hex")
    googleLoginCodes.set(code, { userId, expiresAt: Date.now() + GOOGLE_CODE_LIFETIME_MS })
    return code
}

const exchangeGoogleLoginCode = async (code: string) => {
    const entry = googleLoginCodes.get(code)
    googleLoginCodes.delete(code) // one-time: a code works only once, even if it fails below

    if (!entry || entry.expiresAt < Date.now()) {
        throw new AppError(401, "Google login expired. Please try again")
    }

    const user = await User.findById(entry.userId)
    if (!user) {
        throw new AppError(404, "User not found")
    }
    assertUserCanLogin(user)

    const tokens = CreateUserToken(user)
    return { ...tokens, user }
}

export const AuthServices = {
    getNewAccessToken,
    resetPassword,
    setPassword,
    createGoogleLoginCode,
    exchangeGoogleLoginCode,
}
