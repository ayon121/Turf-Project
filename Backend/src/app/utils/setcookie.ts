import { CookieOptions, Response } from "express";
import { envVars } from "../Config/env";

export interface AuthTokens {
    accesstoken ?: string;
    refreshtoken ?: string;
}

const isProduction = envVars.NODE_ENV === "production"

// One place for cookie options, so setting and clearing a cookie always match.
// (A browser only deletes a cookie when clearCookie gets the same options it was set with.)
// Production: client and server are on different domains -> needs secure + sameSite "none".
// Development: plain http on localhost -> secure must be false, "lax" is enough.
export const cookieOptions: CookieOptions = {
    httpOnly: true, // JavaScript in the browser cannot read it, so XSS cannot steal the token
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
}

const ONE_DAY = 24 * 60 * 60 * 1000

export const setAuthCookie = (res : Response , tokenInfo : AuthTokens) => {
    if(tokenInfo.accesstoken){
        // keep in sync with Jwt_ACCESS_EXPIRES (1d)
        res.cookie("accesstoken" , tokenInfo.accesstoken, { ...cookieOptions, maxAge: ONE_DAY })
    }

    if(tokenInfo.refreshtoken){
        // keep in sync with Jwt_REFRESH_EXPRIES (30d)
        res.cookie("refreshtoken" , tokenInfo.refreshtoken , { ...cookieOptions, maxAge: 30 * ONE_DAY })
    }
}

export const clearAuthCookie = (res : Response) => {
    res.clearCookie("accesstoken", cookieOptions)
    res.clearCookie("refreshtoken", cookieOptions)
}
